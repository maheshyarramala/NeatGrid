import os
import xml.etree.ElementTree as ET
import zipfile
import shutil
from html import escape

MASTER_DIR = os.path.join(os.getcwd(), "master-sheets")

NS_REL = "http://schemas.openxmlformats.org/package/2006/relationships"
NS_CT = "http://schemas.openxmlformats.org/package/2006/content-types"
CHART_REL_TYPE = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart"
DRAWING_REL_TYPE = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing"


def make_doughnut_chart_xml(title: str, cat_ref: str, val_ref: str, series_name: str, slice_colors: list[str]) -> str:
    dpts = "".join(
        f'<c:dPt><c:idx val="{i}"/><c:spPr><a:solidFill><a:srgbClr val="{clr}"/></a:solidFill></c:spPr></c:dPt>'
        for i, clr in enumerate(slice_colors)
    )
    return f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <c:chart>
    <c:title>
      <c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr b="1" sz="1150"><a:solidFill><a:srgbClr val="0F172A"/></a:solidFill></a:rPr><a:t>{escape(title)}</a:t></a:r></a:p></c:rich></c:tx>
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
          <c:dLbls>
            <c:showLegendKey val="0"/>
            <c:showVal val="0"/>
            <c:showCatName val="0"/>
            <c:showSerName val="0"/>
            <c:showPercent val="1"/>
          </c:dLbls>
          <c:cat><c:strRef><c:f>{cat_ref}</c:f></c:strRef></c:cat>
          <c:val><c:numRef><c:f>{val_ref}</c:f></c:numRef></c:val>
        </c:ser>
        <c:holeSize val="55"/>
      </c:doughnutChart>
    </c:plotArea>
    <c:legend><c:legendPos val="r"/><c:overlay val="0"/></c:legend>
    <c:plotVisOnly val="1"/>
  </c:chart>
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
          <c:cat><c:strRef><c:f>{cat_ref}</c:f></c:strRef></c:cat>
          <c:val><c:numRef><c:f>{val_ref}</c:f></c:numRef></c:val>
        </c:ser>"""
    cat_pos = "b" if bar_dir == "col" else "l"
    val_pos = "l" if bar_dir == "col" else "b"
    return f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <c:chart>
    <c:title>
      <c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr b="1" sz="1150"><a:solidFill><a:srgbClr val="0F172A"/></a:solidFill></a:rPr><a:t>{escape(title)}</a:t></a:r></a:p></c:rich></c:tx>
      <c:overlay val="0"/>
    </c:title>
    <c:plotArea>
      <c:layout/>
      <c:barChart>
        <c:barDir val="{bar_dir}"/>
        <c:grouping val="clustered"/>
        {ser_xml}
        <c:axId val="101"/>
        <c:axId val="102"/>
      </c:barChart>
      <c:catAx><c:axId val="101"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="{cat_pos}"/><c:crossAx val="102"/></c:catAx>
      <c:valAx><c:axId val="102"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="{val_pos}"/><c:majorGridlines/><c:crossAx val="101"/></c:valAx>
    </c:plotArea>
    <c:legend><c:legendPos val="b"/><c:overlay val="0"/></c:legend>
    <c:plotVisOnly val="1"/>
  </c:chart>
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
          <c:cat><c:strRef><c:f>{cat_ref}</c:f></c:strRef></c:cat>
          <c:val><c:numRef><c:f>{val_ref}</c:f></c:numRef></c:val>
        </c:ser>"""
    return f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <c:chart>
    <c:title>
      <c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr b="1" sz="1150"><a:solidFill><a:srgbClr val="0F172A"/></a:solidFill></a:rPr><a:t>{escape(title)}</a:t></a:r></a:p></c:rich></c:tx>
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
      <c:catAx><c:axId val="201"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="b"/><c:crossAx val="202"/></c:catAx>
      <c:valAx><c:axId val="202"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="l"/><c:majorGridlines/><c:crossAx val="201"/></c:valAx>
    </c:plotArea>
    <c:legend><c:legendPos val="b"/><c:overlay val="0"/></c:legend>
    <c:plotVisOnly val="1"/>
  </c:chart>
