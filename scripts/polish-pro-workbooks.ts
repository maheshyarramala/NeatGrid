import fs from "node:fs";
import path from "node:path";
import ExcelJS from "exceljs";

const ROOT = process.cwd();
const MASTER_DIR = path.join(ROOT, "master-sheets");
const FILES = [
  "pro-daily-sales-stock-tracker.xlsx",
  "pro-customer-credit-aging-ledger.xlsx",
  "pro-multi-loan-emi-planner.xlsx",
  "pro-business-expense-gst-tracker.xlsx",
];

const C = {
  forest: "FF064E3B",
  emerald: "FF059669",
  mint: "FFD1FAE5",
  canvas: "FFF3F7F5",
  ink: "FF172B25",
  muted: "FF64756E",
  white: "FFFFFFFF",
  border: "FFDCE8E1",
  input: "FFEAF4FF",
  formula: "FFF8FAFC",
  amber: "FFFFF3CD",
};

const PRODUCT_GUIDES: Record<string, { title: string; purpose: string; steps: string[] }> = {
  "pro-daily-sales-stock-tracker.xlsx": {
    title: "Daily Sales & Stock Control",
    purpose: "Track sales, stock movements, purchases and shop performance in one workbook.",
    steps: ["Review the Dashboard first.", "Add or update products in Inventory & Stock.", "Enter each transaction in Daily Sales.", "Record restocks and operating costs in Purchases & Expenses."],
  },
  "pro-customer-credit-aging-ledger.xlsx": {
    title: "Customer Credit & Aging Ledger",
    purpose: "Record customer credit, collections and outstanding balances with aging visibility.",
    steps: ["Review the AR Dashboard.", "Add customers in Customer Directory.", "Record each credit transaction in Credit Ledger.", "Record every receipt in Collection History and select its payment mode."],
  },
  "pro-multi-loan-emi-planner.xlsx": {
    title: "Multi-Loan & Prepayment Planner",
    purpose: "Compare loan obligations, monitor repayment schedules and understand prepayment impact.",
    steps: ["Review the Executive Dashboard.", "Enter loan details in the loan input/portfolio area.", "Review each generated loan schedule.", "Record actual payments and extra prepayments in Payment History."],
  },
  "pro-business-expense-gst-tracker.xlsx": {
    title: "Business Expense & Tax Category Tracker",
    purpose: "Organize business spending, category budgets and GST-related records.",
    steps: ["Review the Dashboard.", "Set category budgets and business preferences where provided.", "Enter each expense in Expense Log.", "Review monthly totals and GST summaries; confirm tax treatment with your accountant."],
  },
};

function styleCell(cell: ExcelJS.Cell, options: { fill?: string; color?: string; bold?: boolean; size?: number } = {}) {
  cell.font = { name: "Aptos", size: options.size ?? 10, bold: options.bold ?? false, color: { argb: options.color ?? C.ink } };
  if (options.fill) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: options.fill } };
  cell.alignment = { vertical: "middle", wrapText: true };
}

