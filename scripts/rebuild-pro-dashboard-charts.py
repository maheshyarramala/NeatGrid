from __future__ import annotations

import os
from pathlib import Path
from openpyxl import load_workbook
from openpyxl.chart import BarChart, DoughnutChart, LineChart, Reference
from openpyxl.chart.label import DataLabelList
from openpyxl.chart.series import SeriesLabel
from openpyxl.chart.series import DataPoint
from openpyxl.chart.shapes import GraphicalProperties

ROOT = Path.cwd()
MASTER = ROOT / "master-sheets"
FILES = {
    "sales": "pro-daily-sales-stock-tracker.xlsx",
    "credit": "pro-customer-credit-aging-ledger.xlsx",
    "loans": "pro-multi-loan-emi-planner.xlsx",
    "expense": "pro-business-expense-gst-tracker.xlsx",
}
COLORS = ["635BFF", "14B8A6", "0F172A", "F59E0B", "EF4444", "64748B", "EC4899", "3B82F6", "10B981"]

def add_doughnut(ws, title, anchor, sheet_name, cat_col, cat_start, cat_end, val_col, val_start=None, val_end=None, colors=None):
    data_ws = ws.parent[sheet_name]
    val_start = cat_start if val_start is None else val_start
    val_end = cat_end if val_end is None else val_end
    chart = DoughnutChart()
    chart.title = title
    chart.holeSize = 58
    chart.firstSliceAng = 270
    chart.style = 10
    chart.height = 8.2
    chart.width = 16.0
    chart.varyColors = True
    data = Reference(data_ws, min_col=val_col, min_row=val_start, max_row=val_end)
    cats = Reference(data_ws, min_col=cat_col, min_row=cat_start, max_row=cat_end)
    chart.add_data(data, titles_from_data=False)
    chart.set_categories(cats)
    chart.dataLabels = DataLabelList()
    chart.dataLabels.showPercent = True
    chart.dataLabels.showLeaderLines = True
    if chart.series:
        chart.series[0].data_points = [
            DataPoint(idx=i, spPr=GraphicalProperties(solidFill=color))
            for i, color in enumerate(colors or COLORS)
        ]
    chart.legend.position = "r"
    chart.display_blanks = "zero"
    ws.add_chart(chart, anchor)

def add_bar(ws, title, anchor, sheet_name, cat_col, cat_start, cat_end, series_specs, horizontal=False):
    data_ws = ws.parent[sheet_name]
    chart = BarChart()
    chart.type = "bar" if horizontal else "col"
    chart.style = 10
    chart.title = title
    chart.y_axis.title = "Amount (₹)"
    chart.x_axis.title = "Category"
    chart.height = 8.2
    chart.width = 16.0
    chart.grouping = "clustered"
    chart.overlap = 0
    chart.gapWidth = 75
    cats = Reference(data_ws, min_col=cat_col, min_row=cat_start, max_row=cat_end)
    for name, col, start, end, color in series_specs:
        values = Reference(data_ws, min_col=col, min_row=start, max_row=end)
        chart.add_data(values, titles_from_data=False)
        ser = chart.series[-1]
        ser.tx = SeriesLabel(v=name)
        ser.graphicalProperties.solidFill = color
        ser.graphicalProperties.line.solidFill = color
    chart.set_categories(cats)
    chart.legend.position = "b"
    chart.display_blanks = "zero"
    ws.add_chart(chart, anchor)

def add_line(ws, title, anchor, sheet_name, cat_col, cat_start, cat_end, series_specs):
    data_ws = ws.parent[sheet_name]
    chart = LineChart()
    chart.style = 13
    chart.title = title
    chart.y_axis.title = "Amount (₹)"
    chart.x_axis.title = "Period"
    chart.height = 8.2
    chart.width = 16.0
    chart.smooth = False
    chart.marker = "circle"
    cats = Reference(data_ws, min_col=cat_col, min_row=cat_start, max_row=cat_end)
    for name, col, start, end, color in series_specs:
        values = Reference(data_ws, min_col=col, min_row=start, max_row=end)
        chart.add_data(values, titles_from_data=False)
        ser = chart.series[-1]
        ser.tx = SeriesLabel(v=name)
        ser.graphicalProperties.line.solidFill = color
        ser.graphicalProperties.line.width = 28575
        ser.marker.symbol = "circle"
        ser.marker.size = 6
        ser.marker.graphicalProperties.solidFill = color
        ser.marker.graphicalProperties.line.solidFill = color
    chart.set_categories(cats)
    chart.legend.position = "b"
    chart.display_blanks = "zero"
    ws.add_chart(chart, anchor)

