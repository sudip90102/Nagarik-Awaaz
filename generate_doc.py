import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls

doc = Document()

# Set standard 1-inch margins
for section in doc.sections:
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)
    section.different_first_page_header_footer = True
    
    # Header & Footer for normal pages
    header = section.header
    hp = header.paragraphs[0]
    hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    hrun = hp.add_run("Nagarik Awaaz (नागरिक आवाज) | Project & Operational Report")
    hrun.font.name = "Segoe UI"
    hrun.font.size = Pt(8.5)
    hrun.font.color.rgb = RGBColor(148, 163, 184)
    
    footer = section.footer
    fp = footer.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    frun1 = fp.add_run("Bharatpur Metropolitan City Pilot Proposal  •  Confidential & Proprietary")
    frun1.font.name = "Segoe UI"
    frun1.font.size = Pt(8.5)
    frun1.font.color.rgb = RGBColor(148, 163, 184)

# Color Palette
PRIMARY_COLOR = RGBColor(30, 58, 138)     # #1E3A8A Navy
SECONDARY_COLOR = RGBColor(71, 85, 105)   # #475569 Slate
TEXT_DARK = RGBColor(30, 41, 59)          # #1E293B
BG_LIGHT = "F8FAFC"
BG_HEADER = "1E3A8A"

def set_cell_background(cell, hex_color):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=120, bottom=120, left=180, right=180):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(f'<w:tcMar {nsdecls("w")}><w:top w:w="{top}" w:type="dxa"/><w:bottom w:w="{bottom}" w:type="dxa"/><w:left w:w="{left}" w:type="dxa"/><w:right w:w="{right}" w:type="dxa"/></w:tcMar>')
    tcPr.append(tcMar)

def set_table_borders(table, color="E2E8F0"):
    tblPr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="4" w:space="0" w:color="{color}"/>'
        f'<w:bottom w:val="single" w:sz="6" w:space="0" w:color="{color}"/>'
        f'<w:left w:val="none"/>'
        f'<w:right w:val="none"/>'
        f'<w:insideH w:val="single" w:sz="4" w:space="0" w:color="{color}"/>'
        f'<w:insideV w:val="none"/>'
        f'</w:tblBorders>'
    )
    tblPr.append(borders)

def add_title(text, subtitle=None):
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    table.columns[0].width = Inches(6.5)
    
    cell = table.cell(0, 0)
    set_cell_background(cell, "0F172A")
    set_cell_margins(cell, top=320, bottom=320, left=320, right=320)
    
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(4)
    run_badge = p.add_run("PROJECT SPECIFICATION & OPERATIONAL REPORT\n")
    run_badge.font.name = "Segoe UI"
    run_badge.font.size = Pt(9.5)
    run_badge.font.bold = True
    run_badge.font.color.rgb = RGBColor(147, 197, 253)
    
    run_title = p.add_run("Nagarik Awaaz (नागरिक आवाज)")
    run_title.font.name = "Segoe UI"
    run_title.font.size = Pt(24)
    run_title.font.bold = True
    run_title.font.color.rgb = RGBColor(255, 255, 255)
    
    if subtitle:
        p2 = cell.add_paragraph()
        p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p2.paragraph_format.space_before = Pt(6)
        p2.paragraph_format.space_after = Pt(0)
        run_sub = p2.add_run(subtitle)
        run_sub.font.name = "Segoe UI"
        run_sub.font.size = Pt(11)
        run_sub.font.color.rgb = RGBColor(226, 232, 240)
    
    p_meta = doc.add_paragraph()
    p_meta.paragraph_format.space_before = Pt(12)
    p_meta.paragraph_format.space_after = Pt(18)
    p_meta.alignment = WD_ALIGN_PARAGRAPH.CENTER
    m1 = p_meta.add_run("Jurisdiction: ")
    m1.bold = True
    m1.font.size = Pt(9.5)
    m1.font.color.rgb = SECONDARY_COLOR
    m2 = p_meta.add_run("Bharatpur Metropolitan City (Wards 1–29)   |   ")
    m2.font.size = Pt(9.5)
    m2.font.color.rgb = SECONDARY_COLOR
    m3 = p_meta.add_run("Platform: ")
    m3.bold = True
    m3.font.size = Pt(9.5)
    m3.font.color.rgb = SECONDARY_COLOR
    m4 = p_meta.add_run("Mobile PWA & Ward Staff Queue")
    m4.font.size = Pt(9.5)
    m4.font.color.rgb = SECONDARY_COLOR

