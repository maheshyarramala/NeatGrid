import fs from "node:fs";
import path from "node:path";
import ExcelJS from "exceljs";

const OUTPUT_DIR = path.resolve(process.cwd(), "master-sheets");

// NeatGrid clean color palette (ARGB hex)
const COLORS = {
  indigo: "FF635BFF",
  indigoSoft: "FFEEF2FF",
  navy: "FF0F172A",
  slateBg: "FFF8FAFC",
  border: "FFCBD5E1",
  borderLight: "FFE2E8F0",
  textDark: "FF0F172A",
  textMuted: "FF475569",
  white: "FFFFFFFF",
  greenSoft: "FFDCFCE7",
  greenText: "FF166534",
  amberSoft: "FFFEF3C7",
  amberText: "FF92400E",
  redSoft: "FFFEE2E2",
  redText: "FF991B1B",
  inputBg: "FFF0F9FF", // soft sky tint indicating editable input cells
};

const BORDER_THIN: Partial<ExcelJS.Borders> = {
  top: { style: "thin", color: { argb: COLORS.borderLight } },
  left: { style: "thin", color: { argb: COLORS.borderLight } },
  bottom: { style: "thin", color: { argb: COLORS.borderLight } },
  right: { style: "thin", color: { argb: COLORS.borderLight } },
};

const INR_FMT = "₹#,##0.00";
const INT_FMT = "#,##0";
const PCT_FMT = "0.0%";
const DATE_FMT = "yyyy-mm-dd";

function styleTitleBanner(
  ws: ExcelJS.Worksheet,
  title: string,
  subtitle: string,
  lastColLetter: string
) {
  ws.mergeCells(`A1:${lastColLetter}1`);
  const titleCell = ws.getCell("A1");
  titleCell.value = title;
  titleCell.font = { name: "Calibri", size: 16, bold: true, color: { argb: COLORS.white } };
  titleCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.navy } };
  titleCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  ws.getRow(1).height = 32;

  ws.mergeCells(`A2:${lastColLetter}2`);
  const subCell = ws.getCell("A2");
  subCell.value = subtitle;
  subCell.font = { name: "Calibri", size: 10, italic: true, color: { argb: COLORS.textMuted } };
  subCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.indigoSoft } };
  subCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  ws.getRow(2).height = 22;
}

function styleTableHeader(row: ExcelJS.Row, colCount: number) {
  row.height = 26;
  for (let c = 1; c <= colCount; c++) {
    const cell = row.getCell(c);
    cell.font = { name: "Calibri", size: 10, bold: true, color: { argb: COLORS.white } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.indigo } };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = BORDER_THIN;
  }
}

function styleDataCell(
  cell: ExcelJS.Cell,
  options?: { numFmt?: string; isInput?: boolean; align?: "left" | "center" | "right"; bold?: boolean }
) {
  cell.font = {
    name: "Calibri",
    size: 10,
    bold: Boolean(options?.bold),
    color: { argb: COLORS.textDark },
  };
  if (options?.isInput) {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.inputBg } };
  }
  cell.border = BORDER_THIN;
  cell.alignment = {
    vertical: "middle",
    horizontal: options?.align ?? "left",
  };
  if (options?.numFmt) {
    cell.numFmt = options.numFmt;
  }
}

function styleKpiCard(
  ws: ExcelJS.Worksheet,
  colStart: string,
  colEnd: string,
  rowLabel: number,
  rowVal: number,
  label: string,
  formulaOrVal: string | number | ExcelJS.CellFormulaValue,
  numFmt = INR_FMT
) {
  ws.mergeCells(`${colStart}${rowLabel}:${colEnd}${rowLabel}`);
  ws.mergeCells(`${colStart}${rowVal}:${colEnd}${rowVal}`);

  const lbl = ws.getCell(`${colStart}${rowLabel}`);
  lbl.value = label;
  lbl.font = { name: "Calibri", size: 9, bold: true, color: { argb: COLORS.textMuted } };
  lbl.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.slateBg } };
  lbl.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  lbl.border = { top: { style: "thin", color: { argb: COLORS.border } }, left: { style: "thin", color: { argb: COLORS.border } }, right: { style: "thin", color: { argb: COLORS.border } } };

  const val = ws.getCell(`${colStart}${rowVal}`);
  val.value = formulaOrVal;
  val.font = { name: "Calibri", size: 14, bold: true, color: { argb: COLORS.navy } };
  val.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.white } };
  val.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  val.numFmt = numFmt;
  val.border = { bottom: { style: "thin", color: { argb: COLORS.border } }, left: { style: "thin", color: { argb: COLORS.border } }, right: { style: "thin", color: { argb: COLORS.border } } };
}

function addInstructionsSheet(
  wb: ExcelJS.Workbook,
  workbookTitle: string,
  steps: Array<[string, string]>
) {
  const ws = wb.addWorksheet("Instructions");
  ws.views = [{ showGridLines: true }];
  styleTitleBanner(
    ws,
    `${workbookTitle} — Setup & Usage Guide`,
    "Compatible with Microsoft Excel (.xlsx) and Google Sheets (File -> Import -> Upload).",
    "C"
  );

  ws.getColumn(1).width = 8;
  ws.getColumn(2).width = 30;
  ws.getColumn(3).width = 85;

  styleTableHeader(ws.getRow(4), 3);
  ws.getRow(4).getCell(1).value = "Step";
  ws.getRow(4).getCell(2).value = "Section";
  ws.getRow(4).getCell(3).value = "How to Customize & Use";

  steps.forEach(([section, detail], idx) => {
    const r = ws.getRow(5 + idx);
    r.height = 36;
    r.getCell(1).value = idx + 1;
    r.getCell(2).value = section;
    r.getCell(3).value = detail;
    styleDataCell(r.getCell(1), { align: "center", bold: true });
    styleDataCell(r.getCell(2), { bold: true });
    styleDataCell(r.getCell(3));
    r.getCell(3).alignment = { vertical: "middle", horizontal: "left", wrapText: true };
  });
}

