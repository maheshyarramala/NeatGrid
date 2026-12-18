import fs from "node:fs";
import path from "node:path";
import ExcelJS from "exceljs";

const ROOT = process.cwd();
const DIR = path.join(ROOT, "master-sheets");
const FILES = [
  "pro-daily-sales-stock-tracker.xlsx",
  "pro-customer-credit-aging-ledger.xlsx",
  "pro-multi-loan-emi-planner.xlsx",
  "pro-business-expense-gst-tracker.xlsx",
];
const PALETTE = {
  forest: "FF064E3B", emerald: "FF059669", mint: "FFD1FAE5",
  canvas: "FFF3F7F5", ink: "FF172B25", muted: "FF64756E",
  white: "FFFFFFFF", border: "FFDCE8E1", input: "FFEAF4FF",
  amber: "FFFFF3CD", red: "FFFEE2E2", green: "FFDCFCE7",
};

function setInputLegend(ws: ExcelJS.Worksheet) {
  const row = Math.max(ws.rowCount + 2, 6);
  ws.mergeCells(row, 1, row, Math.max(4, ws.columnCount));
  const cell = ws.getCell(row, 1);
  cell.value = "USER GUIDE  |  Light blue cells = enter your data  •  White / grey cells = automatic calculations  •  Use the filter arrows in table headers to find records.";
  cell.font = { name: "Aptos", size: 9, italic: true, color: { argb: PALETTE.muted } };
  cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: PALETTE.canvas } };
  cell.alignment = { vertical: "middle", wrapText: true };
  ws.getRow(row).height = 30;
}

function addTableFilter(ws: ExcelJS.Worksheet) {
  if (ws.rowCount < 5 || ws.columnCount < 2) return;
  const header = ws.getRow(4);
  const hasHeaders = Array.from({ length: ws.columnCount }, (_, i) => header.getCell(i + 1).value)
    .some((v) => typeof v === "string" && v.trim().length > 0);
  if (!hasHeaders) return;
  ws.autoFilter = { from: { row: 4, column: 1 }, to: { row: ws.rowCount, column: ws.columnCount } };
  ws.views = [{ state: "frozen", ySplit: 4, showGridLines: false, zoomScale: 90 }];
}

function addStatusFormatting(ws: ExcelJS.Worksheet) {
  const statusHeaders = new Set(["status", "stock status", "reorder alert", "month status", "payment status"]);
  const header = ws.getRow(4);
  for (let col = 1; col <= ws.columnCount; col++) {
    const raw = header.getCell(col).value;
    if (typeof raw !== "string" || !statusHeaders.has(raw.trim().toLowerCase())) continue;
    const letter = ws.getColumn(col).letter;
    const range = `${letter}5:${letter}${Math.max(ws.rowCount, 200)}`;
    ws.addConditionalFormatting({
      ref: range,
      rules: [
        { type: "containsText", operator: "containsText", text: "paid", style: { font: { color: { argb: "FF166534" }, bold: true }, fill: { type: "pattern", pattern: "solid", bgColor: { argb: PALETTE.green } } } },
        { type: "containsText", operator: "containsText", text: "low", style: { font: { color: { argb: "FF92400E" }, bold: true }, fill: { type: "pattern", pattern: "solid", bgColor: { argb: PALETTE.amber } } } },
        { type: "containsText", operator: "containsText", text: "overdue", style: { font: { color: { argb: "FF991B1B" }, bold: true }, fill: { type: "pattern", pattern: "solid", bgColor: { argb: PALETTE.red } } } },
        { type: "containsText", operator: "containsText", text: "out of stock", style: { font: { color: { argb: "FF991B1B" }, bold: true }, fill: { type: "pattern", pattern: "solid", bgColor: { argb: PALETTE.red } } } },
      ],
    });
  }
}