def add_heading_1(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(18)
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    run.font.name = "Segoe UI"
    run.font.size = Pt(15)
    run.font.bold = True
    run.font.color.rgb = PRIMARY_COLOR
    
    pBdr = parse_xml(f'<w:pBdr {nsdecls("w")}><w:bottom w:val="single" w:sz="12" w:space="4" w:color="2563EB"/></w:pBdr>')
    p._p.get_or_add_pPr().append(pBdr)

def add_heading_2(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(12)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    run.font.name = "Segoe UI"
    run.font.size = Pt(12)
    run.font.bold = True
    run.font.color.rgb = RGBColor(30, 41, 59)

def add_heading_3(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    run.font.name = "Segoe UI"
    run.font.size = Pt(10.5)
    run.font.bold = True
    run.font.color.rgb = PRIMARY_COLOR

def add_paragraph(text, bold_prefix=None, space_after=4):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.line_spacing = 1.15
    if bold_prefix:
        r_pre = p.add_run(bold_prefix)
        r_pre.font.name = "Segoe UI"
        r_pre.font.size = Pt(10)
        r_pre.font.bold = True
        r_pre.font.color.rgb = TEXT_DARK
    r = p.add_run(text)
    r.font.name = "Segoe UI"
    r.font.size = Pt(10)
    r.font.color.rgb = TEXT_DARK
    return p

def add_bullet(text, bold_prefix=None):
    p = doc.add_paragraph(style='List Bullet')
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.line_spacing = 1.15
    if bold_prefix:
        r_pre = p.add_run(bold_prefix)
        r_pre.font.name = "Segoe UI"
        r_pre.font.size = Pt(10)
        r_pre.font.bold = True
        r_pre.font.color.rgb = TEXT_DARK
    r = p.add_run(text)
    r.font.name = "Segoe UI"
    r.font.size = Pt(10)
    r.font.color.rgb = TEXT_DARK
    return p

def add_callout(text, title=None, border_color="2563EB", bg_color="EFF6FF"):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    tbl.columns[0].width = Inches(6.5)
    cell = tbl.cell(0, 0)
    set_cell_background(cell, bg_color)
    set_cell_margins(cell, top=140, bottom=140, left=200, right=180)
    
    tcPr = cell._tc.get_or_add_tcPr()
    tcBorders = parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        f'<w:left w:val="single" w:sz="24" w:space="0" w:color="{border_color}"/>'
        f'<w:top w:val="none"/>'
        f'<w:right w:val="none"/>'
        f'<w:bottom w:val="none"/>'
        f'</w:tcBorders>'
    )
    tcPr.append(tcBorders)
    
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.line_spacing = 1.15
    if title:
        rt = p.add_run(f"{title}\n")
        rt.font.name = "Segoe UI"
        rt.font.size = Pt(10)
        rt.font.bold = True
        rt.font.color.rgb = PRIMARY_COLOR
    r = p.add_run(text)
    r.font.name = "Segoe UI"
    r.font.size = Pt(9.5)
    r.font.italic = True
    r.font.color.rgb = TEXT_DARK
    
    sp = doc.add_paragraph()
    sp.paragraph_format.space_before = Pt(2)
    sp.paragraph_format.space_after = Pt(4)

def add_code_block(code_text):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    tbl.columns[0].width = Inches(6.5)
    cell = tbl.cell(0, 0)
    set_cell_background(cell, "F1F5F9")
    set_cell_margins(cell, top=140, bottom=140, left=180, right=180)
    
    tcPr = cell._tc.get_or_add_tcPr()
    borders = parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        f'<w:left w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>'
        f'<w:top w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>'
        f'<w:right w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>'
        f'<w:bottom w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>'
        f'</w:tcBorders>'
    )
    tcPr.append(borders)
    
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.line_spacing = 1.05
    run = p.add_run(code_text)
    run.font.name = "Consolas"
    run.font.size = Pt(8.5)
    run.font.color.rgb = RGBColor(15, 23, 42)
    
    sp = doc.add_paragraph()
    sp.paragraph_format.space_before = Pt(2)
    sp.paragraph_format.space_after = Pt(4)

# -------------------------------------------------------------
# 1. Document Header & Title
# -------------------------------------------------------------
add_title("Nagarik Awaaz (नागरिक आवाज)", "Civic Issue Reporting & Resolution Platform — Bharatpur Metropolitan City Pilot")

# -------------------------------------------------------------
# 1. Executive Summary: What is Nagarik Awaaz?
# -------------------------------------------------------------
add_heading_1("1. Executive Summary: What is Nagarik Awaaz?")

add_paragraph(
    "Nagarik Awaaz (Nepali for \"Citizen’s Voice\") is a lightweight, mobile-first civic reporting and issue-resolution platform designed specifically for the citizens and local administration of Bharatpur Metropolitan City (BMC), Nepal."
)
add_paragraph(
    "It allows any resident to take a photo of a civic problem (such as an overflowing garbage pile, broken road, leaking water pipe, or dark streetlight), tag its location, and submit it directly to the exact Ward Office responsible for fixing it—in under 60 seconds, without needing to create an account or set a password."
)

add_heading_2("The Problem It Solves")
add_paragraph("Civic grievances in Nepali municipalities are traditionally stuck in inefficient systems:")
add_bullet(" Reporting an issue typically requires in-person visits to a ward office or informal phone calls. These complaints are rarely logged, frequently lost, and depend entirely on who happens to answer.", bold_prefix="Slow and Undocumented Channels:")
add_bullet(" National platforms like Hello Sarkar route complaints to central ministries far removed from grassroots ward teams who actually do the physical maintenance. Citizens rarely receive updates on whether their issue was addressed.", bold_prefix="Distant Centralized Platforms:")
add_bullet(" Independent platforms (such as the Suchak platform launched earlier in 2026) struggled because technology alone cannot solve municipal problems without formal institutional agreements with local authorities to receive, assign, and resolve tickets.", bold_prefix="The \"Orphaned Tool\" Pitfall:")

add_heading_2("How Nagarik Awaaz is Different")
add_bullet(" Rather than dropping into a general municipality inbox, spatial GIS algorithms route each report straight to the specific Ward Office (out of Bharatpur's 29 wards).", bold_prefix="Direct Ward Routing:")
add_bullet(" A ward staff member cannot simply click \"Resolved\"; they must upload a photo verifying the completed work.", bold_prefix="Proof of Resolution:")
add_bullet(" Every citizen report and resolution is visible on a public live map and status feed, rebuilding civic trust through radical transparency.", bold_prefix="Radical Public Transparency:")
add_bullet(" Built as a Progressive Web App (PWA) with client-side image compression and local offline storage so it works reliably on budget Android smartphones and 3G/4G connections.", bold_prefix="Low-Bandwidth & Offline Friendly:")

add_callout(
    "\"The core gap is not technology. It is the absence of an institutional commitment on the government side to receive, assign, and close reports, paired with a simple enough citizen-facing tool that people actually use it more than once.\"",
    title="Core Philosophy"
)

# -------------------------------------------------------------
# 2. Who Are the Target Audiences?
# -------------------------------------------------------------
add_heading_1("2. Who Are the Target Audiences?")

add_paragraph("Nagarik Awaaz connects four primary groups of stakeholders across Bharatpur Metropolitan City:")

table_aud = doc.add_table(rows=5, cols=3)
table_aud.alignment = WD_TABLE_ALIGNMENT.CENTER
table_aud.autofit = False
set_table_borders(table_aud)

col_widths_aud = [Inches(1.5), Inches(2.2), Inches(2.8)]
headers_aud = ["Target Group", "Who They Are", "How They Use Nagarik Awaaz"]

hdr_cells = table_aud.rows[0].cells
for idx, text in enumerate(headers_aud):
    hdr_cells[idx].width = col_widths_aud[idx]
    set_cell_background(hdr_cells[idx], BG_HEADER)
    set_cell_margins(hdr_cells[idx], top=140, bottom=140, left=140, right=140)
    p = hdr_cells[idx].paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    r = p.add_run(text)
    r.font.name = "Segoe UI"
    r.font.size = Pt(9.5)
    r.font.bold = True
    r.font.color.rgb = RGBColor(255, 255, 255)

data_aud = [
    ("Everyday Citizens", "Residents, shopkeepers, commuters, and youth across Bharatpur", "Snap photos of broken civic amenities, submit reports anonymously in under a minute, upvote neighbor complaints, and track resolution in real time."),
    ("Ward Staff & Field Workers", "Ward secretaries, municipal engineers, sanitary workers, and maintenance teams", "Access a dedicated ward queue, review issues within their jurisdiction, dispatch maintenance teams, and upload proof photos when resolved."),
    ("City Leadership (BMC Admin)", "Mayor, Deputy Mayor, Chief Administrative Officer, department heads", "Monitor municipality-wide metrics (assignment speeds, ward closure rates, common hotspots) and export CSV data for budget and policy planning."),
    ("Civil Society & Local Media", "Community clubs (Tole Bikas Samiti), journalists, civic activists", "Inspect the public status board to hold local government accountable to public commitments and track neighborhood quality of life.")
]

for row_idx, row_data in enumerate(data_aud, start=1):
    row_cells = table_aud.rows[row_idx].cells
    bg = "FFFFFF" if row_idx % 2 != 0 else BG_LIGHT
    for col_idx, cell_value in enumerate(row_data):
        row_cells[col_idx].width = col_widths_aud[col_idx]
        set_cell_background(row_cells[col_idx], bg)
        set_cell_margins(row_cells[col_idx], top=120, bottom=120, left=140, right=140)
        p = row_cells[col_idx].paragraphs[0]
        p.paragraph_format.line_spacing = 1.15
        p.paragraph_format.space_after = Pt(2)
        r = p.add_run(cell_value)
        r.font.name = "Segoe UI"
        r.font.size = Pt(9)
        if col_idx == 0:
            r.font.bold = True
            r.font.color.rgb = PRIMARY_COLOR
        else:
            r.font.color.rgb = TEXT_DARK

sp = doc.add_paragraph()
sp.paragraph_format.space_before = Pt(4)
sp.paragraph_format.space_after = Pt(8)

# -------------------------------------------------------------
# 3. What Does the Platform Do? (Key Features)
# -------------------------------------------------------------
add_heading_1("3. What Does the Platform Do? (Key Features)")

add_heading_2("A. For Citizens")
add_bullet(" No username, password, or email registration required. Citizens only provide their mobile number to receive SMS progress notifications.", bold_prefix="No Account Friction:")
add_bullet(" Users snap a photo directly from their camera. The platform compresses the photo client-side down to 300–500 KB before upload to conserve mobile data.", bold_prefix="Instant Photo & Smart Compression:")
add_bullet(" Automatically captures location coordinates and determines the correct ward using spatial GIS boundaries, with a manual ward selector fallback (Wards 1 to 29).", bold_prefix="Automatic GPS & Ward Matching:")
add_bullet(" If mobile connectivity drops while on the road, reports are saved locally on the phone (via browser IndexedDB) and submit automatically once internet is restored.", bold_prefix="Offline-Ready Submission:")
add_bullet(" Citizens can view real-time civic issues across Bharatpur on an interactive Leaflet map, upvote issues affecting their commute, and leave community comments.", bold_prefix="Public Status Board & Interactive Map:")
add_bullet(" Automated SMS alerts (via Nepal-based Sparrow SMS gateway) confirm ticket submission, ward assignment, and resolution.", bold_prefix="SMS Notifications:")

add_heading_2("B. For Ward Officials & City Administration")
add_bullet(" Secure staff login where each ward officer only sees tickets belonging to their designated ward.", bold_prefix="Role-Gated Staff Dashboard:")
add_bullet(" Staff can Acknowledge (in_progress), Reject (must provide an accountable public reason, e.g., duplicate or out of jurisdiction), or Resolve.", bold_prefix="Simple 3-Action Workflow:")
add_bullet(" To close a ticket as resolved, staff must upload a photo showing the fixed road, cleared garbage, or repaired streetlight.", bold_prefix="Mandatory Photo Proof:")
add_bullet(" Visual status breakdown charts (received, in-progress, resolved, rejected) and one-click CSV export for ward meetings and municipal audits.", bold_prefix="Analytics & Data Export:")

# -------------------------------------------------------------
# 4. End-to-End Walkthrough: A Real-Life Example
# -------------------------------------------------------------
add_heading_1("4. End-to-End Walkthrough: A Real-Life Example")

add_heading_2("Workflow Diagram")
diagram_text = (
    "+-----------------------------------------------------------------------------------------+\n"
    "|                                   REPORT LIFECYCLE                                      |\n"
    "+-----------------------------------------------------------------------------------------+\n"
    " [ Citizen (Sunita) ]\n"
    "       |  1. Takes photo of garbage & submits with GPS + phone\n"
    "       v\n"
    " [ Nagarik Awaaz PWA ]\n"
    "       |  2. Compresses photo to 350KB & checks PostGIS ward boundary (Ward 10)\n"
    "       v\n"
    " [ Express API + Database ] ---> [ Sparrow SMS ] ---> Citizen receives confirmation SMS\n"
    "       |\n"
    "       v\n"
    " [ Ward 10 Staff Portal ]\n"
    "       |  3. Ward Officer clicks 'Acknowledge' (Status: in_progress)\n"
    "       |  4. Field sanitation crew dispatched to Hakim Chowk\n"
    "       |  5. Officer uploads proof photo of clean street & marks 'Resolved'\n"
    "       v\n"
    " [ Public Board & Map ] <--- Public sees before-and-after proof photo\n"
    "       &\n"
    " [ Sparrow SMS ] ---------> Citizen receives final resolution alert SMS\n"
    "+-----------------------------------------------------------------------------------------+"
)
add_code_block(diagram_text)

add_heading_2("Detailed Real-Life Scenario: Sunita in Hakim Chowk (Ward 10)")

add_bullet(" Sunita is walking through Hakim Chowk (Ward 10, Bharatpur) and notices an open manhole and uncollected garbage blocking the pedestrian path.", bold_prefix="1. The Discovery:")
add_bullet(" She opens nagarikawaaz.org on her mobile browser (no app store download required). She taps 'Garbage & waste', clicks 'Take Photo', and hits 'Get GPS Location'. She enters her phone number 98XXXXXXXX and taps 'Submit Report'. Total elapsed time: 45 seconds.", bold_prefix="2. The Submission:")
add_bullet(" The phone compresses the 6 MB camera photo into a lightweight 350 KB WebP image. The backend runs a spatial query against Bharatpur ward coordinates and automatically assigns the report to Ward 10. An SMS arrives on Sunita's phone: 'Nagarik Awaaz: Your report has been received and routed to Ward 10.'", bold_prefix="3. The Behind-the-Scenes Routing:")
add_bullet(" The Ward 10 maintenance officer logs into the portal, sees Sunita's report, and acknowledges it (status becomes in_progress). The ward dispatches a sanitation crew to clear the waste.", bold_prefix="4. Action at the Ward Office:")
add_bullet(" Once cleared, the ward staff visits the site, takes a photo of the clean street, and uploads it via the dashboard to mark the issue Resolved. Sunita receives an SMS: 'Nagarik Awaaz: Your report has been resolved! Check the public board for proof.' Neighbors visiting the public status board see the before-and-after photos, verifying that public tax funds and local staff delivered results.", bold_prefix="5. Resolution with Proof:")

# -------------------------------------------------------------
# 5. System Architecture & Tech Stack
# -------------------------------------------------------------
add_heading_1("5. System Architecture & Tech Stack")

arch_diagram = (
    " [ Citizen Mobile Browser / PWA ]  <====>  [ Public Status Board & Map ]\n"
    "             │                                         ▲\n"
    "             ▼                                         │\n"
    "     [ React 19 Frontend ]                             │\n"
    "     (Vite, TypeScript, PWA, Leaflet, IndexedDB)       │\n"
    "             │                                         │\n"
    "             │ REST API (HTTPS / JSON + Multipart)     │\n"
    "             ▼                                         │\n"
    "     [ Node.js & Express 5 Backend ] ──────────────────┘\n"
    "      ├── Sharp (WebP image optimization & compression)\n"
    "      ├── JWT & Bcrypt (Role-gated Ward staff authentication)\n"
    "      ├── Express Rate Limiting (Spam prevention)\n"
    "      │\n"
    "      ├── [ PostgreSQL + PostGIS ]\n"
    "      │    ├── Spatial Boundaries (Wards 1–29)\n"
    "      │    ├── ST_Contains Geo-matching\n"
    "      │    └── Reports, Categories & Staff data\n"
    "      │\n"
    "      └── [ Sparrow SMS Gateway ] (Automated mobile delivery)"
)
add_code_block(arch_diagram)

add_heading_2("Technical Component Breakdown")

add_heading_3("Client Frontend (/frontend)")
add_bullet(" Built with React 19, TypeScript, and Vite for ultra-fast load times and developer velocity.", bold_prefix="Framework & Tooling:")
add_bullet(" Uses idb (IndexedDB) to store reports locally when disconnected from the internet, syncing automatically upon network restoration.", bold_prefix="PWA & Offline Tolerance:")
add_bullet(" Interactive Leaflet map displaying all reported issues with custom status markers and coordinate clustering.", bold_prefix="Leaflet & React-Leaflet:")
add_bullet(" Compresses high-resolution camera photos down to 300–500 KB on the device before transmission to ensure smooth performance on 2G/3G/4G networks.", bold_prefix="Browser Image Compression:")
add_bullet(" Visual status breakdown and distribution charts for ward administrators.", bold_prefix="Recharts Analytics:")

add_heading_3("Server Backend (/backend)")
add_bullet(" Built with Express 5 and TypeScript, structured as a clean REST API.", bold_prefix="API Server:")
add_bullet(" Leverages PostgreSQL spatial functions (ST_Contains, ST_MakePoint, ST_SetSRID) to calculate which ward boundary a GPS point falls into without manual sorting.", bold_prefix="PostGIS Integration:")
add_bullet(" Resizes uploaded photos and converts them to optimized WebP format, deleting raw camera files to minimize storage costs.", bold_prefix="Sharp Image Pipeline:")
add_bullet(" Protects public submission endpoints against automated spam and denial-of-service abuse.", bold_prefix="Rate Limiting:")
add_bullet(" Integrated SMS notification service keeping citizens notified without requiring app installations or active sessions.", bold_prefix="Sparrow SMS Provider:")

# -------------------------------------------------------------
# 6. Pilot Scope & Focus Categories
# -------------------------------------------------------------
add_heading_1("6. Pilot Scope & Focus Categories")

add_paragraph(
    "To avoid the pitfalls of earlier civic platforms that launched too broadly, Nagarik Awaaz defines a narrow, high-confidence pilot scope:"
)

add_bullet(" 1 to 2 agreed pilot wards within Bharatpur Metropolitan City before city-wide expansion.", bold_prefix="Geography:")
add_bullet(" 8 to 12 weeks from launch, with a formal review checkpoint at week 4.", bold_prefix="Duration:")
add_bullet(" Exclusively limited to problems that are visually obvious from a single photograph and do not require expert technical inspection to verify:", bold_prefix="Selected Pilot Categories:")

add_bullet(" Overflowing bins, illegal dumping, unmanaged waste in public areas.", bold_prefix="1. Garbage & waste:")
add_bullet(" Damaged roads, missing manhole covers, unsafe pedestrian paths.", bold_prefix="2. Broken roads & potholes:")
add_bullet(" Leaking main pipes, contaminated water, irregular municipal supply.", bold_prefix="3. Water supply problems:")
add_bullet(" Non-functional street lights, dark public corridors, electrical hazards.", bold_prefix="4. Street light issues:")
add_bullet(" Blocked roadside drains, open sewage overflow during monsoon season.", bold_prefix="5. Drainage & sanitation:")
add_bullet(" Stray dog packs, blocked roads due to fallen trees, minor landslides, or flooding.", bold_prefix="6. Other public hazards:")

add_callout(
    "Categories like complex structural building safety or industrial air pollution are intentionally reserved for later phases. Such problems require multi-day on-site engineering inspections that a citizen photo cannot establish. Including them early would encourage BMC to treat unverifiable reports the same as verifiable ones, undermining trust in the entire platform.",
    title="Deliberate Category Constraint Rationale"
)

# -------------------------------------------------------------
# 7. Pilot Success Metrics
# -------------------------------------------------------------
add_heading_1("7. Pilot Success Metrics")

add_paragraph("The pilot evaluates tangible municipal impact rather than vanity download metrics:")

add_bullet(" Number of legitimate civic reports submitted per week across the pilot wards.", bold_prefix="1. Adoption Rate:")
add_bullet(" Percentage of submitted reports acknowledged and assigned by ward staff within 48 hours.", bold_prefix="2. Responsiveness:")
add_bullet(" Percentage of reports marked closed with an uploaded photographic proof of resolution.", bold_prefix="3. Closure Rate:")
add_bullet(" Percentage of citizens who report more than once, serving as a reliable signal of civic trust.", bold_prefix="4. Repeat Reporters:")

add_callout(
    "\"If assignment and closure rates stay low despite genuine effort, that is a clear signal to fix the internal government workflow before expanding scope, not to add more technological features.\"",
    title="Pilot Decision Rule"
)

# -------------------------------------------------------------
# 8. Summary Table: At a Glance
# -------------------------------------------------------------
add_heading_1("8. Summary Table: At a Glance")

table_sum = doc.add_table(rows=8, cols=2)
table_sum.alignment = WD_TABLE_ALIGNMENT.CENTER
table_sum.autofit = False
set_table_borders(table_sum)

col_widths_sum = [Inches(2.2), Inches(4.3)]
headers_sum = ["Aspect", "Detail"]

hdr_cells2 = table_sum.rows[0].cells
for idx, text in enumerate(headers_sum):
    hdr_cells2[idx].width = col_widths_sum[idx]
    set_cell_background(hdr_cells2[idx], BG_HEADER)
    set_cell_margins(hdr_cells2[idx], top=140, bottom=140, left=140, right=140)
    p = hdr_cells2[idx].paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    r = p.add_run(text)
    r.font.name = "Segoe UI"
    r.font.size = Pt(9.5)
    r.font.bold = True
    r.font.color.rgb = RGBColor(255, 255, 255)

data_sum = [
    ("Project Name", "Nagarik Awaaz (नागरिक आवाज)"),
    ("Municipality", "Bharatpur Metropolitan City (भरतपुर महानगरपालिका), Chitwan, Nepal"),
    ("Core Goal", "Fast, trackable, photo-verified civic issue reporting directly to ward offices"),
    ("Citizen Access", "Web-based Progressive Web App (PWA) - no app store required, no account/password needed"),
    ("Staff Tool", "Ward-specific queue with photo proof resolution, analytics charts, and CSV data export"),
    ("Notification Channel", "Local SMS (Sparrow SMS) for high deliverability across all phone types"),
    ("Data Engine", "PostgreSQL with PostGIS spatial polygon geofencing (29 wards supported)")
]

for row_idx, row_data in enumerate(data_sum, start=1):
    row_cells = table_sum.rows[row_idx].cells
    bg = "FFFFFF" if row_idx % 2 != 0 else BG_LIGHT
    for col_idx, cell_value in enumerate(row_data):
        row_cells[col_idx].width = col_widths_sum[col_idx]
        set_cell_background(row_cells[col_idx], bg)
        set_cell_margins(row_cells[col_idx], top=120, bottom=120, left=140, right=140)
        p = row_cells[col_idx].paragraphs[0]
        p.paragraph_format.line_spacing = 1.15
        p.paragraph_format.space_after = Pt(2)
        r = p.add_run(cell_value)
        r.font.name = "Segoe UI"
        r.font.size = Pt(9.5)
        if col_idx == 0:
            r.font.bold = True
            r.font.color.rgb = PRIMARY_COLOR
        else:
            r.font.color.rgb = TEXT_DARK

sp2 = doc.add_paragraph()
sp2.paragraph_format.space_before = Pt(4)
sp2.paragraph_format.space_after = Pt(8)

# -------------------------------------------------------------
# 9. Business Models & Monetization Strategies
# -------------------------------------------------------------
add_heading_1("9. Business Models & Monetization Strategies")

add_paragraph(
    "In civic technology, the golden rule is never to charge citizens to report civic grievances. Charging citizens destroys adoption and undermines public goodwill. Revenue is generated from municipal administrations, private contractors, international development partners, and commercial enterprise clients."
)

add_heading_2("Primary Revenue Streams")

add_bullet(" Municipalities in Nepal allocate annual budgets for 'Good Governance', 'Smart City Initiatives', and 'IT Digitization'. Charge an annual subscription of NPR 30,000 to NPR 60,000 per ward/year. For Bharatpur's 29 wards, this represents an annual contract of NPR 8.7 Lakh to NPR 17.4 Lakh ($6,500 – $13,000 USD/year) covering ward staff accounts, SLA monitoring, and SMS quotas.", bold_prefix="1. B2G Annual Municipal Licensing (SaaS):")
add_bullet(" When municipalities outsource waste management, road asphalt paving, or streetlight maintenance to private contractors, the contractors are required to use Nagarik Awaaz to log completed work orders with photo proof. Charge contractors a monthly portal fee (NPR 5,000 – NPR 15,000/month) to verify milestone completion.", bold_prefix="2. B2B Private Contractor Oversight Portal:")
add_bullet(" International agencies (UNDP, USAID, World Bank, The Asia Foundation, ADB) actively fund civic accountability and local governance programs in Nepal (e.g., PLGSP). Grants ranging from $20,000 to $100,000 fund platform expansion and ward training during early phases.", bold_prefix="3. International Development & Donor Grants:")
add_bullet(" Anonymized spatial data regarding drainage overflow, road damage, and water outages is valuable to real estate developers, insurance providers, and urban consultancies for infrastructure risk assessments and capital expenditure planning.", bold_prefix="4. Smart City Urban Data Intelligence:")
add_bullet(" Repackage the core software engine (photo capture + geolocation + ticket lifecycle + resolution proof) for private gated colonies, medical college campuses (e.g., CMC, CMS Bharatpur), and large hospital facilities at NPR 10,000 – NPR 30,000/month.", bold_prefix="5. White-Labeling for Private Campuses & Estates:")

output_path = "Nagarik_Awaaz_Project_Report.docx"
doc.save(output_path)
print(f"Document successfully created at {output_path}!")
