import os
from fastapi import FastAPI, UploadFile, File, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from typing import List, Dict, Any

from models import MarineInputParameters, CalculationResult, FileParseResponse
from parsers import parse_uploaded_file
from marine_formulas import run_full_marine_calculations
from report_generator import generate_pdf_report

app = FastAPI(
    title="AegisMarine API",
    description="Backend calculations and file reader service for Marine Engineering SPA",
    version="1.0.0"
)

# Enable CORS for Vite frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SAMPLE_DIR = os.path.join(os.path.dirname(__file__), "sample_data")

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "AegisMarine Engineering & Hydrostatics Calculation Engine",
        "endpoints": [
            "/api/parse-file",
            "/api/calculate",
            "/api/sample-files",
            "/api/parse-sample/{filename}",
            "/api/export-pdf"
        ]
    }

@app.post("/api/parse-file", response_model=FileParseResponse)
async def parse_file(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        return parse_uploaded_file(contents, file.filename)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to process file: {str(e)}")

@app.post("/api/calculate", response_model=CalculationResult)
def calculate_marine_specs(params: MarineInputParameters, parsed_source: str = "Manual Input"):
    try:
        return run_full_marine_calculations(params, parsed_source)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Calculation error: {str(e)}")

@app.get("/api/sample-files")
def list_sample_files():
    samples = [
        {
            "filename": "container_ship_spec.xlsx",
            "title": "Container Ship 2500 TEU (Excel)",
            "type": "excel",
            "description": "Standard feeder container vessel specifications with hydrostatic baseline."
        },
        {
            "filename": "offshore_supply_vessel.pdf",
            "title": "Offshore Supply Vessel OSV-80M (PDF)",
            "type": "pdf",
            "description": "Technical design sheet extracted from PDF documentation."
        },
        {
            "filename": "tugboat_hull_data.csv",
            "title": "Ocean Titan Tug (CSV)",
            "type": "csv",
            "description": "Harbor & escort tugboat hull dimensions dataset."
        }
    ]
    return {"samples": samples}

@app.post("/api/parse-sample/{filename}", response_model=FileParseResponse)
def parse_sample_file(filename: str):
    file_path = os.path.join(SAMPLE_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Sample file not found")
    
    with open(file_path, "rb") as f:
        contents = f.read()
    
    return parse_uploaded_file(contents, filename)

@app.get("/api/download-sample/{filename}")
def download_sample_file(filename: str):
    file_path = os.path.join(SAMPLE_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Sample file not found")
    return FileResponse(file_path, filename=filename)

@app.post("/api/export-pdf")
def export_pdf(calc: CalculationResult):
    try:
        pdf_bytes = generate_pdf_report(calc)
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename=Marine_Report_{calc.inputs.vessel_name.replace(' ', '_')}.pdf"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation error: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
