import math
from typing import List, Dict, Any
from models import MarineInputParameters, HydrostaticsResult, ResistanceResult, DraftTrimResult, CalculationResult, GZCurvePoint

RHO_SEAWATER = 1.025  # tonnes/m^3 or g/cm^3
GRAVITY = 9.81  # m/s^2
KINEMATIC_VISCOSITY = 1.188e-6  # m^2/s for seawater at 15 deg C

def calculate_marine_hydrostatics(params: MarineInputParameters) -> HydrostaticsResult:
    """
    Calculates hydrostatics, metacentric height (GM_T), GZ righting arm curve,
    and checks IMO A.749 intact stability criteria.
    """
    L = params.length_bp
    B = params.beam
    T = params.draft
    CB = params.block_coefficient
    CW = params.waterplane_coefficient
    CM = params.midship_coefficient
    KG = params.vcg

    # 1. Moulded Displacement
    nabla = L * B * T * CB  # m^3
    displacement_tonnes = nabla * RHO_SEAWATER  # tonnes

    # 2. Waterplane Area & Wetted Surface Area (Denny-Mumford approximation)
    A_wp = CW * L * B  # m^2
    S_wetted = 1.7 * L * T + CB * L * B  # m^2

    # 3. Prismatic Coefficient
    CP = CB / CM if CM > 0 else CB / 0.98

    # 4. Vertical Center of Buoyancy (KB) - Morrish Formula / Posdunine
    # KB ≈ T * (0.9 - 0.36 * CB / CW)
    KB = T * (0.9 - 0.36 * (CB / CW)) if CW > 0 else T * 0.53

    # 5. Transverse Moment of Inertia (I_T) & Transverse Metacentric Radius (BM_T)
    # I_T ≈ (C_W^2 / 11.5) * L * B^3  (standard naval architecture empirical formula)
    I_T = (CW**2 / 11.5) * L * (B**3)
    BM_T = I_T / nabla if nabla > 0 else 0.0

    # 6. Transverse Metacentric Height (KM_T & GM_T)
    KM_T = KB + BM_T
    GM_T = KM_T - KG

    # 7. Righting Arm (GZ) Curve calculation from theta = 0 to 60 deg
    gz_points: List[GZCurvePoint] = []
    area_under_gz_30 = 0.0
    area_under_gz_40 = 0.0
    max_gz = 0.0
    angle_at_max_gz = 0.0

    prev_angle_rad = 0.0
    prev_gz = 0.0

    for angle_deg in range(0, 65, 5):
        angle_rad = math.radians(angle_deg)
        # Wall-sided formula for GZ(theta):
        # GZ = sin(theta) * (GM_T + 0.5 * BM_T * tan^2(theta))
        tan_theta = math.tan(angle_rad)
        sin_theta = math.sin(angle_rad)
        
        # Corrected wall-sided approximation up to deck edge immersion
        gz = sin_theta * (GM_T + 0.5 * BM_T * (tan_theta**2))
        
        # Apply deck edge immersion damping if theta > deck immersion angle
        deck_immersion_angle = math.atan(2 * (params.depth - T) / B)
        if angle_rad > deck_immersion_angle:
            damping = math.cos(angle_rad - deck_immersion_angle)**1.5
            gz = gz * damping

        gz = max(0.0, gz)
        gz_points.append(GZCurvePoint(angle_deg=float(angle_deg), angle_rad=angle_rad, gz_m=round(gz, 4)))

        # Numerical trapezoidal integration for area under GZ curve (m*rad)
        if angle_deg > 0:
            d_theta = angle_rad - prev_angle_rad
            segment_area = 0.5 * (prev_gz + gz) * d_theta
            if angle_deg <= 30:
                area_under_gz_30 += segment_area
            if angle_deg <= 40:
                area_under_gz_40 += segment_area

        if gz > max_gz:
            max_gz = gz
            angle_at_max_gz = angle_deg

        prev_angle_rad = angle_rad
        prev_gz = gz

    # 8. IMO A.749 Intact Stability Criteria Evaluation
    imo_compliance = {
        "gm_min_passed": bool(GM_T >= 0.15),
        "gm_min_value": round(GM_T, 3),
        "gm_min_required": 0.15,
        "area_30_passed": bool(area_under_gz_30 >= 0.055),
        "area_30_value": round(area_under_gz_30, 4),
        "area_30_required": 0.055,
        "area_40_passed": bool(area_under_gz_40 >= 0.090),
        "area_40_value": round(area_under_gz_40, 4),
        "area_40_required": 0.090,
        "max_gz_passed": bool(max_gz >= 0.20),
        "max_gz_value": round(max_gz, 3),
        "max_gz_required": 0.20,
        "overall_imo_passed": bool(GM_T >= 0.15 and area_under_gz_30 >= 0.055 and max_gz >= 0.20)
    }

    return HydrostaticsResult(
        displacement_m3=round(nabla, 2),
        displacement_tonnes=round(displacement_tonnes, 2),
        wetted_surface_area_m2=round(S_wetted, 2),
        waterplane_area_m2=round(A_wp, 2),
        prismatic_coefficient=round(CP, 3),
        kb_m=round(KB, 3),
        bm_t_m=round(BM_T, 3),
        km_t_m=round(KM_T, 3),
        gm_t_m=round(GM_T, 3),
        gz_curve=gz_points,
        imo_compliance=imo_compliance
    )