function addDashboardQuickGuide(ws: ExcelJS.Worksheet, file: string) {
  // Place the guide after all dashboard panels; fixed rows can overlap extended dashboards.
  const row = Math.max(ws.rowCount + 2, 49);
  const messages: Record<string, string> = {
    "pro-daily-sales-stock-tracker.xlsx": "QUICK START  |  1. Maintain your product list  2. Enter each bill in Daily Sales  3. Record purchases and expenses  4. Review stock alerts and cash flow here.",
    "pro-customer-credit-aging-ledger.xlsx": "QUICK START  |  1. Add customers  2. Record every credit invoice  3. Log each collection, including partial payments  4. Follow up on overdue balances.",
    "pro-multi-loan-emi-planner.xlsx": "QUICK START  |  1. Verify loan inputs  2. Review repayment schedules  3. Record actual EMIs and prepayments  4. Compare remaining balances and interest.",
    "pro-business-expense-gst-tracker.xlsx": "QUICK START  |  1. Set budgets and categories  2. Enter expenses with dates and payment details  3. Review category and monthly trends  4. Confirm tax treatment with your accountant.",
  };
  ws.mergeCells(row, 2, row + 1, 16);
  const cell = ws.getCell(row, 2);
  cell.value = messages[file];
  cell.font = { name: "Aptos", size: 9, bold: true, color: { argb: PALETTE.forest } };
  cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: PALETTE.mint } };
  cell.alignment = { vertical: "middle", horizontal: "left", wrapText: true, indent: 1 };
  ws.getRow(row).height = 25;
  ws.getRow(row + 1).height = 20;
}


