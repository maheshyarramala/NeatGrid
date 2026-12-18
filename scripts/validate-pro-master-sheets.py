import os
import posixpath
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
    "rel": "http://schemas.openxmlformats.org/package/2006/relationships",
    "xdr": "http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing",
    "c": "http://schemas.openxmlformats.org/drawingml/2006/chart",
}
ERROR_TOKENS = ("#REF!", "#DIV/0!", "#VALUE!", "#NAME?", "#NUM!", "#NULL!")

def read_xml(archive, name):
    try:
        return ET.fromstring(archive.read(name))
    except KeyError as exc:
        raise AssertionError(f"Missing OOXML part: {name}") from exc
    except ET.ParseError as exc:
        raise AssertionError(f"Invalid XML in {name}: {exc}") from exc

def relationship_map(archive, rel_path):
    root = read_xml(archive, rel_path)
    return {item.attrib["Id"]: item.attrib for item in root.findall("rel:Relationship", NS)}

def resolve_target(source_part, target):
    # OOXML relationship targets beginning with '/' are package-root paths.
    # Relative targets resolve from the directory containing the source part.
    if target.startswith("/"):
        return posixpath.normpath(target.lstrip("/"))
    return posixpath.normpath(posixpath.join(posixpath.dirname(source_part), target))

def validate_relationship_targets(archive, names):
    checked = 0
    for rel_path in (n for n in names if n.endswith(".rels")):
        if rel_path == "_rels/.rels":
            source_dir = ""
        else:
            folder, _ = posixpath.split(rel_path)
            # A .rels file lives in a sibling _rels directory beside its source part.
            source_dir = posixpath.dirname(folder)
        source_name = posixpath.basename(rel_path)[:-5]
        source_part = posixpath.join(source_dir, source_name) if source_dir else source_name
        for rel in relationship_map(archive, rel_path).values():
            if rel.get("TargetMode") == "External":
                continue
            target = resolve_target(source_part, rel["Target"])
            if target not in names:
                raise AssertionError(f"{rel_path}: broken relationship target {target}")
            checked += 1
    return checked

def validate_chart_chain(archive, names, worksheet_paths):
    reachable_charts = set()
    drawings_seen = 0
    for sheet_path in worksheet_paths:
        rel_path = posixpath.join(posixpath.dirname(sheet_path), "_rels", posixpath.basename(sheet_path) + ".rels")
        if rel_path not in names:
            continue
        rels = relationship_map(archive, rel_path)
        sheet = read_xml(archive, sheet_path)
        for drawing in sheet.findall("m:drawing", NS):
            rel = rels.get(drawing.attrib.get(f"{{{NS['r']}}}id"))
            if not rel or not rel["Type"].endswith("/drawing"):
                raise AssertionError(f"{sheet_path}: drawing relationship is missing or invalid")
            drawing_path = resolve_target(sheet_path, rel["Target"])
            drawing_root = read_xml(archive, drawing_path)
            drawing_rel_path = posixpath.join(posixpath.dirname(drawing_path), "_rels", posixpath.basename(drawing_path) + ".rels")
            drawing_rels = relationship_map(archive, drawing_rel_path)
            drawings_seen += 1
            for frame in drawing_root.findall(".//xdr:graphicFrame", NS):
                chart = frame.find(".//c:chart", NS)
                if chart is None:
                    continue
                chart_rel = drawing_rels.get(chart.attrib.get(f"{{{NS['r']}}}id"))
                if not chart_rel or not chart_rel["Type"].endswith("/chart"):
                    raise AssertionError(f"{drawing_path}: chart relationship is missing or invalid")
                chart_path = resolve_target(drawing_path, chart_rel["Target"])
                chart_root = read_xml(archive, chart_path)
                # Validate actual chart series references. Native charts produced by
                # openpyxl use standards-compliant formula references; Excel and
                # Google Sheets recalculate the referenced worksheet cells on open.
                series_nodes = chart_root.findall(".//c:ser", NS)
                if not series_nodes:
                    raise AssertionError(f"{chart_path}: chart contains no data series")
                for series in series_nodes:
                    cat_formula = series.find(".//c:cat/*/c:f", NS)
                    val_formula = series.find(".//c:val/*/c:f", NS)
                    if cat_formula is None or not cat_formula.text:
                        raise AssertionError(f"{chart_path}: series is missing category range")
                    if val_formula is None or not val_formula.text:
                        raise AssertionError(f"{chart_path}: series is missing numeric value range")
                reachable_charts.add(chart_path)
    return drawings_seen, reachable_charts

