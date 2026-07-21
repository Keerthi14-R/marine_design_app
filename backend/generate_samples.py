import os
import pandas as pd
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

os.makedirs("sample_data", exist_ok=True)

# 1. Generate Excel Sample: Container Ship 2500 TEU
excel_data = {
    "Parameter": [
        "Vessel Name", "Vessel Type", "Length Overall (L_OA)", "Length BP (L_BP)",
        "Moulded Beam (B)", "Design Draft (T)", "Moulded Depth (D)",
        "Block Coefficient (C_B)", "Waterplane Coefficient (C_W)", "Midship Coefficient (C_M)",
        "Vertical Center of Gravity (KG)", "Longitudinal Center of Gravity (LCG)",
        "Service Speed", "Engine Efficiency"
    ],
    "Value": [
        "Pacific Express 2500", "Container Ship", 225.0, 212.0,
        32.2, 10.8, 19.2,
        0.66, 0.81, 0.98,
        11.5, 102.5,
        21.5, 0.85
    ],
    "Unit": [
        "-", "-", "m", "m",
        "m", "m", "m",
        "-", "-", "-",
        "m", "m",
        "knots", "-"
    ]
}
df_excel = pd.DataFrame(excel_data)
df_excel.to_excel("sample_data/container_ship_spec.xlsx", index=False)
print("Created container_ship_spec.xlsx")

# 2. Generate CSV Sample: Tugboat Hull Data
csv_data = """Parameter,Value,Unit
Vessel Name,Ocean Titan Tug,
Vessel Type,Tugboat,
Length Overall (L_OA),34.5,m
Length BP (L_BP),32.0,m
Moulded Beam (B),11.8,m
Design Draft (T),4.6,m
Moulded Depth (D),5.8,m
Block Coefficient (C_B),0.56,-
Waterplane Coefficient (C_W),0.76,-
Midship Coefficient (C_M),0.92,-
Vertical Center of Gravity (KG),3.8,m
Longitudinal Center of Gravity (LCG),15.5,m
Service Speed,13.0,knots
Engine Efficiency,0.80,-
"""
with open("sample_data/tugboat_hull_data.csv", "w") as f:
    f.write(csv_data)
print("Created tugboat_hull_data.csv")

# 3. Generate PDF Sample: Offshore Supply Vessel Specification
pdf_filename = "sample_data/offshore_supply_vessel.pdf"
doc = SimpleDocTemplate(pdf_filename, pagesize=letter)
styles = getSampleStyleSheet()
story = []

title_style = ParagraphStyle('TitleStyle', parent=styles['Heading1'], fontSize=18, textColor=colors.HexColor('#0f172a'), spaceAfter=12)
story.append(Paragraph("NAVISHIP ENGINEERING TECHNICAL SPECIFICATION", title_style))
story.append(Paragraph("Offshore Supply & Anchor Handling Vessel (OSV 80M)", styles['Heading2']))
story.append(Spacer(1, 14))

story.append(Paragraph("<b>Project Identifier:</b> OSV-80-M-2026", styles['Normal']))
story.append(Paragraph("<b>Vessel Name:</b> Arctic Vanguard", styles['Normal']))
story.append(Paragraph("<b>Vessel Type:</b> Offshore Supply Vessel", styles['Normal']))
story.append(Spacer(1, 10))

table_data = [
    ["Design Metric / Parameter", "Value", "Unit"],
    ["Length Overall (L_OA)", "82.5", "m"],
    ["Length BP (L_BP)", "76.0", "m"],
    ["Moulded Beam (B)", "18.0", "m"],
    ["Design Draft (T)", "6.2", "m"],
    ["Moulded Depth (D)", "8.5", "m"],
    ["Block Coefficient (C_B)", "0.72", "-"],
    ["Waterplane Coefficient (C_W)", "0.85", "-"],
    ["Midship Coefficient (C_M)", "0.96", "-"],
    ["Vertical Center of Gravity (KG)", "5.4", "m"],
    ["Longitudinal Center of Gravity (LCG)", "36.8", "m"],
    ["Service Speed", "15.0", "knots"],
    ["Engine Efficiency", "0.82", "-"]
]

t = Table(table_data, colWidths=[200, 100, 100])
t.setStyle(TableStyle([
    ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1e293b')),
    ('TEXTCOLOR', (0,0), (-1,0), colors.white),
    ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
    ('BOTTOMPADDING', (0,0), (-1,0), 6),
    ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#cbd5e1')),
]))
story.append(t)
doc.build(story)
print("Created offshore_supply_vessel.pdf")
