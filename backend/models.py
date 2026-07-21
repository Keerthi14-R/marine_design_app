from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any

class MarineInputParameters(BaseModel):
    vessel_name: str = Field(default="Container Vessel 2500 TEU", description="Name or identifier of vessel")
    vessel_type: str = Field(default="Container Ship", description="Container Ship, Bulk Carrier, Tanker, Tugboat, OSV")
    length_overall: float = Field(default=210.0, description="Length overall (L_OA) in meters")
    length_bp: float = Field(default=200.0, description="Length between perpendiculars (L_BP) in meters")
    beam: float = Field(default=32.2, description="Moulded Beam (B) in meters")
    draft: float = Field(default=10.5, description="Design Draft (T) in meters")
    depth: float = Field(default=18.5, description="Moulded Depth (D) in meters")
    block_coefficient: float = Field(default=0.68, description="Block coefficient (C_B)")
    waterplane_coefficient: float = Field(default=0.82, description="Waterplane area coefficient (C_W)")
    midship_coefficient: float = Field(default=0.98, description="Midship section coefficient (C_M)")
    vcg: float = Field(default=11.2, description="Vertical Center of Gravity (KG or VCG) in meters")
    lcg: float = Field(default=98.0, description="Longitudinal Center of Gravity from Aft Perpendicular in meters")
    service_speed_knots: float = Field(default=19.5, description="Design service speed in knots")
    engine_efficiency: float = Field(default=0.85, description="Propulsion efficiency factor")

class GZCurvePoint(BaseModel):
    angle_deg: float
    angle_rad: float
    gz_m: float

class HydrostaticsResult(BaseModel):
    displacement_m3: float
    displacement_tonnes: float
    wetted_surface_area_m2: float
    waterplane_area_m2: float
    prismatic_coefficient: float
    kb_m: float
    bm_t_m: float
    km_t_m: float
    gm_t_m: float
    gz_curve: List[GZCurvePoint]
    imo_compliance: Dict[str, Any]

class ResistanceResult(BaseModel):
    froude_number: float
    reynolds_number: float
    friction_coefficient: float
    total_resistance_kn: float
    effective_power_kw: float
    brake_horsepower_kw: float
    speed_power_curve: List[Dict[str, float]]
    daily_fuel_consumption_tons: float

class DraftTrimResult(BaseModel):
    draft_fore_m: float
    draft_aft_m: float
    mean_draft_m: float
    trim_m: float
    trim_angle_deg: float

class CalculationResult(BaseModel):
    inputs: MarineInputParameters
    hydrostatics: HydrostaticsResult
    resistance: ResistanceResult
    draft_trim: DraftTrimResult
    parsed_source: Optional[str] = "Manual Input / Default"

class FileParseResponse(BaseModel):
    filename: str
    success: bool
    message: str
    extracted_parameters: MarineInputParameters
    raw_data_summary: Dict[str, Any] = {}
