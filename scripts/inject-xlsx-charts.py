import os
import posixpath
import xml.etree.ElementTree as ET
import zipfile
import shutil
from html import escape

MASTER_DIR = os.path.join(os.getcwd(), "master-sheets")

NS_REL = "http://schemas.openxmlformats.org/package/2006/relationships"
NS_CT = "http://schemas.openxmlformats.org/content-types"
CHART_REL_TYPE = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart"
DRAWING_REL_TYPE = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing"

NS_MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
NS_CHART = "http://schemas.openxmlformats.org/drawingml/2006/chart"
NS_DOC_REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"


def column_number(label: str) -> int:
    value = 0
    for char in label.upper():
        value = value * 26 + ord(char) - 64
    return value


def load_sheet_values(tmp_dir: str) -> dict[str, dict[str, str]]:
    """Read displayed/cached cell values so charts contain data caches for Sheets import."""
    wb_path = os.path.join(tmp_dir, "xl", "workbook.xml")
    rels_path = os.path.join(tmp_dir, "xl", "_rels", "workbook.xml.rels")
    wb_root = ET.parse(wb_path).getroot()
    rel_root = ET.parse(rels_path).getroot()
    rels = {item.attrib["Id"]: item.attrib["Target"] for item in rel_root}
    shared_strings = []
    shared_path = os.path.join(tmp_dir, "xl", "sharedStrings.xml")
    if os.path.exists(shared_path):
        shared_root = ET.parse(shared_path).getroot()
        shared_strings = [
            "".join(node.text or "" for node in item.iter(f"{{{NS_MAIN}}}t"))
            for item in shared_root
        ]

    values: dict[str, dict[str, str]] = {}
    ns = {"m": NS_MAIN}
    for sheet in wb_root.findall("m:sheets/m:sheet", ns):
        name = sheet.attrib["name"]
        rid = sheet.attrib.get(f"{{{NS_DOC_REL}}}id")
        target = rels.get(rid)
        if not target:
            continue
        part = posixpath.normpath(posixpath.join("xl", target))
        root = ET.parse(os.path.join(tmp_dir, *part.split("/"))).getroot()
        cells: dict[str, str] = {}
        for cell in root.findall(".//m:c", ns):
            address = cell.attrib.get("r")
            if not address:
                continue
            value_node = cell.find("m:v", ns)
            value = value_node.text if value_node is not None and value_node.text is not None else ""
            cell_type = cell.attrib.get("t")
            if cell_type == "s" and value:
                try:
                    value = shared_strings[int(value)]
                except (ValueError, IndexError):
                    value = ""
            elif cell_type == "inlineStr":
                value = "".join(node.text or "" for node in cell.iter(f"{{{NS_MAIN}}}t"))
            if value != "":
                cells[address] = value
        values[name] = cells
    return values


