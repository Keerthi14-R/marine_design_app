import io
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from models import CalculationResult

def generate_pdf_report(calc: CalculationResult) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontSize=20,
        leading=24,
        textColor=colors.HexColor('#0f172a'),
        fontName='Helvetica-Bold'
    )
    section_style = ParagraphStyle(
        'SecTitle',
        parent=styles['Heading2'],
        fontSize=14,
        leading=18,
        textColor=colors.HexColor('#2563eb'),
        fontName='Helvetica-Bold',
        spaceBefore=10, spaceAfter=6
    )

    elements = []
    inp = calc.inputs
    h = calc.hydrostatics
    r = calc.resistance
    dt = calc.draft_trim

    # Header
    elements.append(Paragraph("NAVAL ARCHITECTURE & HYDROSTATICS REPORT", title_style))
    elements.append(Paragraph(f"<b>Vessel:</b> {inp.vessel_name} ({inp.vessel_type}) | <b>Source File:</b> {calc.parsed_source}", styles['Normal']))
    elements.append(Spacer(1, 8))
    elements.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#2563eb'), spaceAfter=12))

    # Section 1: Vessel Particulars
    elements.append(Paragraph("1. Primary Particulars & Dimensions", section_style))
    part_data = [
        ["Parameter", "Symbol", "Value", "Unit"],
        ["Length Overall", "L_OA", f"{inp.length_overall:.1f}", "m"],
        ["Length BP", "L_BP", f"{inp.length_bp:.1f}", "m"],
        ["Moulded Beam", "B", f"{inp.beam:.1f}", "m"],
        ["Design Draft", "T", f"{inp.draft:.1f}", "m"],
        ["Moulded Depth", "D", f"{inp.depth:.1f}", "m"],
        ["Block Coefficient", "C_B", f"{inp.block_coefficient:.3f}", "-"],
        ["Waterplane Coefficient", "C_W", f"{inp.waterplane_coefficient:.3f}", "-"],
        ["Vertical Center of Gravity", "KG (VCG)", f"{inp.vcg:.2f}", "m"],
        ["Service Speed", "V", f"{inp.service_speed_knots:.1f}", "knots"]
    ]
    t1 = Table(part_data, colWidths=[180, 80, 100, 80])
    t1.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1e293b')),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#cbd5e1')),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor('#f8fafc')])
    ]))
    elements.append(t1)
    elements.append(Spacer(1, 12))

    # Section 2: Hydrostatics & Metacentric Height
    elements.append(Paragraph("2. Hydrostatics & Transverse Stability (GM)", section_style))
    hydro_data = [
        ["Calculated Metric", "Value", "Unit", "Notes"],
        ["Moulded Displacement", f"{h.displacement_m3:,.1f}", "m³", "Volumetric"],
        ["Mass Displacement", f"{h.displacement_tonnes:,.1f}", "tonnes", "Seawater (1.025 t/m³)"],
        ["Wetted Surface Area", f"{h.wetted_surface_area_m2:,.1f}", "m²", "Denny-Mumford"],
        ["Vertical Buoyancy Center (KB)", f"{h.kb_m:.2f}", "m", "From Baseline"],
        ["Metacentric Radius (BM_T)", f"{h.bm_t_m:.2f}", "m", "Transverse"],
        ["Transverse Metacenter (KM_T)", f"{h.km_t_m:.2f}", "m", "KB + BM_T"],
        ["Initial Metacentric Height (GM_T)", f"{h.gm_t_m:.2f}", "m", "KM_T - KG"],
        ["IMO Criteria Compliance", "PASS" if h.imo_compliance['overall_imo_passed'] else "WARNING", "-", "IMO Code A.749"]
    ]
    t2 = Table(hydro_data, colWidths=[200, 100, 80, 140])
    t2.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1e293b')),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#cbd5e1')),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor('#f8fafc')])
    ]))
    elements.append(t2)
    elements.append(Spacer(1, 12))

    # Section 3: Resistance & Powering
    elements.append(Paragraph("3. Resistance & Powering Estimation (Holtrop & ITTC)", section_style))
    res_data = [
        ["Hydrodynamic Metric", "Value", "Unit"],
        ["Froude Number (Fn)", f"{r.froude_number:.3f}", "-"],
        ["Friction Line Coefficient (C_F)", f"{r.friction_coefficient:.5f}", "-"],
        ["Total Hull Resistance (R_T)", f"{r.total_resistance_kn:,.1f}", "kN"],
        ["Effective Towing Power (P_E)", f"{r.effective_power_kw:,.1f}", "kW"],
        ["Brake Horsepower (P_B)", f"{r.brake_horsepower_kw:,.1f}", "kW"],
        ["Est. Daily Fuel Consumption", f"{r.daily_fuel_consumption_tons:.1f}", "tons/day"]
    ]
    t3 = Table(res_data, colWidths=[240, 140, 140])
    t3.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1e293b')),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#cbd5e1')),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor('#f8fafc')])
    ]))
    elements.append(t3)
    elements.append(Spacer(1, 12))

    # Section 4: Draft & Trim
    elements.append(Paragraph("4. Floating Position (Draft & Trim)", section_style))
    draft_data = [
        ["Draft Location", "Draft Value (m)", "Trim Angle"],
        ["Fore Draft (T_F)", f"{dt.draft_fore_m:.2f} m", "-"],
        ["Aft Draft (T_A)", f"{dt.draft_aft_m:.2f} m", "-"],
        ["Total Trim", f"{dt.trim_m:.2f} m", f"{dt.trim_angle_deg:.2f}°"]
    ]
    t4 = Table(draft_data, colWidths=[200, 160, 160])
    t4.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1e293b')),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#cbd5e1')),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor('#f8fafc')])
    ]))
    elements.append(t4)

    doc.build(elements)
    buffer.seek(0)
    return buffer.getvalue()
