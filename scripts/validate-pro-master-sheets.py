import os
import sys
import zipfile
import xml.etree.ElementTree as ET

MASTER = os.path.join(os.getcwd(), "master-sheets")
FILES = {
    "pro-daily-sales-stock-tracker.xlsx": ["Dashboard", "Start Here"],
    "pro-customer-credit-aging-ledger.xlsx": ["AR Dashboard", "Start Here"],
    "pro-multi-loan-emi-planner.xlsx": ["Executive Dashboard", "Start Here"],
    "pro-business-expense-gst-tracker.xlsx": ["Dashboard", "Start Here"],
}
NS = {
    "m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    "c": "http://schemas.openxmlformats.org/drawingml/2006/chart",
}

def validate(name, expected):
    path = os.path.join(MASTER, name)
    if not os.path.isfile(path):
        raise AssertionError(f"Missing workbook: {path}")
    with zipfile.ZipFile(path) as z:
        bad = z.testzip()
        if bad:
            raise AssertionError(f"{name}: corrupt ZIP member {bad}")
        names = set(z.namelist())
        for required in ("xl/workbook.xml", "xl/_rels/workbook.xml.rels", "[Content_Types].xml"):
            if required not in names:
                raise AssertionError(f"{name}: missing {required}")
        root = ET.fromstring(z.read("xl/workbook.xml"))
        sheet_names = [s.attrib["name"] for s in root.findall("m:sheets/m:sheet", NS)]
        for sheet in expected:
            if sheet not in sheet_names:
                raise AssertionError(f"{name}: missing worksheet {sheet}")
        if len(sheet_names) != len(set(sheet_names)):
            raise AssertionError(f"{name}: duplicate worksheet names")
        chart_files = [n for n in names if n.startswith("xl/charts/chart") and n.endswith(".xml")]
        if len(chart_files) < 3:
            raise AssertionError(f"{name}: expected at least 3 native charts, found {len(chart_files)}")
        formula_count = 0
        for sheet_file in [n for n in names if n.startswith("xl/worksheets/sheet") and n.endswith(".xml")]:
            xml = ET.fromstring(z.read(sheet_file))
            formula_count += len(xml.findall(".//m:f", NS))
        if formula_count == 0:
            raise AssertionError(f"{name}: no formulas found")
        print(f"PASS {name}: {len(sheet_names)} sheets, {len(chart_files)} charts, {formula_count} formulas")

def main():
    for name, expected in FILES.items():
        validate(name, expected)
    print("All four Pro master workbooks passed structural validation.")

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"VALIDATION FAILED: {exc}", file=sys.stderr)
        sys.exit(1)