def add_chart_data_caches(chart_xml: str, sheet_values: dict[str, dict[str, str]]) -> str:
    """Embed cached category/value points; Google Sheets often drops uncached OOXML charts."""
    import re

    ET.register_namespace("c", NS_CHART)
    ET.register_namespace("a", "http://schemas.openxmlformats.org/drawingml/2006/main")
    ET.register_namespace("r", NS_DOC_REL)
    root = ET.fromstring(chart_xml)
    ns = {"c": NS_CHART}
    range_pattern = re.compile(r"^'((?:[^']|'')+)'!\$?([A-Z]{1,3})\$?(\d+):\$?([A-Z]{1,3})\$?(\d+)$|^([^!]+)!\$?([A-Z]{1,3})\$?(\d+):\$?([A-Z]{1,3})\$?(\d+)$")

    for ref_node in root.findall(".//c:strRef", ns) + root.findall(".//c:numRef", ns):
        formula_node = ref_node.find("c:f", ns)
        if formula_node is None or not formula_node.text:
            continue
        match = range_pattern.match(formula_node.text.strip())
        if not match:
            continue
        if match.group(1):
            sheet_name = match.group(1).replace("''", "'")
            start_col, start_row, end_col, end_row = match.group(2), int(match.group(3)), match.group(4), int(match.group(5))
        else:
            sheet_name = match.group(6).strip("'")
            start_col, start_row, end_col, end_row = match.group(7), int(match.group(8)), match.group(9), int(match.group(10))
        if start_col != end_col:
            continue
        cells = sheet_values.get(sheet_name, {})
        points = []
        for row in range(start_row, end_row + 1):
            address = f"{start_col}{row}"
            value = cells.get(address, "")
            if value != "":
                points.append((row - start_row, value))
        cache_tag = "strCache" if ref_node.tag.endswith("strRef") else "numCache"
        if ref_node.find(f"c:{cache_tag}", ns) is not None:
            continue
        cache = ET.SubElement(ref_node, f"{{{NS_CHART}}}{cache_tag}")
        if cache_tag == "numCache":
            ET.SubElement(cache, f"{{{NS_CHART}}}formatCode").text = "General"
        ET.SubElement(cache, f"{{{NS_CHART}}}ptCount", {"val": str(end_row - start_row + 1)})
        for index, value in points:
            point = ET.SubElement(cache, f"{{{NS_CHART}}}pt", {"idx": str(index)})
            ET.SubElement(point, f"{{{NS_CHART}}}v").text = str(value)

    return ET.tostring(root, encoding="unicode")




def chart_sp_pr_white_card() -> str:
    # Clean transparent/white chart surface inside the Excel card frame
    return '<c:spPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:ln w="0"><a:noFill/></a:ln></c:spPr>'


def make_doughnut_chart_xml(
    title: str, cat_ref: str, val_ref: str, series_name: str, slice_colors: list[str]
) -> str:
    dpts = "".join(
        f'<c:dPt><c:idx val="{i}"/><c:spPr><a:solidFill><a:srgbClr val="{clr}"/></a:solidFill></c:spPr></c:dPt>'
        for i, clr in enumerate(slice_colors)
    )
    # Note: strictly follow ECMA-376 CT_DoughnutChart sequence for 100% Google Sheets + Excel support:
    # varyColors -> ser (idx, order, tx, dPt, cat, val) -> chart-level dLbls -> firstSliceAng -> holeSize
    return f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <c:roundedCorners val="1"/>
  <c:chart>
    <c:title>
      <c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr b="1" sz="1050"><a:solidFill><a:srgbClr val="334155"/></a:solidFill></a:rPr><a:t>{escape(title)}</a:t></a:r></a:p></c:rich></c:tx>
      <c:overlay val="0"/>
    </c:title>
    <c:plotArea>
      <c:layout/>
      <c:doughnutChart>
        <c:varyColors val="1"/>
        <c:ser>
          <c:idx val="0"/>
          <c:order val="0"/>
          <c:tx><c:v>{escape(series_name)}</c:v></c:tx>
          {dpts}
          <c:cat><c:strRef><c:f>{escape(cat_ref)}</c:f></c:strRef></c:cat>
          <c:val><c:numRef><c:f>{escape(val_ref)}</c:f></c:numRef></c:val>
        </c:ser>
        <c:dLbls>
          <c:showLegendKey val="0"/>
          <c:showVal val="0"/>
          <c:showCatName val="0"/>
          <c:showSerName val="0"/>
          <c:showPercent val="1"/>
        </c:dLbls>
        <c:firstSliceAng val="0"/>
        <c:holeSize val="56"/>
      </c:doughnutChart>
    </c:plotArea>
    <c:legend><c:legendPos val="r"/><c:overlay val="0"/></c:legend>
    <c:plotVisOnly val="1"/>
  </c:chart>
  {chart_sp_pr_white_card()}
