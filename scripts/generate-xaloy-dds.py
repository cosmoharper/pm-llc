# Regenerate: uv run --with reportlab python scripts/generate-xaloy-dds.py public/forms
"""Generate fillable Xaloy Design Data Sheet PDFs (injection + extrusion) for the PM-LLC site."""
import sys, re
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, white, black

W, H = letter
M = 40                      # margin
BLUE = HexColor("#367CA4"); YELLOW = HexColor("#F9D85C"); GREY = HexColor("#666666")
FS = 8.5                    # label font size
ROW = 17                    # row height

class Sheet:
    def __init__(self, path, title, fname_prefix):
        self.c = canvas.Canvas(path, pagesize=letter)
        self.c.setTitle(f"Xaloy {title.title()}")
        self.c.setAuthor("Plastics Machinery, LLC")
        self.title = title; self.p = fname_prefix; self.n = 0; self.page = 0
        self.new_page()

    def uid(self, label):
        self.n += 1
        return f"{self.p}_{re.sub(r'[^A-Za-z0-9]+', '_', label).strip('_')[:40]}_{self.n}"

    def new_page(self):
        if self.page: self.footer(); self.c.showPage()
        self.page += 1
        c = self.c
        c.setFillColor(YELLOW); c.rect(0, H - 62, W, 62, stroke=0, fill=1)
        c.setFillColor(black); c.rect(0, H - 66, W, 4, stroke=0, fill=1)
        c.setFont("Helvetica-Bold", 17); c.drawString(M, H - 34, self.title)
        c.setFont("Helvetica", 8.5)
        c.drawString(M, H - 50, "Xaloy · 375 Victoria Rd, Austintown, OH 44515 · (330) 726-4000")
        c.setFont("Helvetica-Bold", 9); c.drawRightString(W - M, H - 30, "Plastics Machinery, LLC")
        c.setFont("Helvetica", 8.5)
        c.drawRightString(W - M, H - 42, "(615) 771-0014 · info@pm-llc.net")
        c.drawRightString(W - M, H - 54, "www.pm-llc.net")
        self.y = H - 88

    def footer(self):
        c = self.c; c.setFont("Helvetica", 7.5); c.setFillColor(GREY)
        c.drawString(M, 24, "Return the completed sheet to your Plastics Machinery, LLC sales rep or attach it to the Xaloy quote form at pm-llc.net.")
        c.drawRightString(W - M, 24, f"Page {self.page}"); c.setFillColor(black)

    def need(self, h):
        if self.y - h < 44: self.new_page()

    def section(self, text, keep=40):
        self.need(keep + 26)
        self.y -= 6
        c = self.c; c.setFillColor(BLUE); c.rect(M, self.y - 14, W - 2 * M, 16, stroke=0, fill=1)
        c.setFillColor(white); c.setFont("Helvetica-Bold", 10); c.drawString(M + 6, self.y - 10, text)
        c.setFillColor(black); self.y -= 26

    def note(self, text, size=8, color=GREY):
        self.need(14); c = self.c; c.setFont("Helvetica-Oblique", size); c.setFillColor(color)
        c.drawString(M, self.y - 8, text); c.setFillColor(black); self.y -= 14

    # --- primitives drawn at an explicit x on the current row ---
    def text(self, x, label, width, unit=None, lw=None):
        c = self.c; c.setFont("Helvetica", FS)
        lw = lw if lw is not None else c.stringWidth(label, "Helvetica", FS) + 4
        c.drawString(x, self.y - 10, label)
        fx = x + lw
        c.acroForm.textfield(name=self.uid(label), tooltip=label, x=fx, y=self.y - 13, width=width, height=13,
                             fontSize=8, borderWidth=0, fillColor=HexColor("#F4F8FB"), borderColor=None, forceBorder=False)
        c.setStrokeColor(GREY); c.setLineWidth(0.5); c.line(fx, self.y - 13, fx + width, self.y - 13); c.setStrokeColor(black)
        end = fx + width
        if unit:
            c.setFont("Helvetica", 7.5); c.drawString(end + 3, self.y - 10, unit); end += c.stringWidth(unit, "Helvetica", 7.5) + 6
        return end

    def checks(self, x, label, options, other=False):
        c = self.c; c.setFont("Helvetica", FS); c.drawString(x, self.y - 10, label)
        cx = x + c.stringWidth(label, "Helvetica", FS) + 6
        group = self.uid(label)
        for i, o in enumerate(options):
            c.acroForm.checkbox(name=f"{group}_{i}", tooltip=f"{label} {o}", x=cx, y=self.y - 12, size=9,
                                buttonStyle="cross", borderWidth=0.6, borderColor=black, fillColor=white)
            c.setFont("Helvetica", 7.8); c.drawString(cx + 11, self.y - 10, o)
            cx += 11 + c.stringWidth(o, "Helvetica", 7.8) + 9
        if other:
            c.acroForm.textfield(name=f"{group}_other", tooltip=f"{label} other", x=cx, y=self.y - 13, width=other, height=13,
                                 fontSize=8, borderWidth=0, fillColor=HexColor("#F4F8FB"))
            c.setStrokeColor(GREY); c.line(cx, self.y - 13, cx + other, self.y - 13); c.setStrokeColor(black)
            cx += other
        return cx

    def row(self, h=ROW):
        self.y -= h

    def area(self, label, height):
        self.need(height + 18); c = self.c
        if label:
            c.setFont("Helvetica", FS); c.drawString(M, self.y - 10, label); self.y -= 14
        c.acroForm.textfield(name=self.uid(label or "notes"), tooltip=label or "notes", x=M, y=self.y - height,
                             width=W - 2 * M, height=height, fontSize=9, borderWidth=0.6, borderColor=GREY,
                             fillColor=HexColor("#F4F8FB"), fieldFlags="multiline")
        self.y -= height + 8

    def save(self):
        self.footer(); self.c.save()