async function polish(file: string) {
  const filePath = path.join(MASTER_DIR, file);
  if (!fs.existsSync(filePath)) throw new Error(`Missing generated workbook: ${filePath}`);

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  const guide = PRODUCT_GUIDES[file];
  workbook.creator = "NeatGrid";
  workbook.company = "NeatGrid";
  workbook.subject = guide.title;
  workbook.description = `${guide.title} — premium, formula-driven business spreadsheet`;
  workbook.calcProperties = { fullCalcOnLoad: true, forceFullCalc: true, calcMode: "auto" };

  const dashboard = workbook.worksheets.find((ws) => /dashboard/i.test(ws.name));
  if (!dashboard) throw new Error(`No dashboard sheet found in ${file}`);

  // Keep the existing dashboard layout and chart anchors intact; only improve viewing defaults.
  dashboard.views = [{ showGridLines: false, zoomScale: 85, zoomScaleNormal: 100, state: "normal" }];
  dashboard.properties.tabColor = C.emerald;
  dashboard.pageSetup = { ...dashboard.pageSetup, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 1, paperSize: 9, margins: { left: 0.25, right: 0.25, top: 0.4, bottom: 0.4, header: 0.15, footer: 0.15 } };
  dashboard.headerFooter = { oddHeader: "&C&"Aptos,Bold"NeatGrid | ${guide.title}", oddFooter: "&LConfidential workbook&RPage &P of &N" };

  const welcome = workbook.getWorksheet("Start Here") ?? workbook.addWorksheet("Start Here");
  welcome.position = 1;
  welcome.properties.tabColor = C.forest;
  welcome.views = [{ showGridLines: false, zoomScale: 95 }];
  welcome.columns = [{ width: 4 }, { width: 34 }, { width: 78 }, { width: 4 }];
  welcome.getRow(1).height = 12;
  welcome.mergeCells("B2:C3");
  welcome.getCell("B2").value = "NEATGRID  /  PRO WORKBOOK";
  styleCell(welcome.getCell("B2"), { fill: C.forest, color: C.white, bold: true, size: 19 });
  welcome.getCell("B2").alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  welcome.getRow(2).height = 30;
  welcome.getRow(3).height = 22;
  welcome.mergeCells("B4:C4");
  welcome.getCell("B4").value = guide.title;
  styleCell(welcome.getCell("B4"), { fill: C.emerald, color: C.white, bold: true, size: 14 });
  welcome.getCell("B4").alignment = { vertical: "middle", indent: 1 };
  welcome.getRow(4).height = 30;
  welcome.mergeCells("B6:C7");
  welcome.getCell("B6").value = guide.purpose;
  styleCell(welcome.getCell("B6"), { fill: C.canvas, color: C.ink, size: 12 });
  welcome.getCell("B6").alignment = { vertical: "middle", wrapText: true, indent: 1 };
  welcome.getRow(6).height = 28;
  welcome.getRow(7).height = 22;

  welcome.getCell("B9").value = "GET STARTED";
  styleCell(welcome.getCell("B9"), { fill: C.forest, color: C.white, bold: true, size: 11 });
  welcome.getCell("C9").value = "Follow these steps in order";
  styleCell(welcome.getCell("C9"), { fill: C.forest, color: C.white, bold: true, size: 11 });
  welcome.getRow(9).height = 24;
  guide.steps.forEach((step, index) => {
    const row = 10 + index;
    welcome.getCell(`B${row}`).value = index + 1;
    styleCell(welcome.getCell(`B${row}`), { fill: C.mint, color: C.forest, bold: true, size: 12 });
    welcome.getCell(`B${row}`).alignment = { vertical: "middle", horizontal: "center" };
    welcome.getCell(`C${row}`).value = step;
    styleCell(welcome.getCell(`C${row}`), { fill: C.white, color: C.ink, size: 10 });
    welcome.getRow(row).height = 30;
  });

  const navRow = 16;
  welcome.getCell(`B${navRow}`).value = "WORKSHEET NAVIGATION";
  styleCell(welcome.getCell(`B${navRow}`), { fill: C.forest, color: C.white, bold: true });
  welcome.mergeCells(`B${navRow}:C${navRow}`);
  welcome.getRow(navRow).height = 24;
  let row = navRow + 1;
  for (const sheet of workbook.worksheets) {
    if (sheet.name === "Start Here") continue;
    const cell = welcome.getCell(`B${row}`);
    cell.value = { text: sheet.name, hyperlink: `#'${sheet.name.replace(/'/g, "''")}'!A1` };
    styleCell(cell, { fill: sheet.name === dashboard.name ? C.mint : C.white, color: C.forest, bold: true });
    cell.font = { name: "Aptos", size: 10, bold: true, underline: true, color: { argb: C.forest } };
    welcome.mergeCells(`B${row}:C${row}`);
    welcome.getRow(row).height = 23;
    row++;
  }

  row += 1;
  welcome.mergeCells(`B${row}:C${row + 1}`);
  welcome.getCell(`B${row}`).value = "CELL COLOR KEY  |  Light blue = enter or edit your data. White / grey = calculated or reference cells. Do not overwrite formula cells. Use Excel desktop for the most consistent chart rendering; Google Sheets may render some native chart styles differently.";
  styleCell(welcome.getCell(`B${row}`), { fill: C.input, color: C.ink, size: 10 });
  welcome.getCell(`B${row}`).alignment = { vertical: "middle", wrapText: true, indent: 1 };
  welcome.getRow(row).height = 34;
  welcome.getRow(row + 1).height = 28;

  // Color-code worksheet tabs by role without changing formulas, validations or chart references.
  for (const ws of workbook.worksheets) {
    if (ws.name === "Start Here") continue;
    if (/dashboard/i.test(ws.name)) ws.properties.tabColor = C.emerald;
    else if (/instruction|read me|guide/i.test(ws.name)) ws.properties.tabColor = "FF0F766E";
    else if (/summary|report|portfolio/i.test(ws.name)) ws.properties.tabColor = "FF0EA5A4";
    else ws.properties.tabColor = "FF94A3B8";
    if (!/dashboard/i.test(ws.name) && ws.views.length === 0) ws.views = [{ showGridLines: false, zoomScale: 95 }];
  }

  workbook.views = [{ x: 0, y: 0, width: 18000, height: 9000, firstSheet: 0, activeTab: workbook.worksheets.findIndex((ws) => ws.name === dashboard.name) }];
  await workbook.xlsx.writeFile(filePath);
  console.log(`Polished ${file}`);
}

for (const file of FILES) await polish(file);