</c:chartSpace>"""


def make_drawing_xml(anchors: list[tuple[int, int, int, int, str, int]]) -> str:
    # anchor = (from_col, from_row, to_col, to_row, title, rIdIndex)
    blocks = ""
    for i, (fc, fr, tc, tr, title, rid_idx) in enumerate(anchors):
        blocks += f"""
  <xdr:twoCellAnchor>
    <xdr:from><xdr:col>{fc}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>{fr}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from>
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
    """
    Injects chart XML files and drawing1.xml cleanly into sheet1 (the Dashboard tab)
    of an ExcelJS-generated workbook.
    charts = [((from_col, from_row, to_col, to_row), title, chart_xml), ...]
    """
    tmp_dir = xlsx_path + "_tmp"
    if os.path.exists(tmp_dir):
        shutil.rmtree(tmp_dir)

    with zipfile.ZipFile(xlsx_path, "r") as z:
        z.extractall(tmp_dir)

    # Ensure folders exist
    drawings_dir = os.path.join(tmp_dir, "xl", "drawings")
    drawings_rels_dir = os.path.join(drawings_dir, "_rels")
    charts_dir = os.path.join(tmp_dir, "xl", "charts")
    sheet_rels_dir = os.path.join(tmp_dir, "xl", "worksheets", "_rels")
    for d in [drawings_dir, drawings_rels_dir, charts_dir, sheet_rels_dir]:
        os.makedirs(d, exist_ok=True)

    # Write chart1.xml .. chartN.xml
    anchors = []
    rel_entries = []
    for idx, (coords, title, chart_xml) in enumerate(charts, start=1):
        chart_filename = f"chart{idx}.xml"
        with open(os.path.join(charts_dir, chart_filename), "w", encoding="utf-8") as f:
            f.write(chart_xml)
        anchors.append((*coords, title, idx))
        rel_entries.append(
            f'<Relationship Id="rId{idx}" Type="{CHART_REL_TYPE}" Target="../charts/{chart_filename}"/>'
        )

    # Write drawing1.xml and drawing1.xml.rels
    with open(os.path.join(drawings_dir, "drawing1.xml"), "w", encoding="utf-8") as f:
        f.write(make_drawing_xml(anchors))

    with open(os.path.join(drawings_rels_dir, "drawing1.xml.rels"), "w", encoding="utf-8") as f:
        f.write(
            f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            f'<Relationships xmlns="{NS_REL}">'
            + "".join(rel_entries)
            + "</Relationships>"
        )

    # Add or update sheet1.xml.rels
    sheet1_rels_path = os.path.join(sheet_rels_dir, "sheet1.xml.rels")
    if os.path.exists(sheet1_rels_path):
        ET.register_namespace("", NS_REL)
        tree = ET.parse(sheet1_rels_path)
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
        tree.write(sheet1_rels_path, encoding="utf-8", xml_declaration=True)
    else:
        drawing_rid = "rId1"
        with open(sheet1_rels_path, "w", encoding="utf-8") as f:
            f.write(
                f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
                f'<Relationships xmlns="{NS_REL}">'
                f'<Relationship Id="{drawing_rid}" Type="{DRAWING_REL_TYPE}" Target="../drawings/drawing1.xml"/>'
                f"</Relationships>"
            )

    # Add <drawing r:id="..."/> into sheet1.xml cleanly right before </worksheet>
    sheet1_path = os.path.join(tmp_dir, "xl", "worksheets", "sheet1.xml")
    with open(sheet1_path, "r", encoding="utf-8") as f:
        s1_xml = f.read()
    drawing_tag = f'<drawing r:id="{drawing_rid}"/>'
    if "<drawing " not in s1_xml:
        s1_xml = s1_xml.replace("</worksheet>", f"{drawing_tag}</worksheet>")
        with open(sheet1_path, "w", encoding="utf-8") as f:
            f.write(s1_xml)

    # Register drawing & chart content types in [Content_Types].xml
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

    # Ensure fullCalcOnLoad="1" in workbook.xml
    wb_path = os.path.join(tmp_dir, "xl", "workbook.xml")
    with open(wb_path, "r", encoding="utf-8") as f:
        wb_xml = f.read()
    if 'fullCalcOnLoad="1"' not in wb_xml:
        wb_xml = wb_xml.replace("<calcPr ", '<calcPr fullCalcOnLoad="1" ')
        with open(wb_path, "w", encoding="utf-8") as f:
            f.write(wb_xml)

    # Repack zip archive preserving original relative paths
    with zipfile.ZipFile(xlsx_path, "w", zipfile.ZIP_DEFLATED) as out_zip:
        for root_dir, _, files in os.walk(tmp_dir):
            for fname in files:
                full = os.path.join(root_dir, fname)
                rel = os.path.relpath(full, tmp_dir).replace(os.sep, "/")
                out_zip.write(full, rel)

    shutil.rmtree(tmp_dir)
    print(f"Injected {len(charts)} native charts into {os.path.basename(xlsx_path)}")


