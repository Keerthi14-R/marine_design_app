import io
import re
import json
import pandas as pd
from pypdf import PdfReader
from typing import Dict, Any, Tuple
from models import MarineInputParameters, FileParseResponse

PARAM_ALIASES = {
    "vessel_name": [r"vessel\s*name", r"ship\s*name", r"project\s*name", r"vessel", r"name"],
    "vessel_type": [r"vessel\s*type", r"ship\s*type", r"type", r"category"],
    "length_overall": [r"length\s*overall", r"l_?oa", r"loa", r"overall\s*length"],
    "length_bp": [r"length\s*between\s*perpendiculars", r"l_?bp", r"lbp", r"length\s*bp", r"length"],
    "beam": [r"moulded\s*beam", r"beam", r"breadth", r"\bb\b", r"width"],
    "draft": [r"design\s*draft", r"moulded\s*draft", r"draft", r"\bt\b", r"draught"],
    "depth": [r"moulded\s*depth", r"depth", r"\bd\b"],
    "block_coefficient": [r"block\s*coefficient", r"c_?b", r"cb", r"block\s*coeff"],
    "waterplane_coefficient": [r"waterplane\s*coefficient", r"c_?w", r"cw", r"waterplane\s*coeff"],
    "midship_coefficient": [r"midship\s*coefficient", r"c_?m", r"cm", r"midship\s*coeff"],
    "vcg": [r"vertical\s*center\s*of\s*gravity", r"vcg", r"kg", r"v\.c\.g\."],
    "lcg": [r"longitudinal\s*center\s*of\s*gravity", r"lcg", r"l\.c\.g\."],
    "service_speed_knots": [r"service\s*speed", r"design\s*speed", r"speed", r"knots", r"\bv\b"],
    "engine_efficiency": [r"engine\s*efficiency", r"propulsion\s*efficiency", r"efficiency", r"eta"]
}

def parse_text_for_parameters(text: str, default_params: MarineInputParameters) -> Tuple[MarineInputParameters, Dict[str, Any]]:
    extracted_dict = default_params.model_dump()
    raw_found = {}

    lines = text.split('\n')
    for line in lines:
        if not line.strip() or ':' not in line and '=' not in line and ',' not in line and '\t' not in line:
            continue
        
        # Split by separator
        parts = re.split(r'[:=,\t]', line, maxsplit=1)
        if len(parts) < 2:
            continue
            
        raw_key = parts[0].strip().lower()
        raw_val = parts[1].strip()

        # Check key against param aliases
        for param_name, aliases in PARAM_ALIASES.items():
            for alias in aliases:
                if re.search(alias, raw_key, re.IGNORECASE):
                    # Parse numeric value
                    num_match = re.search(r'[-+]?\d*\.\d+|\d+', raw_val)
                    if param_name in ["vessel_name", "vessel_type"]:
                        clean_str = raw_val.strip(" \"'")
                        if clean_str:
                            extracted_dict[param_name] = clean_str
                            raw_found[param_name] = clean_str
                    elif num_match:
                        val = float(num_match.group())
                        extracted_dict[param_name] = val
                        raw_found[param_name] = val

    return MarineInputParameters(**extracted_dict), raw_found

def parse_excel_or_csv(file_bytes: bytes, filename: str) -> FileParseResponse:
    default_params = MarineInputParameters()
    try:
        if filename.endswith('.csv'):
            df = pd.read_csv(io.BytesIO(file_bytes))
        else:
            df = pd.read_excel(io.BytesIO(file_bytes))

        # Convert dataframe content to text string representation for flexible matching
        text_lines = []
        for index, row in df.iterrows():
            row_str = " ".join([str(val) for val in row.values if pd.notna(val)])
            text_lines.append(row_str)
            # Also key-value checking if 2-column key/val table
            if len(row.values) >= 2:
                k, v = str(row.values[0]), str(row.values[1])
                text_lines.append(f"{k}: {v}")

        combined_text = "\n".join(text_lines)
        extracted, raw_found = parse_text_for_parameters(combined_text, default_params)

        return FileParseResponse(
            filename=filename,
            success=True,
            message=f"Successfully extracted {len(raw_found)} marine parameters from {filename}",
            extracted_parameters=extracted,
            raw_data_summary={"columns": list(df.columns), "row_count": len(df), "keys_found": list(raw_found.keys())}
        )
    except Exception as e:
        return FileParseResponse(
            filename=filename,
            success=False,
            message=f"Error parsing tabular file: {str(e)}",
            extracted_parameters=default_params,
            raw_data_summary={}
        )

