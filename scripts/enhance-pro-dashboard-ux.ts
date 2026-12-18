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
  const row = Math.min(Math.max(ws.rowCount + 1, 49), 55);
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