def calculate_marine_resistance(params: MarineInputParameters, hydro: HydrostaticsResult) -> ResistanceResult:
    """
    Calculates hydrodynamic hull resistance, Froude Number, Effective Power (PE),
    Brake Power (PB) and Fuel Consumption curve.
    """
    L = params.length_bp
    B = params.beam
    T = params.draft
    CB = params.block_coefficient
    V_knots = params.service_speed_knots
    V_ms = V_knots * 0.514444  # knots to m/s
    S = hydro.wetted_surface_area_m2

    # 1. Froude Number (Fn) & Reynolds Number (Re)
    Fn = V_ms / math.sqrt(GRAVITY * L) if L > 0 else 0.0
    Re = (V_ms * L) / KINEMATIC_VISCOSITY if L > 0 else 1e8

    # 2. ITTC-1957 Friction Line Coefficient (Cf)
    Cf = 0.075 / ((math.log10(Re) - 2)**2) if Re > 0 else 0.0015

    # 3. Form factor (1 + k) - Holtrop estimation formula
    one_plus_k = 0.93 + 0.4871 * (B / L)**1.068 * (T / L)**0.461 * (1 / (1 - CB))**0.12

    # 4. Wave Making Resistance & Total Resistance Coefficient
    # C_W wave resistance factor depends heavily on Froude number
    Cw_factor = 0.001 * math.exp(20 * (Fn - 0.25)) if Fn > 0.25 else 0.0003 * (Fn / 0.2)**3
    Cw_factor = max(0.0001, Cw_factor)

    # Total resistance coefficient C_T = (1+k)*C_F + C_W + C_A (correlation allowance 0.0004)
    Ca = 0.0004
    Ct = one_plus_k * Cf + Cw_factor + Ca

    # Total Resistance force R_T = 0.5 * rho * V^2 * S * C_T (in kN)
    R_total_N = 0.5 * RHO_SEAWATER * 1000 * (V_ms**2) * S * Ct
    R_total_kN = R_total_N / 1000.0

    # 5. Effective Power (P_E) and Brake Horsepower (P_B)
    P_E_kW = R_total_kN * V_ms
    eta = max(0.5, min(0.95, params.engine_efficiency))
    P_B_kW = P_E_kW / eta

    # Daily fuel consumption (SFOC approx 175 g/kWh for modern marine diesel engine)
    sfoc_g_kwh = 175.0
    daily_fuel_tons = (P_B_kW * 24 * sfoc_g_kwh) / 1e6

    # 6. Speed-Power Curve Generation (8 knots to V_design + 4 knots)
    speed_power_curve = []
    min_spd = max(6, int(V_knots - 6))
    max_spd = int(V_knots + 4)
    for spd in range(min_spd, max_spd + 1):
        v_test = spd * 0.514444
        fn_test = v_test / math.sqrt(GRAVITY * L)
        re_test = (v_test * L) / KINEMATIC_VISCOSITY
        cf_test = 0.075 / ((math.log10(re_test) - 2)**2)
        cw_test = 0.001 * math.exp(20 * (fn_test - 0.25)) if fn_test > 0.25 else 0.0003 * (fn_test / 0.2)**3
        ct_test = one_plus_k * cf_test + max(0.0001, cw_test) + Ca
        rt_test = (0.5 * RHO_SEAWATER * 1000 * (v_test**2) * S * ct_test) / 1000.0
        pe_test = rt_test * v_test
        pb_test = pe_test / eta
        speed_power_curve.append({
            "speed_knots": float(spd),
            "resistance_kn": round(rt_test, 1),
            "effective_power_kw": round(pe_test, 1),
            "brake_power_kw": round(pb_test, 1)
        })

    return ResistanceResult(
        froude_number=round(Fn, 3),
        reynolds_number=round(Re, 2),
        friction_coefficient=round(Cf, 5),
        total_resistance_kn=round(R_total_kN, 1),
        effective_power_kw=round(P_E_kW, 1),
        brake_horsepower_kw=round(P_B_kW, 1),
        speed_power_curve=speed_power_curve,
        daily_fuel_consumption_tons=round(daily_fuel_tons, 1)
    )

def calculate_draft_and_trim(params: MarineInputParameters, hydro: HydrostaticsResult) -> DraftTrimResult:
    """
    Calculates Fore and Aft Drafts and Trim angle.
    """
    L = params.length_bp
    T_mean = params.draft

    # Moment to Change Trim 1 cm (MCT 1cm) approximation:
    # MCT_1cm ≈ (Displacement * Longitudinal Metacentric Height BM_L) / (100 * L)
    # BM_L ≈ (0.07 * C_W^2 * L^2 * B) / nabla
    CW = params.waterplane_coefficient
    nabla = hydro.displacement_m3
    BM_L = (0.07 * CW**2 * (L**2) * params.beam) / nabla if nabla > 0 else L
    
    # LCB (Longitudinal Center of Buoyancy) approx L/2
    LCB = L / 2.0
    LCG = params.lcg

    # Trim = (LCG - LCB) * Displacement / (MCT * 100)
    trim_m = (LCG - LCB) * 0.15  # simplified trimming moment effect
    
    T_fore = T_mean - (trim_m / 2.0)
    T_aft = T_mean + (trim_m / 2.0)
    trim_angle_deg = math.degrees(math.atan(trim_m / L)) if L > 0 else 0.0

    return DraftTrimResult(
        draft_fore_m=round(T_fore, 2),
        draft_aft_m=round(T_aft, 2),
        mean_draft_m=round(T_mean, 2),
        trim_m=round(trim_m, 2),
        trim_angle_deg=round(trim_angle_deg, 3)
    )

def run_full_marine_calculations(params: MarineInputParameters, parsed_source: str = "Manual Input") -> CalculationResult:
    hydro = calculate_marine_hydrostatics(params)
    resistance = calculate_marine_resistance(params, hydro)
    draft_trim = calculate_draft_and_trim(params, hydro)

    return CalculationResult(
        inputs=params,
        hydrostatics=hydro,
        resistance=resistance,
        draft_trim=draft_trim,
        parsed_source=parsed_source
    )