// ============================================================================
// 1. PRO DAILY SALES & STOCK CONTROL SHEET
// ============================================================================
async function buildProSalesInventoryWorkbook(): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "NeatGrid";
  wb.created = new Date("2026-12-17T00:00:00Z");

  // 1) Dashboard
  const dash = wb.addWorksheet("Dashboard", { properties: { tabColor: { argb: COLORS.indigo } } });
  dash.views = [{ showGridLines: true }];
  styleTitleBanner(
    dash,
    { formula: 'Settings!B4 & " — Sales & Stock Control Dashboard"' } as unknown as string,
    "Live totals calculated from Daily Sales, Inventory & Stock, and Purchases & Expenses.",
    "H"
  );
  dash.getCell("A1").value = { formula: 'Settings!B4 & " — Sales & Stock Control Dashboard"' };

  dash.getRow(4).height = 20;
  dash.getRow(5).height = 28;
  dash.getRow(7).height = 20;
  dash.getRow(8).height = 28;

  styleKpiCard(dash, "A", "B", 4, 5, "TOTAL SALES REVENUE", { formula: "SUM('Daily Sales'!I5:I500)" });
  styleKpiCard(dash, "C", "D", 4, 5, "CASH SALES", { formula: 'SUMIFS(\'Daily Sales\'!I5:I500,\'Daily Sales\'!F5:F500,"Cash")' });
  styleKpiCard(dash, "E", "F", 4, 5, "UPI SALES", { formula: 'SUMIFS(\'Daily Sales\'!I5:I500,\'Daily Sales\'!F5:F500,"UPI")' });
  styleKpiCard(dash, "G", "H", 4, 5, "CARD & BANK SALES", { formula: 'SUMIFS(\'Daily Sales\'!I5:I500,\'Daily Sales\'!F5:F500,"Card")+SUMIFS(\'Daily Sales\'!I5:I500,\'Daily Sales\'!F5:F500,"Bank Transfer")' });

  styleKpiCard(dash, "A", "B", 7, 8, "TOTAL EXPENSES & RESTOCK", { formula: "SUM('Purchases & Expenses'!H5:H500)" });
  styleKpiCard(dash, "C", "D", 7, 8, "NET OPERATING CASH FLOW", { formula: "A5-A8" });
  styleKpiCard(dash, "E", "F", 7, 8, "INVENTORY COST VALUE", { formula: "SUM('Inventory & Stock'!L5:L300)" });
  styleKpiCard(dash, "G", "H", 7, 8, "LOW / OUT OF STOCK SKUS", { formula: 'COUNTIF(\'Inventory & Stock\'!K5:K300,"Low Stock")+COUNTIF(\'Inventory & Stock\'!K5:K300,"Out of Stock")' }, INT_FMT);

  // Payment Mix + Year Month Rollup
  dash.getCell("A10").value = "12-Month Sales, Expenses & Net Cash Flow Summary (2026)";
  dash.getCell("A10").font = { name: "Calibri", size: 12, bold: true, color: { argb: COLORS.navy } };

  styleTableHeader(dash.getRow(11), 6);
  ["Month Start", "Month", "Total Sales", "Stock Purchases", "Shop Expenses", "Net Cash Flow"].forEach(
    (h, idx) => (dash.getRow(11).getCell(idx + 1).value = h)
  );

  for (let m = 0; m < 12; m++) {
    const rIdx = 12 + m;
    const row = dash.getRow(rIdx);
    row.height = 21;
    const dt = new Date(Date.UTC(2026, m, 1));
    row.getCell(1).value = dt;
    row.getCell(2).value = { formula: `TEXT(A${rIdx},"mmm yyyy")` };
    row.getCell(3).value = {
      formula: `SUMIFS('Daily Sales'!$I$5:$I$500,'Daily Sales'!$A$5:$A$500,">="&A${rIdx},'Daily Sales'!$A$5:$A$500,"<="&EOMONTH(A${rIdx},0))`,
    };
    row.getCell(4).value = {
      formula: `SUMIFS('Purchases & Expenses'!$H$5:$H$500,'Purchases & Expenses'!$B$5:$B$500,"Stock Restock",'Purchases & Expenses'!$A$5:$A$500,">="&A${rIdx},'Purchases & Expenses'!$A$5:$A$500,"<="&EOMONTH(A${rIdx},0))`,
    };
    row.getCell(5).value = {
      formula: `SUMIFS('Purchases & Expenses'!$H$5:$H$500,'Purchases & Expenses'!$B$5:$B$500,"Shop Expense",'Purchases & Expenses'!$A$5:$A$500,">="&A${rIdx},'Purchases & Expenses'!$A$5:$A$500,"<="&EOMONTH(A${rIdx},0))`,
    };
    row.getCell(6).value = { formula: `C${rIdx}-D${rIdx}-E${rIdx}` };

    styleDataCell(row.getCell(1), { numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(2), { bold: true });
    styleDataCell(row.getCell(3), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(4), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(5), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(6), { numFmt: INR_FMT, align: "right", bold: true });
  }

  for (let c = 1; c <= 8; c++) dash.getColumn(c).width = 18;

  // 2) Settings
  const settings = wb.addWorksheet("Settings");
  styleTitleBanner(
    settings,
    "Business Settings & Customization",
    "Update the light-blue cells below with your customer's shop name, currency & categories.",
    "C"
  );
  settings.getColumn(1).width = 28;
  settings.getColumn(2).width = 36;
  settings.getColumn(3).width = 45;

  styleTableHeader(settings.getRow(3), 3);
  settings.getRow(3).getCell(1).value = "Setting";
  settings.getRow(3).getCell(2).value = "Value (Editable)";
  settings.getRow(3).getCell(3).value = "Notes";

  const settingRows: Array<[string, string, string]> = [
    ["Business / Shop Name", "My Retail Store", "Automatically updates the Dashboard title"],
    ["Owner Phone / WhatsApp", "+91 82477 97778", "Printed reference for receipts or staff"],
    ["Default Low-Stock Alert", "5", "Suggested minimum reorder level"],
    ["Tax / GST Reference %", "5%", "Informational column for invoices"],
  ];
  settingRows.forEach(([k, v, n], idx) => {
    const r = settings.getRow(4 + idx);
    r.height = 22;
    r.getCell(1).value = k;
    r.getCell(2).value = v;
    r.getCell(3).value = n;
    styleDataCell(r.getCell(1), { bold: true });
    styleDataCell(r.getCell(2), { isInput: true });
    styleDataCell(r.getCell(3));
  });

  // 3) Inventory & Stock
  const inv = wb.addWorksheet("Inventory & Stock");
  inv.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(
    inv,
    "Inventory & SKU Stock Control",
    "Current Stock = Opening + Received - Sold. Edit SKU, names, costs, and opening counts in blue cells.",
    "M"
  );

  styleTableHeader(inv.getRow(4), 13);
  [
    "SKU",
    "Product Name",
    "Category",
    "Unit Cost",
    "Selling Price",
    "Opening Stock",
    "Received (+)",
    "Sold (-)",
    "Current Stock",
    "Reorder Alert",
    "Stock Status",
    "Cost Value",
    "Selling Value",
  ].forEach((h, i) => (inv.getRow(4).getCell(i + 1).value = h));

  const sampleSkus = [
    ["GR-101", "Basmati Rice 5kg", "Groceries", 410, 520, 20, 5],
    ["GR-102", "Refined Sunflower Oil 1L", "Groceries", 132, 165, 30, 8],
    ["BV-201", "Premium Assam Tea 500g", "Beverages", 185, 240, 12, 5],
    ["HH-301", "Liquid Dishwash 750ml", "Household", 92, 130, 10, 5],
    ["SN-401", "Roasted Almonds 250g", "Snacks", 210, 285, 8, 4],
  ];

  for (let i = 0; i < 100; i++) {
    const rIdx = 5 + i;
    const row = inv.getRow(rIdx);
    row.height = 20;
    const s = sampleSkus[i];
    if (s) {
      row.getCell(1).value = s[0];
      row.getCell(2).value = s[1];
      row.getCell(3).value = s[2];
      row.getCell(4).value = s[3];
      row.getCell(5).value = s[4];
      row.getCell(6).value = s[5];
      row.getCell(10).value = s[6];
    }
    row.getCell(7).value = {
      formula: `IF(A${rIdx}="",0,SUMIFS('Purchases & Expenses'!$D$5:$D$500,'Purchases & Expenses'!$C$5:$C$500,A${rIdx},'Purchases & Expenses'!$B$5:$B$500,"Stock Restock"))`,
    };
    row.getCell(8).value = {
      formula: `IF(A${rIdx}="",0,SUMIFS('Daily Sales'!$E$5:$E$500,'Daily Sales'!$C$5:$C$500,A${rIdx}))`,
    };
    row.getCell(9).value = { formula: `IF(A${rIdx}="","",F${rIdx}+G${rIdx}-H${rIdx})` };
    row.getCell(11).value = {
      formula: `IF(A${rIdx}="","",IF(I${rIdx}<=0,"Out of Stock",IF(I${rIdx}<=J${rIdx},"Low Stock","In Stock")))`,
    };
    row.getCell(12).value = { formula: `IF(A${rIdx}="",0,I${rIdx}*D${rIdx})` };
    row.getCell(13).value = { formula: `IF(A${rIdx}="",0,I${rIdx}*E${rIdx})` };

    styleDataCell(row.getCell(1), { isInput: true, align: "center" });
    styleDataCell(row.getCell(2), { isInput: true });
    styleDataCell(row.getCell(3), { isInput: true });
    styleDataCell(row.getCell(4), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(5), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(6), { isInput: true, numFmt: INT_FMT, align: "right" });
    styleDataCell(row.getCell(7), { numFmt: INT_FMT, align: "right" });
    styleDataCell(row.getCell(8), { numFmt: INT_FMT, align: "right" });
    styleDataCell(row.getCell(9), { numFmt: INT_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(10), { isInput: true, numFmt: INT_FMT, align: "right" });
    styleDataCell(row.getCell(11), { align: "center", bold: true });
    styleDataCell(row.getCell(12), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(13), { numFmt: INR_FMT, align: "right" });
  }

  inv.addConditionalFormatting({
    ref: "K5:K104",
    rules: [
      {
        type: "cellIs",
        operator: "equal",
        formulae: ['"Out of Stock"'],
        priority: 1,
        style: { fill: { type: "pattern", pattern: "solid", bgColor: { argb: COLORS.redSoft } }, font: { color: { argb: COLORS.redText }, bold: true } },
      },
      {
        type: "cellIs",
        operator: "equal",
        formulae: ['"Low Stock"'],
        priority: 2,
        style: { fill: { type: "pattern", pattern: "solid", bgColor: { argb: COLORS.amberSoft } }, font: { color: { argb: COLORS.amberText }, bold: true } },
      },
      {
        type: "cellIs",
        operator: "equal",
        formulae: ['"In Stock"'],
        priority: 3,
        style: { fill: { type: "pattern", pattern: "solid", bgColor: { argb: COLORS.greenSoft } }, font: { color: { argb: COLORS.greenText }, bold: true } },
      },
    ],
  });
  [12, 28, 15, 14, 14, 14, 13, 12, 14, 13, 15, 15, 15].forEach((w, i) => (inv.getColumn(i + 1).width = w));

  // 4) Daily Sales
  const sales = wb.addWorksheet("Daily Sales");
  sales.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(
    sales,
    "Daily Sales Entry & Counter Reconciliation",
    "Select SKU from dropdown (or leave blank for general counter sales). Qty Sold deducts automatically from Inventory.",
    "J"
  );

  styleTableHeader(sales.getRow(4), 10);
  [
    "Date",
    "Bill / Ref",
    "SKU",
    "Product Name",
    "Qty Sold",
    "Payment Method",
    "Gross Sale",
    "Discount",
    "Net Sale",
    "Notes",
  ].forEach((h, i) => (sales.getRow(4).getCell(i + 1).value = h));

  const sampleSales: Array<[Date, string, string, number, string, number, number, string]> = [
    [new Date("2026-12-10"), "INV-1001", "GR-101", 4, "UPI", 2080, 0, "Morning counter bills"],
    [new Date("2026-12-11"), "INV-1002", "GR-102", 6, "Cash", 990, 20, "Walk-in retail"],
    [new Date("2026-12-12"), "INV-1003", "BV-201", 8, "UPI", 1920, 0, "Bulk office pantry order"],
    [new Date("2026-12-13"), "INV-1004", "HH-301", 7, "Card", 910, 0, "Weekend basket"],
    [new Date("2026-12-14"), "INV-1005", "SN-401", 5, "Cash", 1425, 25, "Festive snack packs"],
  ];

  for (let i = 0; i < 200; i++) {
    const rIdx = 5 + i;
    const row = sales.getRow(rIdx);
    row.height = 20;
    const s = sampleSales[i];
    if (s) {
      row.getCell(1).value = s[0];
      row.getCell(2).value = s[1];
      row.getCell(3).value = s[2];
      row.getCell(5).value = s[3];
      row.getCell(6).value = s[4];
      row.getCell(7).value = s[5];
      row.getCell(8).value = s[6];
      row.getCell(10).value = s[7];
    }
    row.getCell(4).value = {
      formula: `IF(C${rIdx}="","",IFERROR(INDEX('Inventory & Stock'!$B$5:$B$104,MATCH(C${rIdx},'Inventory & Stock'!$A$5:$A$104,0)),"General Counter Sale"))`,
    };
    row.getCell(9).value = { formula: `IF(G${rIdx}="",0,MAX(0,G${rIdx}-H${rIdx}))` };

    row.getCell(3).dataValidation = { type: "list", allowBlank: true, formulae: ["='Inventory & Stock'!$A$5:$A$104"] };
    row.getCell(6).dataValidation = { type: "list", allowBlank: true, formulae: ['"Cash,UPI,Card,Bank Transfer"'] };

    styleDataCell(row.getCell(1), { isInput: true, numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(2), { isInput: true, align: "center" });
    styleDataCell(row.getCell(3), { isInput: true, align: "center" });
    styleDataCell(row.getCell(4));
    styleDataCell(row.getCell(5), { isInput: true, numFmt: INT_FMT, align: "right" });
    styleDataCell(row.getCell(6), { isInput: true, align: "center" });
    styleDataCell(row.getCell(7), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(8), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(9), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(10), { isInput: true });
  }
  [14, 13, 12, 26, 11, 16, 14, 12, 14, 28].forEach((w, i) => (sales.getColumn(i + 1).width = w));

  // 5) Purchases & Expenses
  const exp = wb.addWorksheet("Purchases & Expenses");
  exp.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(
    exp,
    "Stock Purchases & Shop Expense Ledger",
    "Use Type = 'Stock Restock' with an SKU to add Inventory units automatically, or 'Shop Expense' for rent, bills & salary.",
    "I"
  );

  styleTableHeader(exp.getRow(4), 9);
  [
    "Date",
    "Entry Type",
    "SKU (If Restock)",
    "Qty Received",
    "Supplier / Payee",
    "Category",
    "Payment Mode",
    "Amount",
    "Notes",
  ].forEach((h, i) => (exp.getRow(4).getCell(i + 1).value = h));

  const samplePurchases: Array<[Date, string, string, number, string, string, string, number, string]> = [
    [new Date("2026-12-08"), "Stock Restock", "GR-101", 10, "Metro Wholesale", "Groceries", "Bank Transfer", 4100, "Fresh rice sacks"],
    [new Date("2026-12-09"), "Stock Restock", "BV-201", 6, "Tea Depot", "Beverages", "UPI", 1110, "Assam packs"],
    [new Date("2026-12-10"), "Shop Expense", "", 0, "MSEB Power", "Electricity & Utilities", "UPI", 1850, "Shop meter bill"],
    [new Date("2026-12-12"), "Shop Expense", "", 0, "Shop Owner", "Rent & Maintenance", "Bank Transfer", 8500, "Monthly shop rent"],
  ];

  for (let i = 0; i < 200; i++) {
    const rIdx = 5 + i;
    const row = exp.getRow(rIdx);
    row.height = 20;
    const s = samplePurchases[i];
    if (s) {
      row.getCell(1).value = s[0];
      row.getCell(2).value = s[1];
      row.getCell(3).value = s[2];
      row.getCell(4).value = s[3];
      row.getCell(5).value = s[4];
      row.getCell(6).value = s[5];
      row.getCell(7).value = s[6];
      row.getCell(8).value = s[7];
      row.getCell(9).value = s[8];
    }
    row.getCell(2).dataValidation = { type: "list", allowBlank: true, formulae: ['"Stock Restock,Shop Expense"'] };
    row.getCell(3).dataValidation = { type: "list", allowBlank: true, formulae: ["='Inventory & Stock'!$A$5:$A$104"] };
    row.getCell(7).dataValidation = { type: "list", allowBlank: true, formulae: ['"Cash,UPI,Card,Bank Transfer"'] };

    styleDataCell(row.getCell(1), { isInput: true, numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(2), { isInput: true, align: "center" });
    styleDataCell(row.getCell(3), { isInput: true, align: "center" });
    styleDataCell(row.getCell(4), { isInput: true, numFmt: INT_FMT, align: "right" });
    styleDataCell(row.getCell(5), { isInput: true });
    styleDataCell(row.getCell(6), { isInput: true });
    styleDataCell(row.getCell(7), { isInput: true, align: "center" });
    styleDataCell(row.getCell(8), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(9), { isInput: true });
  }
  [14, 16, 15, 13, 22, 20, 15, 14, 28].forEach((w, i) => (exp.getColumn(i + 1).width = w));

  addInstructionsSheet(wb, "Pro Daily Sales & Stock Control Sheet", [
    ["Customize Branding", "Open the Settings tab and type your shop name and phone number in the light-blue cells."],
    ["Add Your Products", "Open Inventory & Stock and replace the 5 sample SKUs with your real products, unit costs, selling prices, and opening quantities."],
    ["Record Daily Sales", "In Daily Sales, pick the SKU from the dropdown (or leave blank), enter Qty Sold, Payment Mode, and Gross Sale. Inventory updates automatically."],
    ["Restock & Expenses", "In Purchases & Expenses, choose 'Stock Restock' with an SKU to add stock units, or 'Shop Expense' for rent, bills, and salaries."],
    ["Google Sheets Import", "In Google Sheets, click File -> Import -> Upload, choose this .xlsx file, and share a /copy link if delivering to a client."],
  ]);

  await wb.xlsx.writeFile(path.join(OUTPUT_DIR, "pro-daily-sales-stock-tracker.xlsx"));
}

// ============================================================================
// 2. PRO CUSTOMER CREDIT & AGING LEDGER
// ============================================================================
async function buildProCustomerCreditWorkbook(): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "NeatGrid";
  wb.created = new Date("2026-12-17T00:00:00Z");

  // 1) AR Dashboard
  const dash = wb.addWorksheet("AR Dashboard", { properties: { tabColor: { argb: COLORS.indigo } } });
  dash.views = [{ showGridLines: true }];
  styleTitleBanner(
    dash,
    "Customer Credit, Overdue Aging & Collection Dashboard",
    "Tracks total udhaar issued, partial collections, overdue aging buckets, and credit limit alerts.",
    "H"
  );

  dash.getRow(4).height = 20;
  dash.getRow(5).height = 28;
  dash.getRow(7).height = 20;
  dash.getRow(8).height = 28;

  styleKpiCard(dash, "A", "B", 4, 5, "TOTAL CREDIT ISSUED", { formula: "SUM('Credit Ledger'!F5:F500)" });
  styleKpiCard(dash, "C", "D", 4, 5, "TOTAL COLLECTED", { formula: "SUM('Credit Ledger'!G5:G500)" });
  styleKpiCard(dash, "E", "F", 4, 5, "OUTSTANDING RECEIVABLES", { formula: "SUM('Credit Ledger'!H5:H500)" });
  styleKpiCard(dash, "G", "H", 4, 5, "OVERDUE BALANCE (>0 DAYS)", { formula: "SUMIFS('Credit Ledger'!H5:H500,'Credit Ledger'!I5:I500,\">0\")" });

  styleKpiCard(dash, "A", "B", 7, 8, "CUSTOMERS WITH DUES", { formula: 'COUNTIF(\'Customer Directory\'!H5:H200,">0")' }, INT_FMT);
  styleKpiCard(dash, "C", "D", 7, 8, "CUSTOMERS OVER LIMIT", { formula: 'COUNTIF(\'Customer Directory\'!K5:K200,"OVER LIMIT")' }, INT_FMT);
  styleKpiCard(dash, "E", "F", 7, 8, "AS-OF REFERENCE DATE", { formula: "TODAY()" }, DATE_FMT);
  styleKpiCard(dash, "G", "H", 7, 8, "COLLECTION EFFICIENCY %", { formula: "IFERROR(C5/A5,0)" }, PCT_FMT);

  dash.getCell("A10").value = "Receivables Aging Bucket Breakdown";
  dash.getCell("A10").font = { name: "Calibri", size: 12, bold: true, color: { argb: COLORS.navy } };

  styleTableHeader(dash.getRow(11), 4);
  ["Aging Bucket", "Open Invoices", "Outstanding Amount", "% of Receivables"].forEach(
    (h, idx) => (dash.getRow(11).getCell(idx + 1).value = h)
  );

  const buckets = ["Not Due", "1-30 Days", "31-60 Days", "60+ Days"];
  buckets.forEach((b, idx) => {
    const rIdx = 12 + idx;
    const r = dash.getRow(rIdx);
    r.height = 22;
    r.getCell(1).value = b;
    r.getCell(2).value = { formula: `COUNTIF('Credit Ledger'!$J$5:$J$500,A${rIdx})` };
    r.getCell(3).value = { formula: `SUMIFS('Credit Ledger'!$H$5:$H$500,'Credit Ledger'!$J$5:$J$500,A${rIdx})` };
    r.getCell(4).value = { formula: `IFERROR(C${rIdx}/$E$5,0)` };
    styleDataCell(r.getCell(1), { bold: true });
    styleDataCell(r.getCell(2), { numFmt: INT_FMT, align: "center" });
    styleDataCell(r.getCell(3), { numFmt: INR_FMT, align: "right" });
    styleDataCell(r.getCell(4), { numFmt: PCT_FMT, align: "right" });
  });
  for (let c = 1; c <= 8; c++) dash.getColumn(c).width = 18;

  // 2) Customer Directory
  const cust = wb.addWorksheet("Customer Directory");
  cust.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(
    cust,
    "Customer Directory & Credit Limits",
    "Add your customers once in blue cells. Balances, overdue totals, and limit warnings update automatically.",
    "K"
  );
  styleTableHeader(cust.getRow(4), 11);
  [
    "Customer ID",
    "Customer Name",
    "Phone",
    "Area / City",
    "Credit Limit",
    "Total Credit",
    "Total Paid",
    "Outstanding",
    "Overdue Bal",
    "Account Status",
    "Limit Alert",
  ].forEach((h, i) => (cust.getRow(4).getCell(i + 1).value = h));

  const sampleCust: Array<[string, string, string, string, number]> = [
    ["CUST-01", "Ramesh Kirana Store", "98001-12233", "Main Market", 25000],
    ["CUST-02", "Shakti Hardware Traders", "98002-44556", "Station Road", 50000],
    ["CUST-03", "Ananya Bakery & Cafe", "98003-77889", "Ring Road", 15000],
    ["CUST-04", "Kiran Wholesale Mart", "98004-99001", "Industrial Estate", 40000],
  ];

  for (let i = 0; i < 150; i++) {
    const rIdx = 5 + i;
    const row = cust.getRow(rIdx);
    row.height = 20;
    const c = sampleCust[i];
    if (c) {
      row.getCell(1).value = c[0];
      row.getCell(2).value = c[1];
      row.getCell(3).value = c[2];
      row.getCell(4).value = c[3];
      row.getCell(5).value = c[4];
    }
    row.getCell(6).value = { formula: `IF(A${rIdx}="",0,SUMIFS('Credit Ledger'!$F$5:$F$500,'Credit Ledger'!$B$5:$B$500,A${rIdx}))` };
    row.getCell(7).value = { formula: `IF(A${rIdx}="",0,SUMIFS('Credit Ledger'!$G$5:$G$500,'Credit Ledger'!$B$5:$B$500,A${rIdx}))` };
    row.getCell(8).value = { formula: `IF(A${rIdx}="",0,F${rIdx}-G${rIdx})` };
    row.getCell(9).value = { formula: `IF(A${rIdx}="",0,SUMIFS('Credit Ledger'!$H$5:$H$500,'Credit Ledger'!$B$5:$B$500,A${rIdx},'Credit Ledger'!$I$5:$I$500,">0"))` };
    row.getCell(10).value = { formula: `IF(A${rIdx}="","",IF(H${rIdx}<=0,"Settled",IF(I${rIdx}>0,"Overdue","Due")))` };
    row.getCell(11).value = { formula: `IF(A${rIdx}="","",IF(AND(E${rIdx}>0,H${rIdx}>E${rIdx}),"OVER LIMIT","OK"))` };

    styleDataCell(row.getCell(1), { isInput: true, align: "center" });
    styleDataCell(row.getCell(2), { isInput: true });
    styleDataCell(row.getCell(3), { isInput: true, align: "center" });
    styleDataCell(row.getCell(4), { isInput: true });
    styleDataCell(row.getCell(5), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(6), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(7), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(8), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(9), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(10), { align: "center", bold: true });
    styleDataCell(row.getCell(11), { align: "center", bold: true });
  }

  cust.addConditionalFormatting({
    ref: "J5:K154",
    rules: [
      {
        type: "cellIs",
        operator: "equal",
        formulae: ['"Overdue"'],
        priority: 1,
        style: { fill: { type: "pattern", pattern: "solid", bgColor: { argb: COLORS.redSoft } }, font: { color: { argb: COLORS.redText }, bold: true } },
      },
      {
        type: "cellIs",
        operator: "equal",
        formulae: ['"OVER LIMIT"'],
        priority: 2,
        style: { fill: { type: "pattern", pattern: "solid", bgColor: { argb: COLORS.redSoft } }, font: { color: { argb: COLORS.redText }, bold: true } },
      },
      {
        type: "cellIs",
        operator: "equal",
        formulae: ['"Settled"'],
        priority: 3,
        style: { fill: { type: "pattern", pattern: "solid", bgColor: { argb: COLORS.greenSoft } }, font: { color: { argb: COLORS.greenText }, bold: true } },
      },
    ],
  });
  [14, 24, 15, 18, 14, 14, 14, 14, 14, 15, 14].forEach((w, i) => (cust.getColumn(i + 1).width = w));

  // 3) Credit Ledger & Aging
  const ledger = wb.addWorksheet("Credit Ledger");
  ledger.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(
    ledger,
    "Invoice-Wise Credit Ledger & Partial Collections",
    "Select Customer ID from dropdown. Update 'Amount Paid' directly as partial payments arrive.",
    "L"
  );
  styleTableHeader(ledger.getRow(4), 12);
  [
    "Invoice #",
    "Customer ID",
    "Customer Name",
    "Credit Date",
    "Due Date",
    "Credit Amount",
    "Amount Paid",
    "Balance Due",
    "Days Overdue",
    "Aging Bucket",
    "Last Mode",
    "Notes",
  ].forEach((h, i) => (ledger.getRow(4).getCell(i + 1).value = h));

  const sampleInvoices: Array<[string, string, Date, Date, number, number, string, string]> = [
    ["CR-201", "CUST-01", new Date("2026-10-10"), new Date("2026-10-25"), 18500, 10000, "UPI", "Monthly stock lot"],
    ["CR-202", "CUST-02", new Date("2026-11-12"), new Date("2026-11-27"), 32000, 12000, "Bank Transfer", "Pipe fittings lot"],
    ["CR-203", "CUST-03", new Date("2026-12-01"), new Date("2026-12-10"), 9500, 9500, "Cash", "Settled bill"],
    ["CR-204", "CUST-04", new Date("2026-12-12"), new Date("2026-12-27"), 22000, 5000, "UPI", "Partial advance received"],
  ];

  for (let i = 0; i < 300; i++) {
    const rIdx = 5 + i;
    const row = ledger.getRow(rIdx);
    row.height = 20;
    const s = sampleInvoices[i];
    if (s) {
      row.getCell(1).value = s[0];
      row.getCell(2).value = s[1];
      row.getCell(4).value = s[2];
      row.getCell(5).value = s[3];
      row.getCell(6).value = s[4];
      row.getCell(7).value = s[5];
      row.getCell(11).value = s[6];
      row.getCell(12).value = s[7];
    }
    row.getCell(3).value = {
      formula: `IF(B${rIdx}="","",IFERROR(INDEX('Customer Directory'!$B$5:$B$154,MATCH(B${rIdx},'Customer Directory'!$A$5:$A$154,0)),"Unknown"))`,
    };
    row.getCell(8).value = { formula: `IF(F${rIdx}="",0,MAX(0,F${rIdx}-G${rIdx}))` };
    row.getCell(9).value = { formula: `IF(OR(E${rIdx}="",H${rIdx}<=0),0,MAX(0,TODAY()-E${rIdx}))` };
    row.getCell(10).value = {
      formula: `IF(F${rIdx}="","",IF(H${rIdx}<=0,"Settled",IF(I${rIdx}=0,"Not Due",IF(I${rIdx}<=30,"1-30 Days",IF(I${rIdx}<=60,"31-60 Days","60+ Days")))))`,
    };

    row.getCell(2).dataValidation = { type: "list", allowBlank: true, formulae: ["='Customer Directory'!$A$5:$A$154"] };
    row.getCell(11).dataValidation = { type: "list", allowBlank: true, formulae: ['"UPI,Cash,Bank Transfer,Cheque"'] };

    styleDataCell(row.getCell(1), { isInput: true, align: "center" });
    styleDataCell(row.getCell(2), { isInput: true, align: "center" });
    styleDataCell(row.getCell(3));
    styleDataCell(row.getCell(4), { isInput: true, numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(5), { isInput: true, numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(6), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(7), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(8), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(9), { numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(10), { align: "center", bold: true });
    styleDataCell(row.getCell(11), { isInput: true, align: "center" });
    styleDataCell(row.getCell(12), { isInput: true });
  }
  [12, 14, 24, 13, 13, 14, 14, 14, 13, 14, 14, 26].forEach((w, i) => (ledger.getColumn(i + 1).width = w));

  // 4) Customer Statement
  const stmt = wb.addWorksheet("Customer Statement");
  styleTitleBanner(
    stmt,
    "Printable Per-Customer Balance Statement",
    "Select a Customer ID in cell B4 to generate an instant summary ready to print or send as PDF.",
    "D"
  );
  stmt.getColumn(1).width = 24;
  stmt.getColumn(2).width = 26;
  stmt.getColumn(3).width = 22;
  stmt.getColumn(4).width = 24;

  const stmtRows: Array<[string, string | ExcelJS.CellFormulaValue, boolean, string?]> = [
    ["Select Customer ID", "CUST-01", true],
    ["Customer Name", { formula: "IFERROR(INDEX('Customer Directory'!$B$5:$B$154,MATCH(B4,'Customer Directory'!$A$5:$A$154,0)),\"\")" }, false],
    ["Phone Number", { formula: "IFERROR(INDEX('Customer Directory'!$C$5:$C$154,MATCH(B4,'Customer Directory'!$A$5:$A$154,0)),\"\")" }, false],
    ["Credit Limit", { formula: "IFERROR(INDEX('Customer Directory'!$E$5:$E$154,MATCH(B4,'Customer Directory'!$A$5:$A$154,0)),0)" }, false, INR_FMT],
    ["Total Credit Issued", { formula: "IFERROR(INDEX('Customer Directory'!$F$5:$F$154,MATCH(B4,'Customer Directory'!$A$5:$A$154,0)),0)" }, false, INR_FMT],
    ["Total Collected", { formula: "IFERROR(INDEX('Customer Directory'!$G$5:$G$154,MATCH(B4,'Customer Directory'!$A$5:$A$154,0)),0)" }, false, INR_FMT],
    ["Net Balance Outstanding", { formula: "IFERROR(INDEX('Customer Directory'!$H$5:$H$154,MATCH(B4,'Customer Directory'!$A$5:$A$154,0)),0)" }, false, INR_FMT],
    ["Overdue Amount", { formula: "IFERROR(INDEX('Customer Directory'!$I$5:$I$154,MATCH(B4,'Customer Directory'!$A$5:$A$154,0)),0)" }, false, INR_FMT],
    ["Credit Limit Status", { formula: "IFERROR(INDEX('Customer Directory'!$K$5:$K$154,MATCH(B4,'Customer Directory'!$A$5:$A$154,0)),\"\")" }, false],
  ];

  stmtRows.forEach(([label, val, isInput, fmt], i) => {
    const r = stmt.getRow(4 + i);
    r.height = 22;
    r.getCell(1).value = label;
    r.getCell(2).value = val;
    styleDataCell(r.getCell(1), { bold: true });
    styleDataCell(r.getCell(2), { isInput, numFmt: fmt, bold: label.includes("Net Balance") });
  });
  stmt.getCell("B4").dataValidation = { type: "list", allowBlank: false, formulae: ["='Customer Directory'!$A$5:$A$154"] };

  addInstructionsSheet(wb, "Pro Customer Credit & Aging Ledger", [
    ["Add Customers", "Add customer names, phone numbers, and credit limits on Customer Directory (blue cells)."],
    ["Record Credit Bills", "In Credit Ledger, select the Customer ID, enter Credit Date, Due Date, and Credit Amount."],
    ["Record Partial Payments", "As a customer pays in parts, add to their 'Amount Paid' cell on that invoice row—Outstanding & Aging update live."],
    ["Check Overdue Buckets", "Open AR Dashboard to inspect 1-30, 31-60, and 60+ day overdue receivables at a glance."],
    ["Send Statements", "Open Customer Statement, pick a Customer ID in B4, and Print/Save as PDF to share on WhatsApp."],
  ]);

  await wb.xlsx.writeFile(path.join(OUTPUT_DIR, "pro-customer-credit-aging-ledger.xlsx"));
}

// ============================================================================
// 3. PRO MULTI-LOAN & PREPAYMENT PLANNER
// ============================================================================
async function buildProMultiLoanWorkbook(): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "NeatGrid";
  wb.created = new Date("2026-12-17T00:00:00Z");

  const dash = wb.addWorksheet("Multi-Loan Dashboard", { properties: { tabColor: { argb: COLORS.indigo } } });
  styleTitleBanner(
    dash,
    "Multi-Loan Portfolio & Prepayment Savings Planner",
    "Compare up to 6 active loans together, model extra monthly payments, and see months & interest saved.",
    "K"
  );

  dash.getRow(4).height = 20;
  dash.getRow(5).height = 28;
  styleKpiCard(dash, "A", "B", 4, 5, "TOTAL PORTFOLIO PRINCIPAL", { formula: "SUM(C9:C14)" });
  styleKpiCard(dash, "C", "E", 4, 5, "COMBINED STANDARD EMI / MO", { formula: "SUM(G9:G14)" });
  styleKpiCard(dash, "F", "H", 4, 5, "COMBINED PAYMENT W/ EXTRA", { formula: "SUM(H9:H14)" });
  styleKpiCard(dash, "I", "K", 4, 5, "EST. INTEREST SAVED", { formula: "SUM(K9:K14)" });

  styleTableHeader(dash.getRow(8), 11);
  [
    "Loan Name",
    "Lender",
    "Principal",
    "Annual Rate %",
    "Tenure (Mo)",
    "Extra / Month",
    "Standard EMI",
    "Total Monthly",
    "Std Total Interest",
    "Payoff Months (New)",
    "Est. Interest Saved",
  ].forEach((h, i) => (dash.getRow(8).getCell(i + 1).value = h));

  const sampleLoans: Array<[string, string, number, number, number, number]> = [
    ["Shop Expansion Loan", "HDFC Bank", 1200000, 0.095, 60, 3000],
    ["Delivery Van Loan", "ICICI Bank", 650000, 0.102, 48, 1500],
    ["Equipment Finance", "SBI", 350000, 0.11, 36, 0],
    ["Personal Line", "Axis Bank", 200000, 0.135, 24, 1000],
  ];

  for (let i = 0; i < 6; i++) {
    const rIdx = 9 + i;
    const row = dash.getRow(rIdx);
    row.height = 22;
    const s = sampleLoans[i];
    if (s) {
      row.getCell(1).value = s[0];
      row.getCell(2).value = s[1];
      row.getCell(3).value = s[2];
      row.getCell(4).value = s[3];
      row.getCell(5).value = s[4];
      row.getCell(6).value = s[5];
    }
    row.getCell(7).value = { formula: `IF(OR(C${rIdx}<=0,E${rIdx}<=0),0,IFERROR(PMT(D${rIdx}/12,E${rIdx},-C${rIdx}),0))` };
    row.getCell(8).value = { formula: `IF(C${rIdx}<=0,0,G${rIdx}+F${rIdx})` };
    row.getCell(9).value = { formula: `IF(C${rIdx}<=0,0,MAX(0,(G${rIdx}*E${rIdx})-C${rIdx}))` };
    row.getCell(10).value = {
      formula: `IF(C${rIdx}<=0,0,IFERROR(ROUNDUP(NPER(D${rIdx}/12,-H${rIdx},C${rIdx}),1),E${rIdx}))`,
    };
    row.getCell(11).value = {
      formula: `IF(C${rIdx}<=0,0,MAX(0,I${rIdx}-((H${rIdx}*J${rIdx})-C${rIdx})))`,
    };

    styleDataCell(row.getCell(1), { isInput: true, bold: true });
    styleDataCell(row.getCell(2), { isInput: true });
    styleDataCell(row.getCell(3), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(4), { isInput: true, numFmt: PCT_FMT, align: "right" });
    styleDataCell(row.getCell(5), { isInput: true, numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(6), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(7), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(8), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(9), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(10), { numFmt: "0.0", align: "center" });
    styleDataCell(row.getCell(11), { numFmt: INR_FMT, align: "right", bold: true });
  }
  [22, 16, 15, 13, 13, 14, 15, 15, 17, 17, 18].forEach((w, i) => (dash.getColumn(i + 1).width = w));

  // Loan 1 & Loan 2 full amortization tabs
  const buildScheduleSheet = (sheetName: string, loanRow: number) => {
    const ws = wb.addWorksheet(sheetName);
    ws.views = [{ state: "frozen", ySplit: 4 }];
    styleTitleBanner(
      ws,
      { formula: `'Multi-Loan Dashboard'!A${loanRow} & " — Amortization & Prepayment Schedule"` } as unknown as string,
      "Linked directly to Multi-Loan Dashboard. Add one-time lump-sum prepayments in the Extra Lump Sum column.",
      "H"
    );
    ws.getCell("A1").value = { formula: `'Multi-Loan Dashboard'!A${loanRow} & " — Amortization & Prepayment Schedule"` };

    styleTableHeader(ws.getRow(4), 8);
    [
      "Month #",
      "Opening Balance",
      "Monthly Payment",
      "Extra Lump Sum",
      "Interest Charged",
      "Principal Repaid",
      "Closing Balance",
      "Status",
    ].forEach((h, i) => (ws.getRow(4).getCell(i + 1).value = h));

    for (let m = 1; m <= 120; m++) {
      const rIdx = 4 + m;
      const row = ws.getRow(rIdx);
      row.height = 19;
      row.getCell(1).value = m;
      row.getCell(2).value = m === 1 ? { formula: `'Multi-Loan Dashboard'!C${loanRow}` } : { formula: `G${rIdx - 1}` };
      row.getCell(3).value = {
        formula: `IF(B${rIdx}<=0,0,MIN(B${rIdx}+E${rIdx},'Multi-Loan Dashboard'!$H$${loanRow}))`,
      };
      row.getCell(4).value = 0;
      row.getCell(5).value = {
        formula: `IF(B${rIdx}<=0,0,B${rIdx}*('Multi-Loan Dashboard'!$D$${loanRow}/12))`,
      };
      row.getCell(6).value = { formula: `IF(B${rIdx}<=0,0,MIN(B${rIdx},MAX(0,C${rIdx}-E${rIdx})+D${rIdx}))` };
      row.getCell(7).value = { formula: `MAX(0,B${rIdx}-F${rIdx})` };
      row.getCell(8).value = { formula: `IF(G${rIdx}<=0.01,"Paid Off","Active")` };

      styleDataCell(row.getCell(1), { align: "center" });
      styleDataCell(row.getCell(2), { numFmt: INR_FMT, align: "right" });
      styleDataCell(row.getCell(3), { numFmt: INR_FMT, align: "right" });
      styleDataCell(row.getCell(4), { isInput: true, numFmt: INR_FMT, align: "right" });
      styleDataCell(row.getCell(5), { numFmt: INR_FMT, align: "right" });
      styleDataCell(row.getCell(6), { numFmt: INR_FMT, align: "right" });
      styleDataCell(row.getCell(7), { numFmt: INR_FMT, align: "right", bold: true });
      styleDataCell(row.getCell(8), { align: "center" });
    }
    [10, 18, 17, 16, 17, 17, 18, 12].forEach((w, i) => (ws.getColumn(i + 1).width = w));
  };

  buildScheduleSheet("Loan 1 Schedule", 9);
  buildScheduleSheet("Loan 2 Schedule", 10);

  // Payment History Log
  const log = wb.addWorksheet("Payment History");
  log.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(log, "EMI & Prepayment Transaction History", "Log actual monthly EMI payments and lump-sum transfers for record keeping.", "F");
  styleTableHeader(log.getRow(4), 6);
  ["Payment Date", "Loan Name", "Payment Type", "Amount Paid", "Mode", "Reference / Notes"].forEach(
    (h, i) => (log.getRow(4).getCell(i + 1).value = h)
  );
  for (let i = 0; i < 120; i++) {
    const rIdx = 5 + i;
    const row = log.getRow(rIdx);
    row.height = 20;
    row.getCell(2).dataValidation = { type: "list", allowBlank: true, formulae: ["='Multi-Loan Dashboard'!$A$9:$A$14"] };
    row.getCell(3).dataValidation = { type: "list", allowBlank: true, formulae: ['"Regular EMI,Extra Prepayment"'] };
    styleDataCell(row.getCell(1), { isInput: true, numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(2), { isInput: true });
    styleDataCell(row.getCell(3), { isInput: true, align: "center" });
    styleDataCell(row.getCell(4), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(5), { isInput: true, align: "center" });
    styleDataCell(row.getCell(6), { isInput: true });
  }
  [14, 24, 18, 16, 15, 28].forEach((w, i) => (log.getColumn(i + 1).width = w));

  addInstructionsSheet(wb, "Pro Multi-Loan & Prepayment Planner", [
    ["Enter Up to 6 Loans", "On Multi-Loan Dashboard, enter each loan's Principal, Annual Interest Rate (e.g. 9.5%), Tenure in months, and optional Extra Monthly Payment."],
    ["Model Prepayments", "Compare Standard EMI vs Total Monthly Payment to see exact months and total interest saved."],
    ["Lump-Sum Scenarios", "Open Loan 1 Schedule or Loan 2 Schedule and type any bonus/lump-sum prepayment into the Extra Lump Sum column for that month."],
    ["Record Paid EMIs", "Log actual bank debits on the Payment History tab for tax and audit tracking."],
  ]);

  await wb.xlsx.writeFile(path.join(OUTPUT_DIR, "pro-multi-loan-emi-planner.xlsx"));
}

// ============================================================================
// 4. PRO BUSINESS EXPENSE & TAX CATEGORY TRACKER
// ============================================================================
async function buildProExpenseGstWorkbook(): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "NeatGrid";
  wb.created = new Date("2026-12-17T00:00:00Z");

  // 1) Dashboard
  const dash = wb.addWorksheet("Dashboard", { properties: { tabColor: { argb: COLORS.indigo } } });
  styleTitleBanner(
    dash,
    "Business Expense, Budget & Tax / GST Control Dashboard",
    "Tracks Cash, Bank & UPI outflows, category budget variance, and tax/GST input credit totals.",
    "F"
  );
  dash.getRow(4).height = 20;
  dash.getRow(5).height = 28;
  styleKpiCard(dash, "A", "B", 4, 5, "TOTAL SPEND (INCL. TAX)", { formula: "SUM('Expense Log'!I5:I500)" });
  styleKpiCard(dash, "C", "D", 4, 5, "TOTAL GST / INPUT TAX", { formula: "SUM('Expense Log'!H5:H500)" });
  styleKpiCard(dash, "E", "F", 4, 5, "MONTHLY BUDGET TARGET", { formula: "SUM(B10:B18)" });

  dash.getCell("A8").value = "Category Budget vs Actual Spend";
  dash.getCell("A8").font = { name: "Calibri", size: 12, bold: true, color: { argb: COLORS.navy } };

  styleTableHeader(dash.getRow(9), 6);
  ["Expense Category", "Monthly Budget", "Actual Spend", "Variance", "% Used", "Budget Status"].forEach(
    (h, i) => (dash.getRow(9).getCell(i + 1).value = h)
  );

  const cats: Array<[string, number]> = [
    ["Stock & Inventory", 45000],
    ["Rent & Lease", 12000],
    ["Electricity & Internet", 3500],
    ["Staff & Wages", 22000],
    ["Transport & Delivery", 5000],
    ["Packaging & Supplies", 3000],
    ["Marketing & Ads", 4000],
    ["Software & Bank Fees", 2000],
    ["Miscellaneous", 2500],
  ];

  cats.forEach(([name, budget], idx) => {
    const rIdx = 10 + idx;
    const row = dash.getRow(rIdx);
    row.height = 21;
    row.getCell(1).value = name;
    row.getCell(2).value = budget;
    row.getCell(3).value = { formula: `SUMIFS('Expense Log'!$I$5:$I$500,'Expense Log'!$D$5:$D$500,A${rIdx})` };
    row.getCell(4).value = { formula: `B${rIdx}-C${rIdx}` };
    row.getCell(5).value = { formula: `IFERROR(C${rIdx}/B${rIdx},0)` };
    row.getCell(6).value = { formula: `IF(C${rIdx}>B${rIdx},"Over Budget",IF(C${rIdx}>0.85*B${rIdx},"Near Limit","On Track"))` };

    styleDataCell(row.getCell(1), { isInput: true, bold: true });
    styleDataCell(row.getCell(2), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(3), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(4), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(5), { numFmt: PCT_FMT, align: "right" });
    styleDataCell(row.getCell(6), { align: "center", bold: true });
  });

  // Payment Account Summary
  dash.getCell("A21").value = "Spend by Payment Account";
  dash.getCell("A21").font = { name: "Calibri", size: 12, bold: true, color: { argb: COLORS.navy } };
  styleTableHeader(dash.getRow(22), 3);
  ["Payment Account", "Entries", "Total Outflow"].forEach(
    (h, i) => (dash.getRow(22).getCell(i + 1).value = h)
  );
  ["Cash Till", "Business Bank", "UPI Wallet", "Business Card"].forEach((acc, idx) => {
    const rIdx = 23 + idx;
    const row = dash.getRow(rIdx);
    row.height = 20;
    row.getCell(1).value = acc;
    row.getCell(2).value = { formula: `COUNTIF('Expense Log'!$E$5:$E$500,A${rIdx})` };
    row.getCell(3).value = { formula: `SUMIFS('Expense Log'!$I$5:$I$500,'Expense Log'!$E$5:$E$500,A${rIdx})` };
    styleDataCell(row.getCell(1), { bold: true });
    styleDataCell(row.getCell(2), { numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(3), { numFmt: INR_FMT, align: "right", bold: true });
  });
  [24, 16, 16, 16, 12, 16].forEach((w, i) => (dash.getColumn(i + 1).width = w));

  // 2) Expense Log
  const log = wb.addWorksheet("Expense Log");
  log.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(
    log,
    "Daily Business Expense & GST Tax Input Log",
    "Enter Base Amount and pick GST Rate %. Total Outflow and Dashboard Category Variance update live.",
    "K"
  );
  styleTableHeader(log.getRow(4), 11);
  [
    "Date",
    "Vendor / Payee",
    "Description",
    "Category",
    "Account",
    "Base Amount",
    "GST Rate %",
    "GST Amount",
    "Total Outflow",
    "Tax Claimable",
    "Invoice / Ref",
  ].forEach((h, i) => (log.getRow(4).getCell(i + 1).value = h));

  const sampleExp: Array<[Date, string, string, string, string, number, number, string, string]> = [
    [new Date("2026-12-02"), "Metro Cash & Carry", "Monthly grocery bulk stock", "Stock & Inventory", "Business Bank", 18000, 0.05, "Yes", "BILL-441"],
    [new Date("2026-12-05"), "Plaza Properties", "Shop monthly rent", "Rent & Lease", "Business Bank", 12000, 0, "No", "RENT-DEC"],
    [new Date("2026-12-08"), "Airtel Business", "Shop fiber & landline", "Electricity & Internet", "UPI Wallet", 999, 0.18, "Yes", "AIR-998"],
    [new Date("2026-12-10"), "PackWell Suppliers", "Carry bags & boxes", "Packaging & Supplies", "Cash Till", 1500, 0.12, "Yes", "PW-112"],
    [new Date("2026-12-12"), "Local Staff Payroll", "Helper weekly wage", "Staff & Wages", "Cash Till", 5500, 0, "No", "WAGE-W2"],
  ];

  for (let i = 0; i < 300; i++) {
    const rIdx = 5 + i;
    const row = log.getRow(rIdx);
    row.height = 20;
    const s = sampleExp[i];
    if (s) {
      row.getCell(1).value = s[0];
      row.getCell(2).value = s[1];
      row.getCell(3).value = s[2];
      row.getCell(4).value = s[3];
      row.getCell(5).value = s[4];
      row.getCell(6).value = s[5];
      row.getCell(7).value = s[6];
      row.getCell(10).value = s[7];
      row.getCell(11).value = s[8];
    }
    row.getCell(8).value = { formula: `IF(F${rIdx}="",0,F${rIdx}*G${rIdx})` };
    row.getCell(9).value = { formula: `IF(F${rIdx}="",0,F${rIdx}+H${rIdx})` };

    row.getCell(4).dataValidation = { type: "list", allowBlank: true, formulae: ["=Dashboard!$A$10:$A$18"] };
    row.getCell(5).dataValidation = { type: "list", allowBlank: true, formulae: ['"Cash Till,Business Bank,UPI Wallet,Business Card"'] };
    row.getCell(10).dataValidation = { type: "list", allowBlank: true, formulae: ['"Yes,No"'] };

    styleDataCell(row.getCell(1), { isInput: true, numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(2), { isInput: true });
    styleDataCell(row.getCell(3), { isInput: true });
    styleDataCell(row.getCell(4), { isInput: true });
    styleDataCell(row.getCell(5), { isInput: true, align: "center" });
    styleDataCell(row.getCell(6), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(7), { isInput: true, numFmt: PCT_FMT, align: "right" });
    styleDataCell(row.getCell(8), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(9), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(10), { isInput: true, align: "center" });
    styleDataCell(row.getCell(11), { isInput: true, align: "center" });
  }
  [14, 22, 26, 20, 16, 14, 12, 13, 15, 13, 14].forEach((w, i) => (log.getColumn(i + 1).width = w));

  addInstructionsSheet(wb, "Pro Business Expense & GST Tracker", [
    ["Customize Budgets", "On the Dashboard tab, edit the Category names and Monthly Budgets in the light-blue cells."],
    ["Record Expenses", "In Expense Log, pick Category and Account from the dropdowns, enter Base Amount and GST % (e.g. 5%, 12%, 18%)."],
    ["Tax & GST Input Report", "The Dashboard automatically separates base spend from Total GST / Input Tax so sharing figures with your accountant is easy."],
    ["Google Sheets Import", "Open Google Sheets -> File -> Import -> Upload, and upload this .xlsx file."],
  ]);

  await wb.xlsx.writeFile(path.join(OUTPUT_DIR, "pro-business-expense-gst-tracker.xlsx"));
}

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  await buildProSalesInventoryWorkbook();
  await buildProCustomerCreditWorkbook();
  await buildProMultiLoanWorkbook();
  await buildProExpenseGstWorkbook();
  console.log("Generated 4 Pro Master workbooks in:", OUTPUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