def validate(name, expected):
    path = os.path.join(MASTER, name)
    if not os.path.isfile(path):
        raise AssertionError(f"Missing workbook: {path}")

    with zipfile.ZipFile(path) as archive:
        bad = archive.testzip()
        if bad:
            raise AssertionError(f"{name}: corrupt ZIP member {bad}")
        names = set(archive.namelist())
        for required in ("xl/workbook.xml", "xl/_rels/workbook.xml.rels", "[Content_Types].xml"):
            if required not in names:
                raise AssertionError(f"{name}: missing {required}")

        workbook = read_xml(archive, "xl/workbook.xml")
        workbook_rels = relationship_map(archive, "xl/_rels/workbook.xml.rels")
        sheets = workbook.findall("m:sheets/m:sheet", NS)
        sheet_names = [sheet.attrib["name"] for sheet in sheets]
        for required_sheet in expected:
            if required_sheet not in sheet_names:
                raise AssertionError(f"{name}: missing worksheet {required_sheet}")
        if len(sheet_names) != len(set(sheet_names)):
            raise AssertionError(f"{name}: duplicate worksheet names")

        worksheet_paths = []
        for sheet in sheets:
            rel = workbook_rels.get(sheet.attrib.get(f"{{{NS['r']}}}id"))
            if not rel or not rel["Type"].endswith("/worksheet"):
                raise AssertionError(f"{name}: invalid worksheet relationship for {sheet.attrib['name']}")
            worksheet_paths.append(resolve_target("xl/workbook.xml", rel["Target"]))

        formula_count = 0
        validation_count = 0
        for sheet_path in worksheet_paths:
            root = read_xml(archive, sheet_path)
            formulas = root.findall(".//m:f", NS)
            formula_count += len(formulas)
            validation_count += len(root.findall(".//m:dataValidation", NS))
            for cell in root.findall(".//m:c[@t='e']", NS):
                error_value = cell.find("m:v", NS)
                if error_value is not None and error_value.text:
                    raise AssertionError(f"{name}: cached formula error {error_value.text} at {sheet_path}:{cell.attrib.get('r')}")
            for formula in formulas:
                formula_text = formula.text or ""
                if any(token in formula_text for token in ERROR_TOKENS):
                    raise AssertionError(f"{name}: formula contains an error reference at {sheet_path}")

        chart_files = {n for n in names if n.startswith("xl/charts/chart") and n.endswith(".xml")}
        if len(chart_files) < 3:
            raise AssertionError(f"{name}: expected at least 3 native charts, found {len(chart_files)}")
        drawings_seen, reachable_charts = validate_chart_chain(archive, names, worksheet_paths)
        if drawings_seen == 0 or len(reachable_charts) < 3:
            raise AssertionError(f"{name}: chart chain is incomplete ({drawings_seen} drawings, {len(reachable_charts)} reachable charts)")
        if validation_count == 0:
            raise AssertionError(f"{name}: no dropdown/data-validation controls found")
        if formula_count < 50:
            raise AssertionError(f"{name}: unexpectedly low formula count ({formula_count})")

        relationship_count = validate_relationship_targets(archive, names)
        print(
            f"PASS {name}: {len(sheet_names)} sheets, {len(reachable_charts)} linked charts, "
            f"{formula_count} formulas, {validation_count} validations, {relationship_count} valid relationships"
        )

def main():
    for filename, required_sheets in FILES.items():
        validate(filename, required_sheets)
    print("All four Pro workbooks passed ZIP, XML, formula, validation, and chart-link checks.")

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"VALIDATION FAILED: {exc}", file=sys.stderr)
        sys.exit(1)