def build_sales(path):
    wb = load_workbook(path)
    ws = wb["Dashboard"]
    ws._charts = []
    add_line(ws, "Monthly Revenue vs. Net Cash Flow", "B11", "Monthly Summary", 2, 5, 10,
             [("Sales", 3, 5, 10, "635BFF"), ("Net Cash Flow", 6, 5, 10, "14B8A6")])
    add_doughnut(ws, "Sales by Payment Mode", "J11", "Monthly Summary", 8, 5, 8, 9, colors=COLORS)
    add_bar(ws, "Outflows by Category", "B26", "Monthly Summary", 8, 13, 17,
            [("Spend", 9, 13, 17, "14B8A6")], horizontal=True)
    add_bar(ws, "Monthly Sales, Restock & Expenses", "J26", "Monthly Summary", 2, 5, 10,
            [("Sales", 3, 5, 10, "635BFF"), ("Stock Restock", 4, 5, 10, "F59E0B"), ("Shop Expenses", 5, 5, 10, "0F172A")])
    wb.calculation.fullCalcOnLoad = True
    wb.calculation.forceFullCalc = True
    wb.calculation.calcMode = "auto"
    wb.save(path)

def build_credit(path):
    wb = load_workbook(path)
    ws = wb["AR Dashboard"]
    ws._charts = []
    add_doughnut(ws, "Collected vs. Outstanding Receivables", "B11", "AR Summary", 1, 5, 6, 2, colors=["14B8A6", "0F172A"])
    add_doughnut(ws, "Collection Mode Share", "J11", "AR Summary", 6, 5, 8, 7, colors=COLORS)
    add_bar(ws, "Outstanding by Aging Bucket", "B26", "AR Summary", 1, 11, 14,
            [("Outstanding", 3, 11, 14, "EF4444")])
    add_bar(ws, "Customer Credit vs. Paid vs. Due", "J26", "Customer Directory", 2, 5, 8,
            [("Credit", 6, 5, 8, "0F172A"), ("Paid", 7, 5, 8, "14B8A6"), ("Outstanding", 8, 5, 8, "635BFF")], horizontal=True)
    wb.calculation.fullCalcOnLoad = True
    wb.calculation.forceFullCalc = True
    wb.calculation.calcMode = "auto"
    wb.save(path)

def build_loans(path):
    wb = load_workbook(path)
    ws = wb["Executive Dashboard"]
    ws._charts = []
    add_doughnut(ws, "Principal Repaid vs. Remaining vs. Interest", "B11", "Loan Portfolio", 1, 25, 27, 2, colors=["14B8A6", "0F172A", "F59E0B"])
    add_line(ws, "Monthly EMI and Prepayment Outflow", "J11", "Loan Portfolio", 7, 16, 21,
             [("Regular EMI", 8, 16, 21, "0F172A"), ("Extra Prepayment", 9, 16, 21, "14B8A6"), ("Total Outflow", 10, 16, 21, "635BFF")])
    add_bar(ws, "Amount Paid by Payment Mode", "B26", "Loan Portfolio", 1, 16, 21,
            [("Paid", 3, 16, 21, "635BFF")], horizontal=True)
    add_bar(ws, "Loan-wise Principal, Repaid & Remaining", "J26", "Loan Portfolio", 1, 5, 8,
            [("Principal", 3, 5, 8, "0F172A"), ("Repaid", 10, 5, 8, "14B8A6"), ("Remaining", 12, 5, 8, "635BFF")])
    wb.calculation.fullCalcOnLoad = True
    wb.calculation.forceFullCalc = True
    wb.calculation.calcMode = "auto"
    wb.save(path)

def build_expense(path):
    wb = load_workbook(path)
    ws = wb["Dashboard"]
    ws._charts = []
    add_bar(ws, "Monthly Budget vs. Actual Spend", "B11", "Budget & GST Summary", 1, 5, 13,
            [("Budget", 2, 5, 13, "CBD5E1"), ("Actual", 3, 5, 13, "635BFF")], horizontal=True)
    add_doughnut(ws, "Expense Share by Category", "J11", "Budget & GST Summary", 1, 5, 13, 3, colors=COLORS)
    add_bar(ws, "Outflow by Payment Account", "B26", "Budget & GST Summary", 8, 5, 8,
            [("Outflow", 10, 5, 8, "14B8A6")])
    add_line(ws, "Monthly Spend vs. Input GST", "J26", "Budget & GST Summary", 8, 13, 24,
             [("Total Spend", 9, 13, 24, "635BFF"), ("Input GST", 10, 13, 24, "14B8A6")])
    wb.calculation.fullCalcOnLoad = True
    wb.calculation.forceFullCalc = True
    wb.calculation.calcMode = "auto"
    wb.save(path)

def main():
    builders = [
        (FILES["sales"], build_sales),
        (FILES["credit"], build_credit),
        (FILES["loans"], build_loans),
        (FILES["expense"], build_expense),
    ]
    for filename, builder in builders:
        path = MASTER / filename
        if not path.exists():
            raise FileNotFoundError(path)
        builder(path)
        print(f"Rebuilt native dashboard charts: {filename}")

if __name__ == "__main__":
    main()
