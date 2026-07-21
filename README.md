# AegisMarine - Marine Design File Processor & Engineering Calculator SPA

**AegisMarine** is an enterprise-grade Marine Engineering Single Page Application (SPA) designed for naval architects, marine engineers, and ship designers. The application ingests vessel design documents (Excel `.xlsx`/`.xls`, PDF specs, CSV datasets, JSON), automatically extracts vessel parameters, executes high-precision naval architecture formulas in the backend, and presents interactive stability curves, IMO compliance metrics, resistance predictions, and interactive 2D SVG hull cross-section visuals in a modern frontend interface.

---

## 🌟 Key Features

- **Document Parsing Engine**: Automatically parses uploaded Excel spreadsheets, PDF technical specification sheets, CSV tables, and JSON files to extract key vessel dimensions ($L_{OA}, L_{BP}, B, T, D, C_B, C_W, KG, LCG$, Service Speed).
- **1-Click Preloaded Samples**: Includes built-in demo files (`Container Ship 2500 TEU.xlsx`, `Offshore Supply Vessel.pdf`, `Tugboat Hull Data.csv`) for immediate testing.
- **Hydrostatics & Hull Form Breakdown**: Calculates Moulded Volume ($\nabla$), Mass Displacement ($\Delta$), Wetted Surface Area ($S$), Waterplane Area ($A_{WP}$), and Prismatic Coefficient ($C_P$).
- **Transverse Stability & Metacentric Height ($GM_T$)**: Computes $KB$, $BM_T$, $KM_T$, $GM_T$, and plots the $GZ$ Righting Arm stability curve up to $60^\circ$ heel angle.
- **IMO Intact Stability Verification**: Evaluates compliance against IMO Code A.749 criteria ($GM_T \ge 0.15\text{ m}$, Area under $GZ(30^\circ) \ge 0.055\text{ m}\cdot\text{rad}$, Max $GZ \ge 0.20\text{ m}$).
- **Resistance & Powering (Holtrop & ITTC)**: Predicts Froude Number ($Fn$), friction line coefficient ($C_F$), total hull drag ($R_T$), Effective Towing Power ($P_E$), Engine Brake Power ($P_B$), and estimated daily fuel consumption.
- **Interactive SVG Hull Section Visualizer**: Renders an interactive cross-section depicting Waterline ($WL$), Baseline ($K$), Center of Gravity ($G$), Center of Buoyancy ($B$), and Metacenter ($M$).
- **Technical PDF Report Exporter**: Generates downloadable PDF reports with calculation summaries using ReportLab.

---

## 📁 Repository Structure

```
marine_design_app/
├── backend/                  # Python FastAPI Backend
│   ├── main.py               # REST API Server & endpoints
│   ├── marine_formulas.py    # Hydrostatics, Metacentric Height & Holtrop resistance engine
│   ├── parsers.py            # Document parsing logic (Excel, PDF, CSV, JSON)
│   ├── models.py             # Pydantic data schemas
│   ├── report_generator.py   # ReportLab technical PDF report builder
│   ├── generate_samples.py   # Sample files generator script
│   ├── test_backend.py       # Backend calculation test suite
│   ├── requirements.txt      # Python dependencies
│   └── sample_data/          # Built-in sample marine files
├── frontend/                 # Vite + React Single Page Application (SPA)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx             # App bar & API connection indicator
│   │   │   ├── FileUploader.jsx       # Drag & drop uploader + sample selector
│   │   │   ├── ParameterEditor.jsx    # Extracted parameter editor form
│   │   │   ├── StabilityDashboard.jsx # Metacentric height (GM) & GZ curve chart
│   │   │   ├── HydrostaticsPanel.jsx  # Displacement & coefficients table
│   │   │   ├── ResistancePanel.jsx    # Powering prediction & speed curve
│   │   │   ├── VesselVisualizer.jsx   # Interactive SVG hull section (G, B, M)
│   │   │   └── ReportExporter.jsx     # Download PDF report button
│   │   ├── App.jsx                    # SPA container & reactive state manager
│   │   ├── index.css                  # Marine dark glassmorphism theme
│   │   └── main.jsx                   # React entry point
│   ├── package.json
│   └── vite.config.js
├── requirements.txt          # Root Python backend requirements
└── README.md                 # Project documentation
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Python**: 3.10+
- **Node.js**: 18+

### 1. Running the Backend (FastAPI)

```bash
# Navigate to backend directory
cd backend

# Install dependencies
pip install -r requirements.txt

# Start FastAPI server
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```
> Backend API runs at `http://127.0.0.1:8000`

### 2. Running the Frontend (Vite React SPA)

Open a new terminal window:

```bash
# Navigate to frontend directory
cd frontend

# Install Node dependencies
npm install

# Start Vite dev server
npm run dev
```
> Open browser at `http://localhost:5173/`

---

## 📐 Naval Architecture Engineering Formulas

### 1. Moulded & Mass Displacement
$$\text{Moulded Volume } \nabla = L_{BP} \cdot B \cdot T \cdot C_B \quad (\text{m}^3)$$
$$\text{Mass Displacement } \Delta = \nabla \cdot 1.025 \quad (\text{tonnes})$$

### 2. Transverse Stability & Initial Metacentric Height ($GM_T$)
$$KB = T \cdot \left(0.9 - 0.36 \cdot \frac{C_B}{C_W}\right)$$
$$I_T = \frac{C_W^2}{11.5} \cdot L_{BP} \cdot B^3, \quad BM_T = \frac{I_T}{\nabla}$$
$$KM_T = KB + BM_T, \quad GM_T = KM_T - KG$$

### 3. Righting Arm ($GZ$) Stability Curve
$$GZ(\theta) = \sin(\theta) \cdot \left( GM_T + 0.5 \cdot BM_T \cdot \tan^2(\theta) \right)$$

### 4. Resistance & Powering (ITTC / Holtrop)
$$Fn = \frac{V}{\sqrt{g \cdot L_{BP}}}, \quad C_F = \frac{0.075}{(\log_{10} Re - 2)^2}$$
$$R_T = \frac{1}{2} \rho V^2 S C_T, \quad P_E = R_T \cdot V, \quad P_B = \frac{P_E}{\eta_{engine}}$$

---

## 🧪 Testing

To execute automated backend formula and parser tests:

```bash
cd backend
python test_backend.py
```

---

## 📄 License
MIT License - Free for educational, commercial, and marine engineering design applications.