COLW = (W - 2 * M) / 2
L, R = M, M + COLW + 10

def processor(s):
    s.section("Processor Information", keep=90)
    for a, b in [("Name", "Address"), ("Title", "City/State/Zip"), ("Company", "Country"), ("Email", "Phone")]:
        s.text(L, a, COLW - 60, lw=50); s.text(R, b, COLW - 90, lw=80); s.row()
    s.text(L, "Date", 120, lw=50); s.row()

def injection(path):
    s = Sheet(path, "INJECTION DESIGN DATA SHEET", "inj")
    processor(s)
    s.section("Machine Specifications", keep=100)
    pairs = [("OEM", "Clamp Tonnage"), ("Model", "Rated Shot Size (PS)"), ("Year", "Max. Screw RPM"),
             ("Injection Unit", "Max. Injection Pressure"), ("Serial Number", "Max. Inj. Stroke Length")]
    for a, b in pairs:
        s.text(L, a, COLW - 80, lw=70); s.text(R, b, COLW - 120, lw=110); s.row()
    s.section("Screw Data", keep=150)
    s.text(L, "Diameter", 70, lw=50)
    s.checks(L + 140, "Screw Design:", ["General Purpose", "Barrier", "Mixing", "Other"], other=90); s.row()
    s.text(L, "L/D", 70, lw=50); s.text(L + 140, "Screw Construction Materials", 230); s.row()
    s.area("Screw dimensions / notes (overall length, flighted length, feed & metering depths — or attach a print):", 70)
    s.section("Resin Information & Process Conditions", keep=200)
    s.text(L, "Resin(s)", COLW - 60, lw=50); s.text(R, "Additives/Color", COLW - 90, lw=80); s.row()
    x = s.checks(L, "Regrind?", ["Yes", "No"]); s.text(x + 6, "Percentage", 50, unit="%")
    s.text(R, "Filler(s) Type", 110, lw=70); s.text(R + 200, "%", 40, lw=12); s.row()
    s.text(L, "Cycle Time", 70, lw=80); s.text(L + 170, "Shot Size (oz, g)", 60)
    s.checks(R + 70, "Melt Decompression:", ["Yes", "No"]); s.row()
    s.text(L, "Recovery Time", 70, lw=80); s.text(L + 170, "Screw RPM", 60, lw=82); s.text(R + 70, "If yes, distance", 80); s.row()
    s.text(L, "Cooling Time", 70, lw=80); s.text(L + 170, "Back Pressure", 60, lw=82); s.text(R + 70, "Injection Pressure", 72); s.row()
    s.row(6); s.c.setFont("Helvetica-Bold", FS); s.c.drawString(L, s.y - 10, "Barrel Temperatures:"); s.row()
    for kind in ["Set Point:", "Actual:"]:
        s.c.setFont("Helvetica", FS); s.c.drawString(L, s.y - 10, kind)
        x = L + 50
        for z in ["Rear", "Middle 1", "Middle 2", "Middle 3", "Front"]:
            x = s.text(x, z, 45) + 12
        s.row()
    s.text(L, "Melt Temperature", 70); s.row()
    s.section("Project Goals and Objectives", keep=120)
    s.area("Please describe what you hope to achieve with our products:", 90)
    xaloy_ack(s, ["RPM", "Output (g/s)", "Other:"], "Injection")
    s.save()