def parse_pdf(file_bytes: bytes, filename: str) -> FileParseResponse:
    default_params = MarineInputParameters()
    try:
        reader = PdfReader(io.BytesIO(file_bytes))
        text_content = ""
        for page in reader.pages:
            t = page.extract_text()
            if t:
                text_content += t + "\n"

        extracted, raw_found = parse_text_for_parameters(text_content, default_params)

        return FileParseResponse(
            filename=filename,
            success=True,
            message=f"Successfully extracted {len(raw_found)} marine parameters from PDF document",
            extracted_parameters=extracted,
            raw_data_summary={"pages": len(reader.pages), "keys_found": list(raw_found.keys())}
        )
    except Exception as e:
        return FileParseResponse(
            filename=filename,
            success=False,
            message=f"Error reading PDF file: {str(e)}",
            extracted_parameters=default_params,
            raw_data_summary={}
        )

def parse_json(file_bytes: bytes, filename: str) -> FileParseResponse:
    default_params = MarineInputParameters()
    try:
        data = json.loads(file_bytes.decode('utf-8'))
        if isinstance(data, dict):
            # Parse parameters or nested params
            p_dict = data.get("parameters", data)
            merged = default_params.model_dump()
            keys_found = []
            for k, v in p_dict.items():
                k_clean = k.lower().strip()
                for param_name, aliases in PARAM_ALIASES.items():
                    if k_clean == param_name or any(re.search(a, k_clean) for a in aliases):
                        merged[param_name] = v
                        keys_found.append(param_name)
                        break

            return FileParseResponse(
                filename=filename,
                success=True,
                message=f"Successfully parsed JSON parameters ({len(keys_found)} fields mapped)",
                extracted_parameters=MarineInputParameters(**merged),
                raw_data_summary={"keys_found": keys_found}
            )
        else:
            raise ValueError("JSON root must be an object/dict")
    except Exception as e:
        return FileParseResponse(
            filename=filename,
            success=False,
            message=f"Error parsing JSON: {str(e)}",
            extracted_parameters=default_params,
            raw_data_summary={}
        )

def parse_uploaded_file(file_bytes: bytes, filename: str) -> FileParseResponse:
    lower_fn = filename.lower()
    if lower_fn.endswith('.xlsx') or lower_fn.endswith('.xls') or lower_fn.endswith('.csv'):
        return parse_excel_or_csv(file_bytes, filename)
    elif lower_fn.endswith('.pdf'):
        return parse_pdf(file_bytes, filename)
    elif lower_fn.endswith('.json'):
        return parse_json(file_bytes, filename)
    else:
        # Fallback text parser
        try:
            txt = file_bytes.decode('utf-8', errors='ignore')
            extracted, raw_found = parse_text_for_parameters(txt, MarineInputParameters())
            return FileParseResponse(
                filename=filename,
                success=True,
                message=f"Extracted parameters from text file",
                extracted_parameters=extracted,
                raw_data_summary={"keys_found": list(raw_found.keys())}
            )
        except Exception as e:
            return FileParseResponse(
                filename=filename,
                success=False,
                message=f"Unsupported file format: {filename}",
                extracted_parameters=MarineInputParameters(),
                raw_data_summary={}
            )