</c:chartSpace>"""


def make_bar_chart_xml(
    title: str,
    bar_dir: str,  # "col" or "bar"
    series: list[tuple[str, str, str, str]],  # (name, color, cat_ref, val_ref)
) -> str:
    ser_xml = ""
    for idx, (name, color, cat_ref, val_ref) in enumerate(series):
        ser_xml += f"""
        <c:ser>
          <c:idx val="{idx}"/>
          <c:order val="{idx}"/>
          <c:tx><c:v>{escape(name)}</c:v></c:tx>
          <c:spPr><a:solidFill><a:srgbClr val="{color}"/></a:solidFill></c:spPr>
          <c:cat><c:strRef><c:f>{escape(cat_ref)}</c:f></c:strRef></c:cat>
          <c:val><c:numRef><c:f>{escape(val_ref)}</c:f></c:numRef></c:val>
        </c:ser>"""
    cat_pos = "b" if bar_dir == "col" else "l"
    val_pos = "l" if bar_dir == "col" else "b"
    return f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <c:roundedCorners val="1"/>
  <c:chart>
    <c:title>
      <c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr b="1" sz="1050"><a:solidFill><a:srgbClr val="334155"/></a:solidFill></a:rPr><a:t>{escape(title)}</a:t></a:r></a:p></c:rich></c:tx>
      <c:overlay val="0"/>
    </c:title>
    <c:plotArea>
      <c:layout/>
      <c:barChart>
        <c:barDir val="{bar_dir}"/>
        <c:grouping val="clustered"/>
        {ser_xml}
        <c:gapWidth val="85"/>
        <c:axId val="101"/>
        <c:axId val="102"/>
      </c:barChart>
      <c:catAx>
        <c:axId val="101"/>
        <c:scaling><c:orientation val="minMax"/></c:scaling>
        <c:delete val="0"/>
        <c:axPos val="{cat_pos}"/>
        <c:tickLblPos val="nextTo"/>
        <c:crossAx val="102"/>
      </c:catAx>
      <c:valAx>
        <c:axId val="102"/>
        <c:scaling><c:orientation val="minMax"/></c:scaling>
        <c:delete val="0"/>
        <c:axPos val="{val_pos}"/>
        <c:majorGridlines><c:spPr><a:ln w="6350"><a:solidFill><a:srgbClr val="E2E8F0"/></a:solidFill></a:ln></c:spPr></c:majorGridlines>
        <c:tickLblPos val="nextTo"/>
        <c:crossAx val="101"/>
      </c:valAx>
    </c:plotArea>
    <c:legend><c:legendPos val="b"/><c:overlay val="0"/></c:legend>
    <c:plotVisOnly val="1"/>
  </c:chart>
  {chart_sp_pr_white_card()}
</c:chartSpace>"""


def make_line_chart_xml(
    title: str,
    series: list[tuple[str, str, str, str]],  # (name, color, cat_ref, val_ref)
) -> str:
    ser_xml = ""
    for idx, (name, color, cat_ref, val_ref) in enumerate(series):
        ser_xml += f"""
        <c:ser>
          <c:idx val="{idx}"/>
          <c:order val="{idx}"/>
          <c:tx><c:v>{escape(name)}</c:v></c:tx>
          <c:spPr><a:ln w="28575"><a:solidFill><a:srgbClr val="{color}"/></a:solidFill></a:ln></c:spPr>
          <c:marker><c:symbol val="circle"/><c:size val="6"/><c:spPr><a:solidFill><a:srgbClr val="{color}"/></a:solidFill></c:spPr></c:marker>
          <c:cat><c:strRef><c:f>{escape(cat_ref)}</c:f></c:strRef></c:cat>
          <c:val><c:numRef><c:f>{escape(val_ref)}</c:f></c:numRef></c:val>
          <c:smooth val="1"/>
        </c:ser>"""
    return f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <c:roundedCorners val="1"/>
  <c:chart>
    <c:title>
      <c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr b="1" sz="1050"><a:solidFill><a:srgbClr val="334155"/></a:solidFill></a:rPr><a:t>{escape(title)}</a:t></a:r></a:p></c:rich></c:tx>
      <c:overlay val="0"/>
    </c:title>
    <c:plotArea>
      <c:layout/>
      <c:lineChart>
        <c:grouping val="standard"/>
        {ser_xml}
        <c:axId val="201"/>
        <c:axId val="202"/>
      </c:lineChart>
      <c:catAx>
        <c:axId val="201"/>
        <c:scaling><c:orientation val="minMax"/></c:scaling>
        <c:delete val="0"/>
        <c:axPos val="b"/>
        <c:tickLblPos val="nextTo"/>
        <c:crossAx val="202"/>
      </c:catAx>
      <c:valAx>
        <c:axId val="202"/>
        <c:scaling><c:orientation val="minMax"/></c:scaling>
        <c:delete val="0"/>
        <c:axPos val="l"/>
        <c:majorGridlines><c:spPr><a:ln w="6350"><a:solidFill><a:srgbClr val="E2E8F0"/></a:solidFill></a:ln></c:spPr></c:majorGridlines>
        <c:tickLblPos val="nextTo"/>
        <c:crossAx val="201"/>
      </c:valAx>
    </c:plotArea>
    <c:legend><c:legendPos val="b"/><c:overlay val="0"/></c:legend>
    <c:plotVisOnly val="1"/>
  </c:chart>
  {chart_sp_pr_white_card()}