def extrusion(path):
    s = Sheet(path, "EXTRUSION DESIGN DATA SHEET", "ext")
    processor(s)
    s.section("Machine Specifications", keep=100)
    s.text(L, "OEM", COLW - 80, lw=70); s.text(R, "Extrusion Process", COLW - 100, lw=90); s.row()
    s.text(L, "Model", COLW - 80, lw=70); s.row()
    s.text(L, "Year", 80, lw=70); s.text(L + 160, "Motor RPM", 60, lw=60); s.checks(R + 70, "Melt Pump:", ["Yes", "No"]); s.row()
    s.text(L, "Drive Motor HP", 80, lw=70); s.text(L + 160, "Gearbox Reduction Ratio", 40); s.text(R + 70, "If yes, suction pressure", 60); s.row()
    s.text(L, "Max. Amps", 80, lw=70); s.text(L + 160, "Max. Screw RPM", 60, lw=72); s.checks(R + 70, "Screen Changer:", ["Yes", "No"]); s.row()
    s.text(L + 160, "Pulley Reduction Ratio", 48); s.row()
    s.section("Screw Data", keep=150)
    s.text(L, "Diameter", 60, lw=45); s.checks(L + 120, "Screw Cooling:", ["No Cooling", "Feed Length", "Full Length"]); s.row()
    s.text(L, "L/D", 60, lw=45); s.checks(L + 120, "Screw Design:", ["Single Flighted", "Barrier", "Other"], other=110); s.row()
    s.area("Screw dimensions / notes (overall length, flighted length, feed & metering depths — or attach a print):", 60)
    s.checks(L, "Position of the screw tip in the barrel:", ["Screw in barrel", "Screw out of barrel"]); s.text(L + 330, "Distance", 60, unit="in"); s.row()
    s.section("Barrel Data", keep=100)
    s.checks(L, "Barrel Cooling:", ["Water", "Air"]); s.checks(L + 160, "Water Cooled Feed Section:", ["Yes", "No"])
    s.checks(R + 60, "Barrel inserts through feed block:", ["Yes", "No"]); s.row()
    s.checks(L, "Vented:", ["Yes", "No"]); s.checks(L + 160, "Vent Orientation (Looking Downstream):", ["Right Side", "Left Side", "Top"]); s.row()
    s.checks(L, "Grooved Feed Area:", ["Yes", "No"]); s.row()
    s.checks(L + 20, "If yes:", ["Spiral", "Straight", "Semi-Rectangular"]); s.row()
    x = s.text(L + 20, "# of Grooves", 40) + 12; x = s.text(x, "Length", 50) + 12; x = s.text(x, "Width", 50) + 12; s.text(x, "Depth", 50); s.row()
    for which in ["Primary Resin", "Secondary Resin"]:
        s.section(f"Resin Specifications — {which}", keep=150)
        s.text(L, "Resin Manufacturer", COLW - 110); s.text(R, "Resin Number", COLW - 80); s.row()
        x = s.checks(L, "Regrind:", ["Yes", "No"]); s.text(x + 6, "Percentage", 40, unit="%")
        s.text(R, "Bulk Density", 60); s.text(R + 140, "MFI", 50); s.row()
        s.checks(L, "Is the resin being dried:", ["Yes", "No"]); s.text(R, "Temperature", 60, unit="°F"); s.text(R + 150, "Hours", 40); s.row()
        s.c.setFont("Helvetica-Bold", FS); s.c.drawString(L, s.y - 10, "Additives:"); s.row()
        for a in ["Color", "Filler", "Other"]:
            s.text(L + 10, f"{a}:", 30, lw=40); s.text(L + 100, "Type:", 160, lw=30); s.text(R + 60, "Percentage:", 50, unit="%"); s.row()
    for kind in ["Current Operating Parameters", "Desired Operating Parameters"]:
        s.section(kind, keep=110)
        s.c.setFont("Helvetica-Bold", FS); s.c.drawString(L, s.y - 10, "Primary Resin"); s.c.drawString(R, s.y - 10, "Secondary Resin"); s.row()
        for lab, unit in [("Output", "lb/hr"), ("Melt Temperature", "°F"), ("Head Pressure", "psi (at screw tip)"), ("Screw RPM", None), ("Motor Amps", None)]:
            s.text(L, lab, 90, unit=unit, lw=90); s.text(R, lab, 90, unit=unit, lw=90); s.row()
    s.section("Project Goals and Objectives", keep=120)
    s.area("Please describe what you hope to achieve with our products:", 90)
    xaloy_ack(s, ["Motor Power (HP)", "Head Pressure (psi)", "RPM", "Output (lb/hr)", "Other:"], "Extrusion")
    s.save()