function addDateRangeKpiFilters(ws: ExcelJS.Worksheet, kind: "sales" | "expense") {
  const from = ws.getCell("C4");
  const to = ws.getCell("G4");
  const labelStyle: Partial<ExcelJS.Style> = {
    font: { name: "Aptos", size: 8, bold: true, color: { argb: PALETTE.muted } },
    alignment: { vertical: "middle", horizontal: "center" },
  };
  const inputStyle: Partial<ExcelJS.Style> = {
    font: { name: "Aptos", size: 9, bold: true, color: { argb: PALETTE.forest } },
    fill: { type: "pattern", pattern: "solid", fgColor: { argb: PALETTE.input } },
    border: {
      top: { style: "thin", color: { argb: PALETTE.border } },
      left: { style: "thin", color: { argb: PALETTE.border } },
      bottom: { style: "thin", color: { argb: PALETTE.border } },
      right: { style: "thin", color: { argb: PALETTE.border } },
    },
    alignment: { vertical: "middle", horizontal: "center" },
    numFmt: "dd-mmm-yyyy",
  };
  ws.getRow(4).height = 25;
  ws.getCell("B4").value = "FROM";
  ws.getCell("F4").value = "TO";
  ws.getCell("B4").style = labelStyle;
  ws.getCell("F4").style = labelStyle;
  from.value = new Date(Date.UTC(2026, 6, 1));
  to.value = new Date(Date.UTC(2026, 11, 31));
  from.style = inputStyle;
  to.style = inputStyle;
  from.dataValidation = { type: "date", operator: "between", formulae: ["DATE(2020,1,1)", "DATE(2035,12,31)"], allowBlank: false, showErrorMessage: true, errorTitle: "Invalid date", error: "Enter a date between 2020 and 2035." };
  to.dataValidation = { type: "date", operator: "between", formulae: ["DATE(2020,1,1)", "DATE(2035,12,31)"], allowBlank: false, showErrorMessage: true, errorTitle: "Invalid date", error: "Enter a date between 2020 and 2035." };

  const periodNote = ws.getCell("J4");
  periodNote.value = "DATE FILTER APPLIES TO KPI CARDS";
  periodNote.font = { name: "Aptos", size: 8, italic: true, color: { argb: PALETTE.muted } };
  periodNote.alignment = { vertical: "middle", horizontal: "right" };

  const cached = (address: string): number => {
    const value = ws.getCell(address).value;
    if (value && typeof value === "object" && "result" in value && typeof value.result === "number") return value.result;
    return 0;
  };
  const setFormula = (address: string, formula: string) => {
    const cell = ws.getCell(address);
    const result = cached(address);
    cell.value = { formula, result };
  };
  if (kind === "sales") {
    setFormula("B7", 'SUMIFS(\'Daily Sales\'!$I$5:$I$500,\'Daily Sales\'!$A$5:$A$500,">="&$C$4,\'Daily Sales\'!$A$5:$A$500,"<="&$G$4)');
    setFormula("F7", 'SUMIFS(\'Daily Sales\'!$I$5:$I$500,\'Daily Sales\'!$A$5:$A$500,">="&$C$4,\'Daily Sales\'!$A$5:$A$500,"<="&$G$4,\'Daily Sales\'!$F$5:$F$500,"UPI")+SUMIFS(\'Daily Sales\'!$I$5:$I$500,\'Daily Sales\'!$A$5:$A$500,">="&$C$4,\'Daily Sales\'!$A$5:$A$500,"<="&$G$4,\'Daily Sales\'!$F$5:$F$500,"Card")+SUMIFS(\'Daily Sales\'!$I$5:$I$500,\'Daily Sales\'!$A$5:$A$500,">="&$C$4,\'Daily Sales\'!$A$5:$A$500,"<="&$G$4,\'Daily Sales\'!$F$5:$F$500,"Bank Transfer")');
    setFormula("J7", 'SUMIFS(\'Purchases & Expenses\'!$H$5:$H$500,\'Purchases & Expenses\'!$A$5:$A$500,">="&$C$4,\'Purchases & Expenses\'!$A$5:$A$500,"<="&$G$4)');
    setFormula("N7", "B7-J7");
    ws.getCell("F6").value = "DIGITAL SALES IN PERIOD";
    ws.getCell("B8").value = { formula: 'COUNTIFS(\'Daily Sales\'!$A$5:$A$500,">="&$C$4,\'Daily Sales\'!$A$5:$A$500,"<="&$G$4)&" bills in period"', result: "Bills in selected period" };
    ws.getCell("J8").value = { formula: 'COUNTIFS(\'Purchases & Expenses\'!$A$5:$A$500,">="&$C$4,\'Purchases & Expenses\'!$A$5:$A$500,"<="&$G$4)&" outflow bills in period"', result: "Outflow bills in selected period" };
  } else {
    setFormula("B7", 'SUMIFS(\'Expense Log\'!$I$5:$I$500,\'Expense Log\'!$A$5:$A$500,">="&$C$4,\'Expense Log\'!$A$5:$A$500,"<="&$G$4)');
    setFormula("F7", 'SUMIFS(\'Expense Log\'!$F$5:$F$500,\'Expense Log\'!$A$5:$A$500,">="&$C$4,\'Expense Log\'!$A$5:$A$500,"<="&$G$4)');
    setFormula("J7", 'SUMIFS(\'Expense Log\'!$H$5:$H$500,\'Expense Log\'!$A$5:$A$500,">="&$C$4,\'Expense Log\'!$A$5:$A$500,"<="&$G$4,\'Expense Log\'!$J$5:$J$500,"Yes")');
    ws.getCell("B8").value = { formula: 'COUNTIFS(\'Expense Log\'!$A$5:$A$500,">="&$C$4,\'Expense Log\'!$A$5:$A$500,"<="&$G$4)&" vendor bills in period"', result: "Vendor bills in selected period" };
  }
}