</c:chartSpace>"""


def make_drawing_xml(anchors: list[tuple[int, int, int, int, str, int]]) -> str:
    blocks = ""
    for i, (fc, fr, tc, tr, title, rid_idx) in enumerate(anchors):
        # Small positive padding inside top-left of card container so border stays clean
        blocks += f"""
  <xdr:twoCellAnchor>
    <xdr:from><xdr:col>{fc}</xdr:col><xdr:colOff>40000</xdr:colOff><xdr:row>{fr}</xdr:row><xdr:rowOff>30000</xdr:rowOff></xdr:from>
    <xdr:to><xdr:col>{tc}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>{tr}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to>
    <xdr:graphicFrame macro="">
      <xdr:nvGraphicFramePr>
        <xdr:cNvPr id="{100 + i + 1}" name="{escape(title)}"/>
        <xdr:cNvGraphicFramePr/>
      </xdr:nvGraphicFramePr>
      <xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm>
      <xdr:graphic>
        <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart">
          <c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:id="rId{rid_idx}"/>
        </a:graphicData>
      </xdr:graphic>
    </xdr:graphicFrame>
    <xdr:clientData/>
  </xdr:twoCellAnchor>"""
    return f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">{blocks}
</xdr:wsDr>"""


def inject_charts(xlsx_path: str, charts: list[tuple[tuple[int, int, int, int], str, str]]) -> None:
    tmp_dir = xlsx_path + "_tmp"
    if os.path.exists(tmp_dir):
        shutil.rmtree(tmp_dir)

    with zipfile.ZipFile(xlsx_path, "r") as z:
        z.extractall(tmp_dir)

    drawings_dir = os.path.join(tmp_dir, "xl", "drawings")
    drawings_rels_dir = os.path.join(drawings_dir, "_rels")
    charts_dir = os.path.join(tmp_dir, "xl", "charts")
    sheet_rels_dir = os.path.join(tmp_dir, "xl", "worksheets", "_rels")
    for d in [drawings_dir, drawings_rels_dir, charts_dir, sheet_rels_dir]:
        os.makedirs(d, exist_ok=True)

    # Build explicit chart caches from the workbook's current cell values.
    # This is important for Google Sheets, which may not calculate uncached OOXML chart ranges on import.
    sheet_values = load_sheet_values(tmp_dir)
    anchors = []
    rel_entries = []
    for idx, (coords, title, chart_xml) in enumerate(charts, start=1):
        chart_filename = f"chart{idx}.xml"
        chart_xml = add_chart_data_caches(chart_xml, sheet_values)
        with open(os.path.join(charts_dir, chart_filename), "w", encoding="utf-8") as f:
            f.write(chart_xml)
        anchors.append((*coords, title, idx))
        rel_entries.append(
            f'<Relationship Id="rId{idx}" Type="{CHART_REL_TYPE}" Target="../charts/{chart_filename}"/>'
        )

    with open(os.path.join(drawings_dir, "drawing1.xml"), "w", encoding="utf-8") as f:
        f.write(make_drawing_xml(anchors))

    with open(os.path.join(drawings_rels_dir, "drawing1.xml.rels"), "w", encoding="utf-8") as f:
        f.write(
            f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            f'<Relationships xmlns="{NS_REL}">'
            + "".join(rel_entries)
            + "</Relationships>"
        )

    # Resolve the actual dashboard worksheet by its workbook sheet name.
    # "Start Here" is inserted before the dashboard during polishing, so the
    # dashboard is not guaranteed to be sheet1.xml.
    import posixpath
    wb_xml_path = os.path.join(tmp_dir, "xl", "workbook.xml")
    wb_rels_path = os.path.join(tmp_dir, "xl", "_rels", "workbook.xml.rels")
    ET.register_namespace("", NS_REL)
    ET.register_namespace("r", "http://schemas.openxmlformats.org/officeDocument/2006/relationships")
    wb_tree = ET.parse(wb_xml_path)
    wb_root = wb_tree.getroot()
    rel_tree = ET.parse(wb_rels_path)
    rel_root = rel_tree.getroot()
    rel_map = {el.attrib.get("Id"): el.attrib.get("Target") for el in rel_root}
    main_ns = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
    sheets = wb_root.find("m:sheets", main_ns)
    dashboard_sheet = next(
        (el for el in list(sheets or []) if "dashboard" in el.attrib.get("name", "").lower()),
        None,
    )
    if dashboard_sheet is None:
        raise ValueError(f"No dashboard worksheet found in {os.path.basename(xlsx_path)}")
    sheet_rid = dashboard_sheet.attrib.get("{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id")
    sheet_target = rel_map.get(sheet_rid)
    if not sheet_target:
        raise ValueError(f"Missing worksheet relationship for dashboard in {os.path.basename(xlsx_path)}")
    sheet_part = posixpath.normpath(posixpath.join("xl", sheet_target))
    sheet_path = os.path.join(tmp_dir, *sheet_part.split("/"))
    sheet_filename = os.path.basename(sheet_part)
    sheet_rels_path = os.path.join(sheet_rels_dir, f"{sheet_filename}.rels")

    if os.path.exists(sheet_rels_path):
        tree = ET.parse(sheet_rels_path)
        root = tree.getroot()
        existing_ids = {el.attrib.get("Id", "") for el in root}
        next_num = 1
        while f"rId{next_num}" in existing_ids:
            next_num += 1
        drawing_rid = f"rId{next_num}"
        ET.SubElement(root, f"{{{NS_REL}}}Relationship", {
            "Id": drawing_rid,
            "Type": DRAWING_REL_TYPE,
            "Target": "../drawings/drawing1.xml",
        })
        tree.write(sheet_rels_path, encoding="utf-8", xml_declaration=True)
    else:
        drawing_rid = "rId1"
        with open(sheet_rels_path, "w", encoding="utf-8") as f:
            f.write(
                f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
                f'<Relationships xmlns="{NS_REL}">'
                f'<Relationship Id="{drawing_rid}" Type="{DRAWING_REL_TYPE}" Target="../drawings/drawing1.xml"/>'
                f"</Relationships>"
            )

    with open(sheet_path, "r", encoding="utf-8") as f:
        sheet_xml = f.read()
    drawing_tag = f'<drawing r:id="{drawing_rid}"/>'
    if "<drawing " not in sheet_xml:
        # CT_Worksheet requires <drawing> before <legacyDrawing>, <picture>,
        # <oleObjects>, <tableParts> and especially <extLst>. Appending the
        # relationship after </sheetData> or </worksheet> can leave the XLSX
        # readable in Excel's repair path but cause Google Sheets to silently
        # discard every chart on import.
        insertion_points = [
            "<legacyDrawing", "<legacyDrawingHF", "<picture",
            "<oleObjects", "<controls", "<webPublishItems",
            "<tableParts", "<extLst", "</worksheet>",
        ]
        insert_at = next(
            (sheet_xml.find(tag) for tag in insertion_points if sheet_xml.find(tag) >= 0),
            -1,
        )
        if insert_at < 0:
            raise ValueError(f"Could not find a valid worksheet drawing insertion point in {sheet_filename}")
        sheet_xml = sheet_xml[:insert_at] + drawing_tag + sheet_xml[insert_at:]
        with open(sheet_path, "w", encoding="utf-8") as f:
            f.write(sheet_xml)

    ct_path = os.path.join(tmp_dir, "[Content_Types].xml")
    ET.register_namespace("", NS_CT)
    ct_tree = ET.parse(ct_path)
    ct_root = ct_tree.getroot()
    existing_parts = {el.attrib.get("PartName", "") for el in ct_root}

    if "/xl/drawings/drawing1.xml" not in existing_parts:
        ET.SubElement(ct_root, f"{{{NS_CT}}}Override", {
            "PartName": "/xl/drawings/drawing1.xml",
            "ContentType": "application/vnd.openxmlformats-officedocument.drawing+xml",
        })
    for idx in range(1, len(charts) + 1):
        p = f"/xl/charts/chart{idx}.xml"
        if p not in existing_parts:
            ET.SubElement(ct_root, f"{{{NS_CT}}}Override", {
                "PartName": p,
                "ContentType": "application/vnd.openxmlformats-officedocument.drawingml.chart+xml",
            })
    ct_tree.write(ct_path, encoding="utf-8", xml_declaration=True)

    wb_path = os.path.join(tmp_dir, "xl", "workbook.xml")
    with open(wb_path, "r", encoding="utf-8") as f:
        wb_xml = f.read()
    if 'fullCalcOnLoad="1"' not in wb_xml:
        wb_xml = wb_xml.replace("<calcPr ", '<calcPr fullCalcOnLoad="1" ')
        with open(wb_path, "w", encoding="utf-8") as f:
            f.write(wb_xml)

    with zipfile.ZipFile(xlsx_path, "w", zipfile.ZIP_DEFLATED) as out_zip:
        for root_dir, _, files in os.walk(tmp_dir):
            for fname in files:
                full = os.path.join(root_dir, fname)
                rel = os.path.relpath(full, tmp_dir).replace(os.sep, "/")
                out_zip.write(full, rel)

    shutil.rmtree(tmp_dir)
    print(f"Injected {len(charts)} top executive charts into {os.path.basename(xlsx_path)}")