def main():
    # 1. Multi-Loan & Payment Planner -> 4 Executive Charts
    inject_charts(
        os.path.join(MASTER_DIR, "pro-multi-loan-emi-planner.xlsx"),
        [
            (
                (0, 29, 4, 44),
                "Loan Principal Repaid vs Remaining Balance",
                make_doughnut_chart_xml(
                    "Repayment Progress (Repaid vs Remaining)",
                    "'Executive Dashboard'!$A$26:$A$27",
                    "'Executive Dashboard'!$B$26:$B$27",
                    "Balance Split",
                    ["14B8A6", "0F172A"],
                ),
            ),
            (
                (5, 29, 12, 44),
                "How We Paid — Payment Mode Share",
                make_doughnut_chart_xml(
                    "How We Paid — Payment Mode Share",
                    "'Executive Dashboard'!$A$18:$A$23",
                    "'Executive Dashboard'!$C$18:$C$23",
                    "Paid by Mode",
                    ["635BFF", "14B8A6", "0F172A", "F59E0B", "EC4899", "64748B"],
                ),
            ),
            (
                (0, 45, 5, 61),
                "Loan-by-Loan Principal vs Paid vs Remaining",
                make_bar_chart_xml(
                    "Loan-by-Loan: Sanctioned vs Repaid vs Remaining",
                    "col",
                    [
                        ("Principal", "0F172A", "'Executive Dashboard'!$A$9:$A$12", "'Executive Dashboard'!$C$9:$C$12"),
                        ("Repaid", "14B8A6", "'Executive Dashboard'!$A$9:$A$12", "'Executive Dashboard'!$J$9:$J$12"),
                        ("Remaining", "635BFF", "'Executive Dashboard'!$A$9:$A$12", "'Executive Dashboard'!$L$9:$L$12"),
                    ],
                ),
            ),
            (
                (6, 45, 12, 61),
                "Monthly EMI vs Prepayment Outflow Trend",
                make_bar_chart_xml(
                    "Monthly EMI vs Extra Prepayment Trend (2026)",
                    "col",
                    [
                        ("Regular EMI", "0F172A", "'Executive Dashboard'!$G$18:$G$23", "'Executive Dashboard'!$H$18:$H$23"),
                        ("Extra Prepayment", "14B8A6", "'Executive Dashboard'!$G$18:$G$23", "'Executive Dashboard'!$I$18:$I$23"),
                    ],
                ),
            ),
        ],
    )

    # 2. Daily Sales & Stock Control -> 4 Executive Charts
    inject_charts(
        os.path.join(MASTER_DIR, "pro-daily-sales-stock-tracker.xlsx"),
        [
            (
                (0, 22, 5, 38),
                "6-Month Sales Revenue Trend",
                make_line_chart_xml(
                    "Monthly Sales Revenue vs Net Cash Flow Trend",
                    [
                        ("Total Sales", "635BFF", "Dashboard!$B$9:$B$14", "Dashboard!$C$9:$C$14"),
                        ("Net Cash Flow", "14B8A6", "Dashboard!$B$9:$B$14", "Dashboard!$F$9:$F$14"),
                    ],
                ),
            ),
            (
                (6, 22, 12, 38),
                "Sales by Payment Mode",
                make_doughnut_chart_xml(
                    "Sales Payment Mode Share (UPI / Cash / Card / Bank)",
                    "Dashboard!$H$9:$H$12",
                    "Dashboard!$I$9:$I$12",
                    "Payment Mode",
                    ["635BFF", "14B8A6", "0F172A", "F59E0B"],
                ),
            ),
            (
                (0, 39, 5, 55),
                "Monthly Sales vs Expenses Comparison",
                make_bar_chart_xml(
                    "Monthly Sales vs Stock Purchases vs Shop Expenses",
                    "col",
                    [
                        ("Sales", "635BFF", "Dashboard!$B$9:$B$14", "Dashboard!$C$9:$C$14"),
                        ("Stock Restock", "F59E0B", "Dashboard!$B$9:$B$14", "Dashboard!$D$9:$D$14"),
                        ("Shop Expenses", "0F172A", "Dashboard!$B$9:$B$14", "Dashboard!$E$9:$E$14"),
                    ],
                ),
            ),
            (
                (6, 39, 12, 55),
                "Outflow Category Breakdown",
                make_bar_chart_xml(
                    "Expense & Purchase Breakdown by Category",
                    "bar",
                    [
                        ("Amount", "14B8A6", "Dashboard!$H$16:$H$20", "Dashboard!$I$16:$I$20"),
                    ],
                ),
            ),
        ],
    )

    # 3. Customer Credit & Aging Ledger -> 3 Executive Charts
    inject_charts(
        os.path.join(MASTER_DIR, "pro-customer-credit-aging-ledger.xlsx"),
        [
            (
                (0, 19, 3, 34),
                "Collections vs Outstanding Share",
                make_doughnut_chart_xml(
                    "Collected vs Outstanding Receivables",
                    "'AR Dashboard'!$A$9:$A$10",
                    "'AR Dashboard'!$B$9:$B$10",
                    "Receivables",
                    ["14B8A6", "0F172A"],
                ),
            ),
            (
                (4, 19, 8, 34),
                "How Customers Paid",
                make_doughnut_chart_xml(
                    "How Customers Paid (UPI / Bank / Cash / Cheque)",
                    "'AR Dashboard'!$F$9:$F$12",
                    "'AR Dashboard'!$G$9:$G$12",
                    "Collection Mode",
                    ["635BFF", "0F172A", "14B8A6", "F59E0B"],
                ),
            ),
            (
                (0, 35, 8, 50),
                "Overdue Aging Buckets",
                make_bar_chart_xml(
                    "Receivables Overdue Aging Analysis",
                    "col",
                    [
                        ("Balance Due", "635BFF", "'AR Dashboard'!$A$14:$A$17", "'AR Dashboard'!$C$14:$C$17"),
                    ],
                ),
            ),
        ],
    )

    # 4. Business Expense & GST Tracker -> 3 Executive Charts
    inject_charts(
        os.path.join(MASTER_DIR, "pro-business-expense-gst-tracker.xlsx"),
        [
            (
                (0, 19, 5, 35),
                "Monthly Budget vs Actual Spend by Category",
                make_bar_chart_xml(
                    "Budget vs Actual Spend by Category",
                    "bar",
                    [
                        ("Monthly Budget", "CBD5E1", "Dashboard!$A$9:$A$17", "Dashboard!$B$9:$B$17"),
                        ("Actual Spend", "635BFF", "Dashboard!$A$9:$A$17", "Dashboard!$C$9:$C$17"),
                    ],
                ),
            ),
            (
                (6, 19, 11, 35),
                "Expense Share by Category",
                make_doughnut_chart_xml(
                    "Expense Breakdown by Category",
                    "Dashboard!$A$9:$A$17",
                    "Dashboard!$C$9:$C$17",
                    "Category Share",
                    ["0F172A", "635BFF", "14B8A6", "F59E0B", "EC4899", "64748B", "3B82F6", "10B981", "8B5CF6"],
                ),
            ),
            (
                (0, 36, 11, 50),
                "Spend by Payment Account",
                make_bar_chart_xml(
                    "Outflow by Payment Account (Bank / UPI / Cash / Card)",
                    "col",
                    [
                        ("Total Outflow", "14B8A6", "Dashboard!$H$9:$H$12", "Dashboard!$J$9:$J$12"),
                    ],
                ),
            ),
        ],
    )


if __name__ == "__main__":
    main()
