from models import MarineInputParameters
from marine_formulas import run_full_marine_calculations
from parsers import parse_uploaded_file
import os

def test_formulas():
    params = MarineInputParameters(
        vessel_name="Test Feeder Vessel",
        length_bp=200.0,
        beam=32.2,
        draft=10.5,
        depth=18.5,
        block_coefficient=0.68,
        waterplane_coefficient=0.82,
        vcg=11.2,
        service_speed_knots=19.5
    )
    result = run_full_marine_calculations(params)
    
    assert result.hydrostatics.displacement_tonnes > 0
    assert result.hydrostatics.gm_t_m > 0
    assert len(result.hydrostatics.gz_curve) > 0
    assert result.resistance.total_resistance_kn > 0
    assert result.resistance.brake_horsepower_kw > 0
    print("[PASS] Hydrostatics & Resistance calculation test passed!")
    print(f"       Displacement: {result.hydrostatics.displacement_tonnes} tonnes")
    print(f"       GM_T: {result.hydrostatics.gm_t_m} m")
    print(f"       Brake Power: {result.resistance.brake_horsepower_kw} kW")

def test_sample_parsing():
    sample_excel = os.path.join("sample_data", "container_ship_spec.xlsx")
    if os.path.exists(sample_excel):
        with open(sample_excel, "rb") as f:
            parse_res = parse_uploaded_file(f.read(), "container_ship_spec.xlsx")
        assert parse_res.success is True
        assert parse_res.extracted_parameters.length_overall == 225.0
        print("[PASS] Excel sample parsing test passed!")

if __name__ == "__main__":
    test_formulas()
    test_sample_parsing()