def main():
    # Coordinates inside the 17-column card frames:
    # Top-Left  Card Body: B11:H23 -> (1, 10, 8, 23)
    # Top-Right Card Body: J11:P23 -> (9, 10, 16, 23)
    # Bot-Left  Card Body: B26:H38 -> (1, 25, 8, 38)
    # Bot-Right Card Body: J26:P38 -> (9, 25, 16, 38)

    # 1. Multi-Loan & Prepayment Planner
    inject_charts(
        os.path.join(MASTER_DIR, "pro-multi-loan-emi-planner.xlsx"),
        [
            (
                (1, 10, 8, 23),
                "Portfolio Repayment Share",
                make_doughnut_chart_xml(
                    "Principal Repaid vs. Remaining vs. Interest",
                    "'Loan Portfolio'!$A$25:$A$27",
                    "'Loan Portfolio'!$B$25:$B$27",
                    "Portfolio Split",
                    ["14B8A6", "0F172A", "F59E0B"],
                ),
            ),
            (
                (9, 10, 16, 23),
                "Monthly Outflow Trend",
                make_line_chart_xml(
                    "Monthly Regular EMI vs. Prepayments (Jul–Dec)",
                    [
                        ("Regular EMI", "0F172A", "'Loan Portfolio'!$G$16:$G$21", "'Loan Portfolio'!$H$16:$H$21"),
                        ("Extra Prepay", "14B8A6", "'Loan Portfolio'!$G$16:$G$21", "'Loan Portfolio'!$I$16:$I$21"),
                        ("Total Outflow", "635BFF", "'Loan Portfolio'!$G$16:$G$21", "'Loan Portfolio'!$J$16:$J$21"),
                    ],
                ),
            ),
            (
                (1, 25, 8, 38),
                "How We Paid Payment Mode Bar",
                make_bar_chart_xml(
                    "Amount Paid by Mode (NACH / UPI / Bank / Cash / Card)",
                    "bar",
                    [
                        ("Total Paid", "635BFF", "'Loan Portfolio'!$A$16:$A$21", "'Loan Portfolio'!$C$16:$C$21"),
                    ],
                ),
            ),
            (
                (9, 25, 16, 38),
                "Loan by Loan Progress",
                make_bar_chart_xml(
                    "Loan-by-Loan: Sanctioned vs. Repaid vs. Remaining",
                    "col",
                    [
                        ("Principal", "0F172A", "'Loan Portfolio'!$A$5:$A$8", "'Loan Portfolio'!$C$5:$C$8"),
                        ("Repaid", "14B8A6", "'Loan Portfolio'!$A$5:$A$8", "'Loan Portfolio'!$J$5:$J$8"),
                        ("Remaining", "635BFF", "'Loan Portfolio'!$A$5:$A$8", "'Loan Portfolio'!$L$5:$L$8"),
                    ],
                ),
            ),
        ],
    )

    # 2. Daily Sales & Stock Control
    inject_charts(
        os.path.join(MASTER_DIR, "pro-daily-sales-stock-tracker.xlsx"),
        [
            (
                (1, 10, 8, 23),
                "Monthly Revenue & Net Flow Line",
                make_line_chart_xml(
                    "Monthly Revenue vs. Net Cash Flow (Jul–Dec)",
                    [
                        ("Total Sales", "635BFF", "'Monthly Summary'!$B$5:$B$10", "'Monthly Summary'!$C$5:$C$10"),
                        ("Net Cash Flow", "14B8A6", "'Monthly Summary'!$B$5:$B$10", "'Monthly Summary'!$F$5:$F$10"),
                    ],
                ),
            ),
            (
                (9, 10, 16, 23),
                "Sales by Payment Mode Donut",
                make_doughnut_chart_xml(
                    "Customer Payment Mode Share",
                    "'Monthly Summary'!$H$5:$H$8",
                    "'Monthly Summary'!$I$5:$I$8",
                    "Payment Share",
                    ["635BFF", "14B8A6", "0F172A", "F59E0B"],
                ),
            ),
            (
                (1, 25, 8, 38),
                "Outflow Category Bar",
                make_bar_chart_xml(
                    "Outflows by Category",
                    "bar",
                    [
                        ("Spend (INR)", "14B8A6", "'Monthly Summary'!$H$13:$H$17", "'Monthly Summary'!$I$13:$I$17"),
                    ],
                ),
            ),
            (
                (9, 25, 16, 38),
                "Monthly Sales vs Expenses Col",
                make_bar_chart_xml(
                    "Monthly Sales vs. Stock Restock vs. Expenses",
                    "col",
                    [
                        ("Sales", "635BFF", "'Monthly Summary'!$B$5:$B$10", "'Monthly Summary'!$C$5:$C$10"),
                        ("Stock Restock", "F59E0B", "'Monthly Summary'!$B$5:$B$10", "'Monthly Summary'!$D$5:$D$10"),
                        ("Shop Expenses", "0F172A", "'Monthly Summary'!$B$5:$B$10", "'Monthly Summary'!$E$5:$E$10"),
                    ],
                ),
            ),
        ],
    )

    # 3. Customer Credit & Aging Ledger
    inject_charts(
        os.path.join(MASTER_DIR, "pro-customer-credit-aging-ledger.xlsx"),
        [
            (
                (1, 10, 8, 23),
                "Collected vs Outstanding Donut",
                make_doughnut_chart_xml(
                    "Total Collected vs. Outstanding Dues",
                    "'AR Summary'!$A$5:$A$6",
                    "'AR Summary'!$B$5:$B$6",
                    "Receivables Split",
                    ["14B8A6", "0F172A"],
                ),
            ),
            (
                (9, 10, 16, 23),
                "How Customers Paid Donut",
                make_doughnut_chart_xml(
                    "Collection Mode Share (UPI / Bank / Cash / Cheque)",
                    "'AR Summary'!$F$5:$F$8",
                    "'AR Summary'!$G$5:$G$8",
                    "Collection Mode",
                    ["635BFF", "0F172A", "14B8A6", "F59E0B"],
                ),
            ),
            (
                (1, 25, 8, 38),
                "Overdue Aging Col",
                make_bar_chart_xml(
                    "Outstanding Balance by Aging Bucket",
                    "col",
                    [
                        ("Balance Due", "EF4444", "'AR Summary'!$A$11:$A$14", "'AR Summary'!$C$11:$C$14"),
                    ],
                ),
            ),
            (
                (9, 25, 16, 38),
                "Customer Credit vs Paid Bar",
                make_bar_chart_xml(
                    "Customer Credit vs. Paid vs. Due",
                    "bar",
                    [
                        ("Total Credit", "0F172A", "'Customer Directory'!$B$5:$B$8", "'Customer Directory'!$F$5:$F$8"),
                        ("Total Paid", "14B8A6", "'Customer Directory'!$B$5:$B$8", "'Customer Directory'!$G$5:$G$8"),
                        ("Outstanding", "635BFF", "'Customer Directory'!$B$5:$B$8", "'Customer Directory'!$H$5:$H$8"),
                    ],
                ),
            ),
        ],
    )

    # 4. Business Expense & GST Tracker
    inject_charts(
        os.path.join(MASTER_DIR, "pro-business-expense-gst-tracker.xlsx"),
        [
            (
                (1, 10, 8, 23),
                "Budget vs Actual Horizontal Bar",
                make_bar_chart_xml(
                    "Monthly Budget vs. Actual Spend by Category",
                    "bar",
                    [
                        ("Monthly Budget", "CBD5E1", "'Budget & GST Summary'!$A$5:$A$13", "'Budget & GST Summary'!$B$5:$B$13"),
                        ("Actual Spend", "635BFF", "'Budget & GST Summary'!$A$5:$A$13", "'Budget & GST Summary'!$C$5:$C$13"),
                    ],
                ),
            ),
            (
                (9, 10, 16, 23),
                "Expense Share Donut",
                make_doughnut_chart_xml(
                    "Category Expense Share",
                    "'Budget & GST Summary'!$A$5:$A$13",
                    "'Budget & GST Summary'!$C$5:$C$13",
                    "Expense Share",
                    ["0F172A", "635BFF", "14B8A6", "F59E0B", "EC4899", "64748B", "3B82F6", "10B981", "8B5CF6"],
                ),
            ),
            (
                (1, 25, 8, 38),
                "Payment Account Outflow Col",
                make_bar_chart_xml(
                    "How We Paid — Outflow by Payment Account",
                    "col",
                    [
                        ("Total Outflow", "14B8A6", "'Budget & GST Summary'!$H$5:$H$8", "'Budget & GST Summary'!$J$5:$J$8"),
                    ],
                ),
            ),
            (
                (9, 25, 16, 38),
                "Monthly Spend & GST Line",
                make_line_chart_xml(
                    "Monthly Spend vs. Claimable Input GST (FY 2026–27)",
                    [
                        ("Total Spend", "635BFF", "'Budget & GST Summary'!$H$13:$H$24", "'Budget & GST Summary'!$I$13:$I$24"),
                        ("Input GST", "14B8A6", "'Budget & GST Summary'!$H$13:$H$24", "'Budget & GST Summary'!$J$13:$J$24"),
                    ],
                ),
            ),
        ],
    )


if __name__ == "__main__":
    main()