function addPortfolioInsightStrip(ws: ExcelJS.Worksheet, kind: "credit" | "loan") {
  // Reuse the existing merged Quick Start panel; never create an overlapping merge.
  const row = Math.min(Math.max(ws.rowCount + 1, 49), 55);
  const cell = ws.getCell(row, 2);
  const quickStart = String(cell.value ?? "");
  const quickFormulaText = quickStart.replace(/"/g, '""');
  const insightFormula = kind === "credit"
    ? '"COLLECTION PRIORITY  |  "&TEXT(SUMIFS(\'Credit Ledger\'!$H$5:$H$500,\'Credit Ledger\'!$I$5:$I$500,">0"),"₹#,##0")&" overdue across "&COUNTIFS(\'Credit Ledger\'!$I$5:$I$500,">0",\'Credit Ledger\'!$H$5:$H$500,">0")&" open invoices  •  "&COUNTIF(\'Customer Directory\'!$K$5:$K$124,"OVER LIMIT")&" customers over credit limit"'
    : '"MONTHLY COMMITMENT  |  "&TEXT(SUM(\'Loan Portfolio\'!$F$5:$F$10)+SUM(\'Loan Portfolio\'!$G$5:$G$10),"₹#,##0")&" estimated EMI + planned extra payments  •  "&COUNTIF(\'Loan Portfolio\'!$A$5:$A$10,"?*")&" active loans"';
  cell.value = {
    formula: `"${quickFormulaText}"&CHAR(10)&` + insightFormula,
    result: quickStart + (kind === "credit"
      ? "\\nCOLLECTION PRIORITY  |  Review overdue invoices and customers above their credit limit."
      : "\\nMONTHLY COMMITMENT  |  Estimated standard EMI plus planned extra monthly payments."),
  };
  cell.font = { name: "Aptos", size: 9, bold: true, color: { argb: PALETTE.forest } };
  cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: PALETTE.mint } };
  cell.alignment = { vertical: "middle", horizontal: "left", wrapText: true, indent: 1 };
  ws.getRow(row).height = 34;
  ws.getRow(row + 1).height = 24;
}

async function enhance(file: string) {
  const filePath = path.join(DIR, file);
  if (!fs.existsSync(filePath)) throw new Error(`Missing workbook: ${filePath}`);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(filePath);
  const dashboard = wb.worksheets.find((ws) => /dashboard/i.test(ws.name));
  if (!dashboard) throw new Error(`${file}: dashboard worksheet missing`);

  dashboard.views = [{ showGridLines: false, zoomScale: 85, zoomScaleNormal: 100 }];
  dashboard.properties.tabColor = PALETTE.emerald;
  dashboard.pageSetup = {
    ...dashboard.pageSetup, orientation: "landscape", fitToPage: true,
    fitToWidth: 1, fitToHeight: 1, paperSize: 9,
    margins: { left: 0.25, right: 0.25, top: 0.35, bottom: 0.35, header: 0.15, footer: 0.15 },
  };
  dashboard.headerFooter = {
    oddHeader: '&C&"Aptos,Bold"NEATGRID  |  PRO BUSINESS DASHBOARD',
    oddFooter: "&LPrivate business workbook&RPage &P of &N",
  };
  addDashboardQuickGuide(dashboard, file);
  if (file === "pro-daily-sales-stock-tracker.xlsx") addDateRangeKpiFilters(dashboard, "sales");
  if (file === "pro-business-expense-gst-tracker.xlsx") addDateRangeKpiFilters(dashboard, "expense");
  if (file === "pro-customer-credit-aging-ledger.xlsx") addPortfolioInsightStrip(dashboard, "credit");
  if (file === "pro-multi-loan-emi-planner.xlsx") addPortfolioInsightStrip(dashboard, "loan");

  for (const ws of wb.worksheets) {
    if (ws.name === "Start Here" || /dashboard/i.test(ws.name)) continue;
    addTableFilter(ws);
    addStatusFormatting(ws);
    setInputLegend(ws);
    ws.properties.tabColor = /summary|report|portfolio/i.test(ws.name) ? "FF0EA5A4" : "FF94A3B8";
    for (let col = 1; col <= ws.columnCount; col++) {
      const column = ws.getColumn(col);
      if (!column.width || column.width < 10) column.width = 12;
    }
  }

  wb.calcProperties = { fullCalcOnLoad: true, forceFullCalc: true, calcMode: "auto" };
  await wb.xlsx.writeFile(filePath);
  console.log(`Enhanced dashboard usability: ${file}`);
}

for (const file of FILES) await enhance(file);