def xaloy_ack(s, rows, kind):
    s.need(330)
    s.section("Xaloy Technical Acknowledgment")
    s.note("(This section will be filled out by an Xaloy team member)")
    s.area("Xaloy Solution/Commentary:", 80)
    c = s.c; c.setFont("Helvetica-Bold", FS)
    cols = [L, L + 150, L + 260, L + 370]
    for x, t in zip(cols, ["Process Conditions", "Existing", "New/Proposed", "Comments"]): c.drawString(x, s.y - 10, t)
    s.row()
    for r in rows:
        c.setFont("Helvetica", FS); c.drawString(L, s.y - 10, r)
        for x, w in [(cols[1], 95), (cols[2], 95), (cols[3], W - M - cols[3])]:
            c.acroForm.textfield(name=s.uid(f"ack {r} {x}"), x=x, y=s.y - 13, width=w, height=13, fontSize=8, borderWidth=0, fillColor=HexColor("#F4F8FB"))
            c.setStrokeColor(GREY); c.line(x, s.y - 13, x + w, s.y - 13); c.setStrokeColor(black)
        s.row()
    s.row(6)
    s.note("*Please sign below to acknowledge our recommendation and estimated conditions, based on the information received.", 8, black)
    for who in ["Xaloy Application Engineer", "Customer Representative"]:
        s.row(10); s.text(L, "Name & Signature", 250); s.text(R + 90, "Date", 100); s.row(ROW)
        c.setFont("Helvetica", 7.5); c.setFillColor(GREY); c.drawString(L + 82, s.y - 2, f"({who})"); c.setFillColor(black); s.row(12)
    s.row(10); c.setFont("Helvetica-BoldOblique", 10)
    c.drawCentredString(W / 2, s.y, f"Thank You for Completing Our {kind} Design Data Sheet")

out = sys.argv[1]
injection(f"{out}/xaloy-injection-design-data-sheet.pdf")
extrusion(f"{out}/xaloy-extrusion-design-data-sheet.pdf")
print("ok")
