import fs from "node:fs";
import path from "node:path";
import ExcelJS from "exceljs";

const OUTPUT_DIR = path.resolve(process.cwd(), "master-sheets");

const COLORS = {
  indigo: "FF635BFF",
  indigoSoft: "FFEEF2FF",
  navy: "FF0F172A",
  navyMid: "FF1E293B",
  teal: "FF14B8A6",
  tealSoft: "FFCCFBF1",
  canvasBg: "FFF1F5F9",
  slateSoft: "FFF8FAFC",
  border: "FFCBD5E1",
  borderLight: "FFE2E8F0",
  textDark: "FF0F172A",
  textMuted: "FF64748B",
  textBody: "FF334155",
  white: "FFFFFFFF",
  green: "FF16A34A",
  greenSoft: "FFDCFCE7",
  greenText: "FF166534",
  amber: "FFF59E0B",
  amberSoft: "FFFEF3C7",
  amberText: "FF92400E",
  red: "FFEF4444",
  redSoft: "FFFEE2E2",
  redText: "FF991B1B",
  inputBg: "FFF0F9FF",
};

const BORDER_THIN: Partial<ExcelJS.Borders> = {
  top: { style: "thin", color: { argb: COLORS.borderLight } },
  left: { style: "thin", color: { argb: COLORS.borderLight } },
  bottom: { style: "thin", color: { argb: COLORS.borderLight } },
  right: { style: "thin", color: { argb: COLORS.borderLight } },
};

const INR_FMT = "₹#,##0";
const PCT_FMT = "0.0%";
const INT_FMT = "#,##0";
const DATE_FMT = "yyyy-mm-dd";

// 17-column SaaS BI grid:
// A (margin 2.5) | B:D (card 1) | E (gutter 2.2) | F:H (card 2) | I (center gutter 2.5) | J:L (card 3) | M (gutter 2.2) | N:P (card 4) | Q (margin 2.5)
const DASH_COL_WIDTHS = [
  2.5, 13, 13, 13, 2.2, 13, 13, 13, 2.5, 13, 13, 13, 2.2, 13, 13, 13, 2.5,
];

function paintDashboardCanvas(ws: ExcelJS.Worksheet, maxRow = 50): void {
  ws.views = [{ showGridLines: false }];
  DASH_COL_WIDTHS.forEach((w, idx) => {
    ws.getColumn(idx + 1).width = w;
  });
  for (let r = 1; r <= maxRow; r++) {
    const row = ws.getRow(r);
    for (let c = 1; c <= 17; c++) {
      row.getCell(c).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: COLORS.canvasBg },
      };
    }
  }
  ws.getRow(1).height = 10;
  ws.getRow(4).height = 10;
  ws.getRow(9).height = 10;
  ws.getRow(24).height = 10;
  ws.getRow(39).height = 10;
  ws.getRow(maxRow).height = 12;
}

function styleDashBanner(
  ws: ExcelJS.Worksheet,
  title: string,
  subtitle: string,
  badgeText: string
): void {
  ws.getRow(2).height = 28;
  ws.getRow(3).height = 18;

  ws.mergeCells("B2:L2");
  ws.mergeCells("B3:L3");
  ws.mergeCells("M2:P3");

  for (let r = 2; r <= 3; r++) {
    for (let c = 2; c <= 16; c++) {
      ws.getRow(r).getCell(c).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: COLORS.navy },
      };
    }
  }

  const t = ws.getCell("B2");
  t.value = title;
  t.font = { name: "Calibri", size: 15, bold: true, color: { argb: COLORS.white } };
  t.alignment = { vertical: "middle", horizontal: "left", indent: 1 };

  const sub = ws.getCell("B3");
  sub.value = subtitle;
  sub.font = { name: "Calibri", size: 9.5, color: { argb: "FFCBD5E1" } };
  sub.alignment = { vertical: "top", horizontal: "left", indent: 1 };

  const badge = ws.getCell("M2");
  badge.value = badgeText;
  badge.font = { name: "Calibri", size: 9.5, bold: true, color: { argb: "FFA5B4FC" } };
  badge.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.navyMid } };
  badge.alignment = { vertical: "middle", horizontal: "center" };
  badge.border = {
    top: { style: "thin", color: { argb: "FF334155" } },
    left: { style: "thin", color: { argb: "FF334155" } },
    bottom: { style: "thin", color: { argb: "FF334155" } },
    right: { style: "thin", color: { argb: "FF334155" } },
  };
}

function styleDashKpiCard(
  ws: ExcelJS.Worksheet,
  cStart: number,
  cEnd: number,
  cLetterStart: string,
  cLetterEnd: string,
  accentHex: string,
  label: string,
  formula: string,
  result: number,
  numFmt: string,
  subFormula: string,
  subResult: string,
  subColor = COLORS.green
): void {
  ws.getRow(5).height = 4;
  ws.getRow(6).height = 18;
  ws.getRow(7).height = 28;
  ws.getRow(8).height = 18;

  ws.mergeCells(`${cLetterStart}5:${cLetterEnd}5`);
  ws.mergeCells(`${cLetterStart}6:${cLetterEnd}6`);
  ws.mergeCells(`${cLetterStart}7:${cLetterEnd}7`);
  ws.mergeCells(`${cLetterStart}8:${cLetterEnd}8`);

  // Accent bar row 5
  for (let c = cStart; c <= cEnd; c++) {
    const cell = ws.getRow(5).getCell(c);
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: accentHex } };
  }

  // White card interior rows 6..8 + outer card border
  for (let r = 6; r <= 8; r++) {
    for (let c = cStart; c <= cEnd; c++) {
      const cell = ws.getRow(r).getCell(c);
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.white } };
      cell.border = {
        left: c === cStart ? { style: "thin", color: { argb: COLORS.border } } : undefined,
        right: c === cEnd ? { style: "thin", color: { argb: COLORS.border } } : undefined,
        bottom: r === 8 ? { style: "thin", color: { argb: COLORS.border } } : undefined,
      };
    }
  }

  const lbl = ws.getCell(`${cLetterStart}6`);
  lbl.value = label;
  lbl.font = { name: "Calibri", size: 9, bold: true, color: { argb: COLORS.textMuted } };
  lbl.alignment = { vertical: "bottom", horizontal: "left", indent: 1 };

  const val = ws.getCell(`${cLetterStart}7`);
  val.value = { formula, result };
  val.font = { name: "Calibri", size: 17, bold: true, color: { argb: COLORS.navy } };
  val.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  val.numFmt = numFmt;

  const sub = ws.getCell(`${cLetterStart}8`);
  sub.value = subFormula.startsWith("=")
    ? { formula: subFormula.slice(1), result: subResult }
    : subResult;
  sub.font = { name: "Calibri", size: 9, bold: true, color: { argb: subColor } };
  sub.alignment = { vertical: "top", horizontal: "left", indent: 1 };
}

function styleChartCardFrame(
  ws: ExcelJS.Worksheet,
  cStart: number,
  cEnd: number,
  cLetterStart: string,
  cLetterEnd: string,
  rStart: number,
  rEnd: number,
  headerTitle: string
): void {
  ws.getRow(rStart).height = 22;
  for (let r = rStart + 1; r <= rEnd; r++) {
    ws.getRow(r).height = 20;
  }

  ws.mergeCells(`${cLetterStart}${rStart}:${cLetterEnd}${rStart}`);
  const hdr = ws.getCell(`${cLetterStart}${rStart}`);
  hdr.value = headerTitle;
  hdr.font = { name: "Calibri", size: 10, bold: true, color: { argb: COLORS.navy } };
  hdr.alignment = { vertical: "middle", horizontal: "left", indent: 1 };

  for (let r = rStart; r <= rEnd; r++) {
    for (let c = cStart; c <= cEnd; c++) {
      const cell = ws.getRow(r).getCell(c);
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: r === rStart ? COLORS.slateSoft : COLORS.white },
      };
      cell.border = {
        top: r === rStart ? { style: "thin", color: { argb: COLORS.border } } : undefined,
        bottom:
          r === rEnd
            ? { style: "thin", color: { argb: COLORS.border } }
            : r === rStart
              ? { style: "thin", color: { argb: COLORS.borderLight } }
              : undefined,
        left: c === cStart ? { style: "thin", color: { argb: COLORS.border } } : undefined,
        right: c === cEnd ? { style: "thin", color: { argb: COLORS.border } } : undefined,
      };
    }
  }
}

function styleSummaryPanelHeader(
  ws: ExcelJS.Worksheet,
  cStart: number,
  cEnd: number,
  cLetterStart: string,
  cLetterEnd: string,
  rowIdx: number,
  title: string
): void {
  ws.getRow(rowIdx).height = 23;
  ws.mergeCells(`${cLetterStart}${rowIdx}:${cLetterEnd}${rowIdx}`);
  const cell = ws.getCell(`${cLetterStart}${rowIdx}`);
  cell.value = title;
  cell.font = { name: "Calibri", size: 10, bold: true, color: { argb: COLORS.white } };
  cell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  for (let c = cStart; c <= cEnd; c++) {
    ws.getRow(rowIdx).getCell(c).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: COLORS.navyMid },
    };
  }
}

function styleTitleBanner(
  ws: ExcelJS.Worksheet,
  title: string,
  subtitle: string,
  lastColLetter: string
) {
  ws.mergeCells(`A1:${lastColLetter}1`);
  const titleCell = ws.getCell("A1");
  titleCell.value = title;
  titleCell.font = { name: "Calibri", size: 15, bold: true, color: { argb: COLORS.white } };
  titleCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.navy } };
  titleCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  ws.getRow(1).height = 32;

  ws.mergeCells(`A2:${lastColLetter}2`);
  const subCell = ws.getCell("A2");
  subCell.value = subtitle;
  subCell.font = { name: "Calibri", size: 10, italic: true, color: { argb: COLORS.textBody } };
  subCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.indigoSoft } };
  subCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  ws.getRow(2).height = 22;
}

function styleTableHeader(row: ExcelJS.Row, startCol: number, endCol: number, bg = COLORS.navyMid) {
  row.height = 24;
  for (let c = startCol; c <= endCol; c++) {
    const cell = row.getCell(c);
    cell.font = { name: "Calibri", size: 9.5, bold: true, color: { argb: COLORS.white } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: bg } };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = BORDER_THIN;
  }
}

function styleDataCell(
  cell: ExcelJS.Cell,
  options?: {
    numFmt?: string;
    isInput?: boolean;
    align?: "left" | "center" | "right";
    bold?: boolean;
    bg?: string;
    textColor?: string;
  }
) {
  cell.font = {
    name: "Calibri",
    size: 9.5,
    bold: Boolean(options?.bold),
    color: { argb: options?.textColor ?? COLORS.textDark },
  };
  if (options?.bg) {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: options.bg } };
  } else if (options?.isInput) {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.inputBg } };
  } else {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.white } };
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
    "Works seamlessly in Google Sheets (File -> Import -> Upload) and Microsoft Excel.",
    "C"
  );

  ws.getColumn(1).width = 8;
  ws.getColumn(2).width = 30;
  ws.getColumn(3).width = 88;

  styleTableHeader(ws.getRow(4), 1, 3, COLORS.indigo);
  ws.getRow(4).getCell(1).value = "Step";
  ws.getRow(4).getCell(2).value = "Section";
  ws.getRow(4).getCell(3).value = "How to Customize & Use";

  steps.forEach(([section, detail], idx) => {
    const r = ws.getRow(5 + idx);
    r.height = 34;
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
// 1. PRO MULTI-LOAN & PREPAYMENT PLANNER (EXECUTIVE BI DASHBOARD + HOW PAID)
// ============================================================================
async function buildProMultiLoanWorkbook(): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "NeatGrid";
  wb.created = new Date("2026-12-17T00:00:00Z");
  wb.calcProperties.fullCalcOnLoad = true;

  const sampleLoans: Array<[string, string, number, number, number, number]> = [
    ["Shop Expansion Loan", "HDFC Bank", 1200000, 0.095, 60, 5000],
    ["Delivery Van Loan", "ICICI Bank", 650000, 0.102, 48, 2500],
    ["Equipment Finance", "SBI", 350000, 0.11, 36, 0],
    ["Working Capital Line", "Axis Bank", 200000, 0.125, 24, 1500],
  ];

  // [ID, Date, LoanName, Inst#, Type, Mode, SourceAccount, TotalPaid, PrincipalPart, InterestPart, UTR, Status, Notes]
  const samplePayments: Array<[string, Date, string, number, string, string, string, number, number, number, string, string, string]> = [
    ["PAY-001", new Date("2026-07-05"), "Shop Expansion Loan", 1, "Regular EMI", "Auto-Debit (NACH)", "HDFC Current A/c", 25202, 15702, 9500, "NACH-7701", "Paid - On Time", "July monthly NACH debit"],
    ["PAY-002", new Date("2026-07-08"), "Delivery Van Loan", 1, "Regular EMI", "UPI", "Owner Business UPI", 16548, 11023, 5525, "UPI-882104", "Paid - On Time", "Paid via GPay Business"],
    ["PAY-003", new Date("2026-07-10"), "Equipment Finance", 1, "Regular EMI", "Bank Transfer (NEFT/IMPS)", "SBI Savings", 11459, 8251, 3208, "NEFT-44901", "Paid - On Time", "Manual NEFT transfer"],
    ["PAY-004", new Date("2026-07-15"), "Working Capital Line", 1, "Regular EMI", "Cash", "Shop Cash Till", 9461, 7378, 2083, "CASH-REC-01", "Paid - On Time", "Branch cash counter deposit"],
    ["PAY-005", new Date("2026-08-05"), "Shop Expansion Loan", 2, "Regular EMI", "Auto-Debit (NACH)", "HDFC Current A/c", 25202, 15826, 9376, "NACH-7812", "Paid - On Time", "Aug monthly NACH debit"],
    ["PAY-006", new Date("2026-08-08"), "Delivery Van Loan", 2, "Regular EMI", "Auto-Debit (NACH)", "HDFC Current A/c", 16548, 11117, 5431, "NACH-7819", "Paid - On Time", "Standing instruction active"],
    ["PAY-007", new Date("2026-08-15"), "Shop Expansion Loan", 2, "Extra Prepayment", "Bank Transfer (NEFT/IMPS)", "HDFC Current A/c", 50000, 50000, 0, "NEFT-PRE-01", "Prepayment", "Principal-only lump sum reduction"],
    ["PAY-008", new Date("2026-09-05"), "Shop Expansion Loan", 3, "Regular EMI", "Auto-Debit (NACH)", "HDFC Current A/c", 25202, 16347, 8855, "NACH-7950", "Paid - On Time", "Sep monthly EMI"],
    ["PAY-009", new Date("2026-09-12"), "Working Capital Line", 2, "Regular EMI", "UPI", "Owner Business UPI", 9461, 7455, 2006, "UPI-994022", "Paid - On Time", "UPI collect approved"],
    ["PAY-010", new Date("2026-10-05"), "Shop Expansion Loan", 4, "Regular EMI", "Auto-Debit (NACH)", "HDFC Current A/c", 25202, 16477, 8725, "NACH-8041", "Paid - On Time", "Oct monthly EMI"],
    ["PAY-011", new Date("2026-10-18"), "Equipment Finance", 2, "Regular EMI", "Cheque", "ICICI Business", 11459, 8327, 3132, "CHQ-302918", "Paid - Late", "PDC cleared on 18th"],
    ["PAY-012", new Date("2026-11-05"), "Delivery Van Loan", 3, "Extra Prepayment", "UPI", "Owner Business UPI", 25000, 25000, 0, "UPI-PRE-772", "Prepayment", "Festive surplus prepayment"],
    ["PAY-013", new Date("2026-11-10"), "Working Capital Line", 3, "Extra Prepayment", "Debit Card", "ICICI Business", 15000, 15000, 0, "CARD-5501", "Prepayment", "Extra principal paydown"],
    ["PAY-014", new Date("2026-12-05"), "Shop Expansion Loan", 5, "Regular EMI", "Auto-Debit (NACH)", "HDFC Current A/c", 25202, 16607, 8595, "NACH-8210", "Paid - On Time", "Dec monthly EMI"],
  ];

  const totalPrincipal = sampleLoans.reduce((s, l) => s + l[2], 0);
  const totalPaidAll = samplePayments.reduce((s, p) => s + p[7], 0);
  const totalPrinPaid = samplePayments.reduce((s, p) => s + p[8], 0);
  const totalIntPaid = samplePayments.reduce((s, p) => s + p[9], 0);
  const totalRemBal = totalPrincipal - totalPrinPaid;
  const calculatePayoff = (balance: number, annualRate: number, monthlyPayment: number) => {
    let remaining = Math.max(0, balance);
    let months = 0;
    let interestTotal = 0;
    const monthlyRate = annualRate / 12;
    if (remaining <= 0) return { months: 0, interest: 0 };
    if (monthlyPayment <= remaining * monthlyRate) return { months: 0, interest: 0 };
    while (remaining > 0.5 && months < 1200) {
      const interest = remaining * monthlyRate;
      interestTotal += interest;
      const paid = Math.min(remaining + interest, monthlyPayment);
      const principalPaid = Math.max(0, paid - interest);
      if (principalPaid <= 0) break;
      remaining = Math.max(0, remaining - principalPaid);
      months++;
    }
    return { months: remaining <= 0.5 ? months : 0, interest: remaining <= 0.5 ? interestTotal : 0 };
  };

  // TAB 1: Pure Visual Executive Dashboard (Rows 1..48)
  const dash = wb.addWorksheet("Executive Dashboard", { properties: { tabColor: { argb: COLORS.indigo } } });
  paintDashboardCanvas(dash, 80);
  styleDashBanner(
    dash,
    "Multi-Loan Portfolio & EMI Repayment Dashboard",
    "Executive visual report synced live with Loan Portfolio & Payment History (including How-We-Paid modes).",
    "FY 2026–27  ·  INR (₹)  ·  LIVE"
  );

  // 4 Floating White KPI Cards (Rows 5..8)
  styleDashKpiCard(
    dash, 2, 4, "B", "D", COLORS.indigo,
    "TOTAL SANCTIONED LOAN",
    "SUM('Loan Portfolio'!C5:C10)", totalPrincipal, INR_FMT,
    `=COUNTA('Loan Portfolio'!A5:A10)&" active loans tracked"`,
    `${sampleLoans.length} active loans tracked`, COLORS.textMuted
  );
  styleDashKpiCard(
    dash, 6, 8, "F", "H", COLORS.teal,
    "TOTAL PAID TO DATE",
    "SUM('Loan Portfolio'!I5:I10)", totalPaidAll, INR_FMT,
    `=COUNT('Payment History'!H5:H400)&" EMI & prepay entries"`,
    `${samplePayments.length} EMI & prepay entries`, COLORS.green
  );
  styleDashKpiCard(
    dash, 10, 12, "J", "L", COLORS.amber,
    "REMAINING BALANCE",
    "SUM('Loan Portfolio'!L5:L10)", totalRemBal, INR_FMT,
    `="Interest paid: "&TEXT(SUM('Loan Portfolio'!K5:K10),"₹#,##0")`,
    `Interest paid: ₹${totalIntPaid.toLocaleString("en-IN")}`, COLORS.amberText
  );
  styleDashKpiCard(
    dash, 14, 16, "N", "P", COLORS.green,
    "OVERALL PRINCIPAL REPAID",
    "IFERROR(SUM('Loan Portfolio'!J5:J10)/B7,0)", totalPrinPaid / totalPrincipal, PCT_FMT,
    `="Repaid: "&TEXT(SUM('Loan Portfolio'!J5:J10),"₹#,##0")`,
    `Repaid: ₹${totalPrinPaid.toLocaleString("en-IN")}`, COLORS.green
  );

  // 4 Immediately Visible White-Framed Chart Containers (Rows 10..23 & 25..38)
  styleChartCardFrame(dash, 2, 8, "B", "H", 10, 23, "Portfolio Share — Principal Repaid vs. Remaining vs. Interest");
  styleChartCardFrame(dash, 10, 16, "J", "P", 10, 23, "Monthly EMI vs. Prepayment Cash Outflow Trend (Jul–Dec)");
  styleChartCardFrame(dash, 2, 8, "B", "H", 25, 38, "How We Paid — Payment Mode Breakdown (NACH / UPI / Bank / Cash)");
  styleChartCardFrame(dash, 10, 16, "J", "P", 25, 38, "Loan-by-Loan Progress — Principal vs. Repaid vs. Remaining");

  // Bottom Executive Snapshot Strip (Rows 40..47)
  styleSummaryPanelHeader(dash, 2, 8, "B", "H", 40, "Active Loan Portfolio Snapshot (Edit on Loan Portfolio tab)");
  const snapHeadersL = [
    { cols: [2, 3], merge: "B41:C41", label: "Loan Name" },
    { cols: [4, 4], merge: "", label: "Principal" },
    { cols: [5, 6], merge: "E41:F41", label: "Total Paid" },
    { cols: [7, 7], merge: "", label: "Remaining" },
    { cols: [8, 8], merge: "", label: "% Paid" },
  ];
  dash.getRow(41).height = 20;
  snapHeadersL.forEach((h) => {
    if (h.merge) dash.mergeCells(h.merge);
    const cell = dash.getRow(41).getCell(h.cols[0]);
    cell.value = h.label;
    for (let c = h.cols[0]; c <= h.cols[1]; c++) {
      const cc = dash.getRow(41).getCell(c);
      cc.font = { name: "Calibri", size: 9, bold: true, color: { argb: COLORS.textMuted } };
      cc.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.slateSoft } };
      cc.border = BORDER_THIN;
      cc.alignment = { vertical: "middle", horizontal: c <= 3 ? "left" : "right" };
    }
  });
  // Show all six supported loan slots in the executive snapshot, not only the first four.
  for (let i = 0; i < 6; i++) {
    const r = 42 + i;
    const srcR = 5 + i;
    dash.getRow(r).height = 20;
    const rankedLoans = sampleLoans
      .map((loan) => {
        const payments = samplePayments.filter((p) => p[2] === loan[0]);
        const paid = payments.reduce((a, b) => a + b[7], 0);
        const principalPaid = payments.reduce((a, b) => a + b[8], 0);
        return { loan, paid, remaining: Math.max(0, loan[2] - principalPaid) };
      })
      .filter((item) => item.remaining > 0)
      .sort((a, b) => b.remaining - a.remaining);
    const ranked = rankedLoans[i];
    const s = ranked?.loan ?? ["", "", 0, 0, 0, 0];
    const paidSum = ranked?.paid ?? 0;
    const prinSum = s[2] - (ranked?.remaining ?? 0);

    dash.mergeCells(`B${r}:C${r}`);
    dash.mergeCells(`E${r}:F${r}`);

    const cName = dash.getRow(r).getCell(2);
    cName.value = { formula: `IFERROR(INDEX('Loan Portfolio'!$A$5:$A$10,MATCH(${i+1},'Loan Portfolio'!$N$5:$N$10,0)),"")`, result: s[0] };
    styleDataCell(cName, { bold: true });
    styleDataCell(dash.getRow(r).getCell(3), { bold: true });

    const cPrin = dash.getRow(r).getCell(4);
    cPrin.value = { formula: `IFERROR(INDEX('Loan Portfolio'!$C$5:$C$10,MATCH(${i+1},'Loan Portfolio'!$N$5:$N$10,0)),0)`, result: s[2] };
    styleDataCell(cPrin, { numFmt: INR_FMT, align: "right" });

    const cPaid = dash.getRow(r).getCell(5);
    cPaid.value = { formula: `IFERROR(INDEX('Loan Portfolio'!$I$5:$I$10,MATCH(${i+1},'Loan Portfolio'!$N$5:$N$10,0)),0)`, result: paidSum };
    styleDataCell(cPaid, { numFmt: INR_FMT, align: "right" });
    styleDataCell(dash.getRow(r).getCell(6), { numFmt: INR_FMT, align: "right" });

    const cRem = dash.getRow(r).getCell(7);
    cRem.value = { formula: `IFERROR(INDEX('Loan Portfolio'!$L$5:$L$10,MATCH(${i+1},'Loan Portfolio'!$N$5:$N$10,0)),0)`, result: ranked?.remaining ?? 0 };
    styleDataCell(cRem, { numFmt: INR_FMT, align: "right", bold: true });

    const cPct = dash.getRow(r).getCell(8);
    cPct.value = { formula: `IFERROR(INDEX('Loan Portfolio'!$M$5:$M$10,MATCH(${i+1},'Loan Portfolio'!$N$5:$N$10,0)),0)`, result: s[2] > 0 ? prinSum / s[2] : 0 };
    styleDataCell(cPct, { numFmt: PCT_FMT, align: "right", bold: true, textColor: COLORS.greenText, bg: COLORS.greenSoft });
  }

  styleSummaryPanelHeader(dash, 10, 16, "J", "P", 40, "How We Paid — Payment Mode Breakdown (Live)");
  dash.getRow(41).height = 20;
  dash.mergeCells("J41:L41");
  dash.mergeCells("M41:N41");
  dash.getRow(41).getCell(10).value = "Payment Mode";
  dash.getRow(41).getCell(13).value = "# Entries";
  dash.getRow(41).getCell(15).value = "Total Paid";
  dash.getRow(41).getCell(16).value = "% Share";
  for (let c = 10; c <= 16; c++) {
    const cc = dash.getRow(41).getCell(c);
    cc.font = { name: "Calibri", size: 9, bold: true, color: { argb: COLORS.textMuted } };
    cc.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.slateSoft } };
    cc.border = BORDER_THIN;
    cc.alignment = { vertical: "middle", horizontal: c <= 12 ? "left" : "right" };
  }
  const modes = ["Auto-Debit (NACH)", "UPI", "Bank Transfer (NEFT/IMPS)", "Cash", "Cheque", "Debit Card"];
  modes.forEach((m, idx) => {
    const r = 42 + idx;
    const srcR = 16 + idx;
    dash.getRow(r).height = 20;
    const matches = samplePayments.filter((p) => p[5] === m);
    const mAmt = matches.reduce((a, b) => a + b[7], 0);
    dash.mergeCells(`J${r}:L${r}`);
    dash.mergeCells(`M${r}:N${r}`);

    dash.getRow(r).getCell(10).value = { formula: `'Loan Portfolio'!A${srcR}`, result: m };
    dash.getRow(r).getCell(13).value = { formula: `'Loan Portfolio'!B${srcR}`, result: matches.length };
    dash.getRow(r).getCell(15).value = { formula: `'Loan Portfolio'!C${srcR}`, result: mAmt };
    dash.getRow(r).getCell(16).value = { formula: `'Loan Portfolio'!D${srcR}`, result: mAmt / totalPaidAll };

    styleDataCell(dash.getRow(r).getCell(10), { bold: true });
    styleDataCell(dash.getRow(r).getCell(11), {});
    styleDataCell(dash.getRow(r).getCell(12), {});
    styleDataCell(dash.getRow(r).getCell(13), { numFmt: INT_FMT, align: "center" });
    styleDataCell(dash.getRow(r).getCell(14), {});
    styleDataCell(dash.getRow(r).getCell(15), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(dash.getRow(r).getCell(16), { numFmt: PCT_FMT, align: "right", bg: COLORS.indigoSoft, textColor: COLORS.indigo, bold: true });
  });

  // Upcoming EMI due-date watchlist (edit dates in Loan Portfolio column O).
  styleSummaryPanelHeader(dash, 2, 16, "B", "P", 50, "Upcoming EMI Payments — Due-Date Watchlist");
  dash.getRow(51).height = 21;
  [["B51", "Loan / Lender"], ["G51", "Next Due Date"], ["J51", "Monthly EMI"], ["M51", "Payment Status"]].forEach(([addr, label]) => {
    const cell = dash.getCell(addr);
    cell.value = label;
    cell.font = { name: "Calibri", size: 9, bold: true, color: { argb: COLORS.textMuted } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.slateSoft } };
    cell.border = BORDER_THIN;
    cell.alignment = { vertical: "middle", horizontal: "center" };
  });
  for (let i = 0; i < 6; i++) {
    const r = 52 + i;
    const src = 5 + i;
    const loan = sampleLoans[i];
    const due = loan ? new Date(Date.UTC(2027, 0, [5, 8, 10, 15, 20, 25][i])) : null;
    dash.getRow(r).height = 21;
    dash.mergeCells("B" + r + ":F" + r);
    dash.mergeCells("G" + r + ":I" + r);
    dash.mergeCells("J" + r + ":L" + r);
    dash.mergeCells("M" + r + ":P" + r);
    dash.getCell("B" + r).value = { formula: "IF('Loan Portfolio'!A" + src + "=\"\",\"\",'Loan Portfolio'!A" + src + "&\" · \"&'Loan Portfolio'!B" + src + ")", result: loan ? loan[0] + " · " + loan[1] : "" };
    dash.getCell("G" + r).value = { formula: "IF('Loan Portfolio'!O" + src + "=0,\"\",'Loan Portfolio'!O" + src + ")", result: due };
    dash.getCell("J" + r).value = { formula: "IF('Loan Portfolio'!A" + src + "=\"\",0,'Loan Portfolio'!F" + src + ")", result: loan ? Math.round((loan[2] * (loan[3] / 12) * Math.pow(1 + loan[3] / 12, loan[4])) / (Math.pow(1 + loan[3] / 12, loan[4]) - 1)) : 0 };
    dash.getCell("M" + r).value = { formula: "IF('Loan Portfolio'!A" + src + "=\"\",\"\",'Loan Portfolio'!P" + src + ")", result: loan ? "On Track" : "" };
    styleDataCell(dash.getCell("B" + r), { bold: true });
    styleDataCell(dash.getCell("G" + r), { numFmt: DATE_FMT, align: "center" });
    styleDataCell(dash.getCell("J" + r), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(dash.getCell("M" + r), { align: "center", bold: true });
  }

  // Loan payoff forecast and monthly-extra prepayment comparison.
  styleSummaryPanelHeader(dash, 2, 16, "B", "P", 60, "Projected Payoff & Prepayment Savings — Extra / Mo Reduces Tenure");
  const forecastHeaders = [
    ["B61", "Loan / Lender"], ["G61", "Standard Months"], ["I61", "With Extra / Mo"],
    ["K61", "Months Saved"], ["M61", "Interest Saved"], ["O61", "Est. Payoff"],
  ];
  forecastHeaders.forEach(([addr, label]) => {
    const cell = dash.getCell(addr);
    cell.value = label;
    cell.font = { name: "Calibri", size: 8.5, bold: true, color: { argb: COLORS.textMuted } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.slateSoft } };
    cell.border = BORDER_THIN;
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
  });
  ["B61:F61", "G61:H61", "I61:J61", "K61:L61", "M61:N61", "O61:P61"].forEach((range) => dash.mergeCells(range));
  for (let i = 0; i < 6; i++) {
    const r = 62 + i;
    const src = 5 + i;
    const loan = sampleLoans[i];
    const paidPrincipal = loan ? samplePayments.filter((p) => p[2] === loan[0]).reduce((a, p) => a + p[8], 0) : 0;
    const balance = loan ? Math.max(0, loan[2] - paidPrincipal) : 0;
    const emi = loan ? Math.round((loan[2] * (loan[3] / 12) * Math.pow(1 + loan[3] / 12, loan[4])) / (Math.pow(1 + loan[3] / 12, loan[4]) - 1)) : 0;
    const standard = loan ? calculatePayoff(balance, loan[3], emi) : { months: 0, interest: 0 };
    const accelerated = loan ? calculatePayoff(balance, loan[3], emi + loan[5]) : { months: 0, interest: 0 };
    const savedMonths = standard.months && accelerated.months ? Math.max(0, standard.months - accelerated.months) : 0;
    const savedInterest = Math.max(0, standard.interest - accelerated.interest);
    const payoff = accelerated.months ? new Date(Date.UTC(2026, 11, 18)) : null;
    if (payoff) payoff.setUTCMonth(payoff.getUTCMonth() + accelerated.months);
    [["B", "F"], ["G", "H"], ["I", "J"], ["K", "L"], ["M", "N"], ["O", "P"]].forEach(([a, b]) => dash.mergeCells(a + r + ":" + b + r));
    const values = [
      { col: "B", formula: "IF('Loan Portfolio'!A" + src + "=\"\",\"\",'Loan Portfolio'!A" + src + "&\" · \"&'Loan Portfolio'!B" + src + ")", result: loan ? loan[0] + " · " + loan[1] : "", fmt: undefined },
      { col: "G", formula: "IF('Loan Portfolio'!Q" + src + "=0,\"\",'Loan Portfolio'!Q" + src + ")", result: standard.months || "", fmt: INT_FMT },
      { col: "I", formula: "IF('Loan Portfolio'!R" + src + "=0,\"\",'Loan Portfolio'!R" + src + ")", result: accelerated.months || "", fmt: INT_FMT },
      { col: "K", formula: "IF('Loan Portfolio'!S" + src + "=0,\"\",'Loan Portfolio'!S" + src + ")", result: savedMonths || "", fmt: INT_FMT },
      { col: "M", formula: "IF('Loan Portfolio'!V" + src + "=0,\"\",'Loan Portfolio'!V" + src + ")", result: savedInterest || "", fmt: INR_FMT },
      { col: "O", formula: "IF('Loan Portfolio'!W" + src + "=0,\"\",'Loan Portfolio'!W" + src + ")", result: payoff, fmt: DATE_FMT },
    ];
    values.forEach((v) => {
      const cell = dash.getCell(v.col + r);
      cell.value = { formula: v.formula, result: v.result };
      styleDataCell(cell, { numFmt: v.fmt, align: v.col === "B" ? "left" : "center", bold: v.col === "M" || v.col === "O" });
    });
    dash.getRow(r).height = 21;
  }
  dash.mergeCells("B68:P68");
  dash.getCell("B68").value = "Estimate only: assumes the current EMI continues unchanged and Extra / Mo is paid monthly toward principal. Actual lender schedules, fees, rate changes and payment dates may differ.";
  dash.getCell("B68").font = { name: "Calibri", size: 8, italic: true, color: { argb: COLORS.textMuted } };
  dash.getCell("B68").alignment = { vertical: "middle", horizontal: "left", wrapText: true };
  dash.getRow(68).height = 30;

  // One-time prepayment decision snapshot.
  styleSummaryPanelHeader(dash, 2, 16, "B", "P", 70, "One-Time Prepayment Decision Snapshot — from One-Time Prepayment Planner");
  [["B71", "Planned Lump Sum"], ["G71", "Interest Saved — Keep EMI"], ["L71", "Interest Saved — Lower EMI"]].forEach(([addr, label]) => {
    const cell = dash.getCell(addr); cell.value = label;
    cell.font = { name: "Calibri", size: 9, bold: true, color: { argb: COLORS.textMuted } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.slateSoft } };
    cell.border = BORDER_THIN; cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
  });
  ["B71:F71", "G71:K71", "L71:P71", "B72:F72", "G72:K72", "L72:P72"].forEach((range) => dash.mergeCells(range));
  dash.getCell("B72").value = { formula: "SUM('One-Time Prepayment Planner'!F5:F10)", result: 0 };
  dash.getCell("G72").value = { formula: "SUM('One-Time Prepayment Planner'!J5:J10)", result: 0 };
  dash.getCell("L72").value = { formula: "SUM('One-Time Prepayment Planner'!K5:K10)", result: 0 };
  ["B72", "G72", "L72"].forEach((addr) => styleDataCell(dash.getCell(addr), { numFmt: INR_FMT, align: "center", bold: true }));
  dash.getRow(71).height = 28; dash.getRow(72).height = 26;
  dash.mergeCells("B73:P73");
  dash.getCell("B73").value = "Planning estimate only. The planner assumes immediate principal reduction; actual lender treatment, fees and payment date may change savings.";
  dash.getCell("B73").font = { name: "Calibri", size: 8, italic: true, color: { argb: COLORS.textMuted } };
  dash.getCell("B73").alignment = { wrapText: true, vertical: "middle" };
  dash.getRow(73).height = 25;

  // TAB 2: Loan Portfolio & Chart Data (Clean Structured Calculation Tab)
  const port = wb.addWorksheet("Loan Portfolio", { properties: { tabColor: { argb: COLORS.navyMid } } });
  port.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(
    port,
    "Loan Portfolio Inputs & Dashboard Summary Engine",
    "Edit light-blue loan cells in rows 5–10. Payment totals, How-We-Paid mode splits, and monthly trends update from Payment History.",
    "W"
  );
  styleTableHeader(port.getRow(4), 1, 23, COLORS.navyMid);
  [
    "Loan Name", "Lender", "Principal", "Rate %", "Tenure (Mo)", "Std EMI",
    "Extra / Mo", "# Payments", "Total Paid", "Principal Repaid", "Interest Paid",
    "Remaining Balance", "% Repaid", "Outstanding Rank", "Next EMI Due Date", "Due Status",
    "Standard Months Left", "With Extra Months", "Months Saved", "Std Future Interest", "Future Interest w/ Extra", "Interest Saved", "Est. Debt-Free Date",
  ].forEach((h, i) => (port.getRow(4).getCell(i + 1).value = h));

  for (let i = 0; i < 6; i++) {
    const rIdx = 5 + i;
    const row = port.getRow(rIdx);
    row.height = 22;
    const s = sampleLoans[i];
    if (s) {
      row.getCell(1).value = s[0];
      row.getCell(2).value = s[1];
      row.getCell(3).value = s[2];
      row.getCell(4).value = s[3];
      row.getCell(5).value = s[4];
      row.getCell(7).value = s[5];
      row.getCell(15).value = new Date(Date.UTC(2027, 0, [5, 8, 10, 15, 20, 25][i]));
    }
    const loanPays = s ? samplePayments.filter((p) => p[2] === s[0]) : [];
    const cnt = loanPays.length;
    const paidSum = loanPays.reduce((a, b) => a + b[7], 0);
    const prinSum = loanPays.reduce((a, b) => a + b[8], 0);
    const intSum = loanPays.reduce((a, b) => a + b[9], 0);
    const stdEmi = s
      ? Math.round((s[2] * (s[3] / 12) * Math.pow(1 + s[3] / 12, s[4])) / (Math.pow(1 + s[3] / 12, s[4]) - 1))
      : 0;

    row.getCell(6).value = { formula: `IF(OR(C${rIdx}<=0,E${rIdx}<=0),0,IFERROR(PMT(D${rIdx}/12,E${rIdx},-C${rIdx}),0))`, result: stdEmi };
    row.getCell(8).value = { formula: `IF(A${rIdx}="",0,COUNTIF('Payment History'!$C$5:$C$400,A${rIdx}))`, result: cnt };
    row.getCell(9).value = { formula: `IF(A${rIdx}="",0,SUMIFS('Payment History'!$H$5:$H$400,'Payment History'!$C$5:$C$400,A${rIdx}))`, result: paidSum };
    row.getCell(10).value = { formula: `IF(A${rIdx}="",0,SUMIFS('Payment History'!$I$5:$I$400,'Payment History'!$C$5:$C$400,A${rIdx}))`, result: prinSum };
    row.getCell(11).value = { formula: `IF(A${rIdx}="",0,SUMIFS('Payment History'!$J$5:$J$400,'Payment History'!$C$5:$C$400,A${rIdx}))`, result: intSum };
    row.getCell(12).value = { formula: `IF(C${rIdx}<=0,0,MAX(0,C${rIdx}-J${rIdx}))`, result: s ? Math.max(0, s[2] - prinSum) : 0 };
    row.getCell(13).value = { formula: `IFERROR(J${rIdx}/C${rIdx},0)`, result: s && s[2] > 0 ? prinSum / s[2] : 0 };
    row.getCell(14).value = {
      formula: `IF(OR(A${rIdx}="",L${rIdx}<=0),"",COUNTIFS($L$5:$L$10,">"&L${rIdx},$A$5:$A$10,"<>")+COUNTIFS($L$5:L${rIdx},L${rIdx},$A$5:A${rIdx},"<>"))`,
      result: s && Math.max(0, s[2] - prinSum) > 0
        ? sampleLoans.filter((loan, j) => {
            if (!loan) return false;
            const principalPaid = samplePayments.filter((p) => p[2] === loan[0]).reduce((a, b) => a + b[8], 0);
            const balance = Math.max(0, loan[2] - principalPaid);
            const currentBalance = Math.max(0, s[2] - prinSum);
            return balance > currentBalance || (balance === currentBalance && j <= i);
          }).length
        : "",
    };

    styleDataCell(row.getCell(1), { isInput: true, bold: true });
    styleDataCell(row.getCell(2), { isInput: true });
    styleDataCell(row.getCell(3), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(4), { isInput: true, numFmt: PCT_FMT, align: "right" });
    styleDataCell(row.getCell(5), { isInput: true, numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(6), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(7), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(8), { numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(9), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(10), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(11), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(12), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(13), { numFmt: PCT_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(14), { numFmt: INT_FMT, align: "center" });
    row.getCell(16).value = { formula: 'IF(A'+rIdx+'="","",IF(O'+rIdx+'=0,"Set due date",IF(COUNTIFS(\'Payment History\'!$C$5:$C$400,A'+rIdx+',\'Payment History\'!$E$5:$E$400,"Regular EMI",\'Payment History\'!$B$5:$B$400,">="&O'+rIdx+',\'Payment History\'!$B$5:$B$400,"<="&TODAY())>0,"Paid",IF(O'+rIdx+'<TODAY(),"Overdue",IF(O'+rIdx+'<=TODAY()+7,"Due Soon","On Track")))))', result: s ? "On Track" : "" };
    styleDataCell(row.getCell(15), { isInput: true, numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(16), { align: "center", bold: true });
    const currentBalance = s ? Math.max(0, s[2] - prinSum) : 0;
    const baseline = s ? calculatePayoff(currentBalance, s[3], stdEmi) : { months: 0, interest: 0 };
    const accelerated = s ? calculatePayoff(currentBalance, s[3], stdEmi + s[5]) : { months: 0, interest: 0 };
    const monthsSaved = baseline.months && accelerated.months ? Math.max(0, baseline.months - accelerated.months) : 0;
    const interestSaved = Math.max(0, baseline.interest - accelerated.interest);
    const payoffDate = accelerated.months ? new Date(Date.UTC(2026, 11, 18 + 0)) : null;
    if (payoffDate) payoffDate.setUTCMonth(payoffDate.getUTCMonth() + accelerated.months);
    const projectionFormulas = [
      'IF(OR(L'+rIdx+'<=0,F'+rIdx+'<=0),0,IF(D'+rIdx+'=0,ROUNDUP(L'+rIdx+'/F'+rIdx+',0),ROUNDUP(NPER(D'+rIdx+'/12,-F'+rIdx+',L'+rIdx+'),0)))',
      'IF(OR(L'+rIdx+'<=0,F'+rIdx+'+G'+rIdx+'<=0),0,IF(D'+rIdx+'=0,ROUNDUP(L'+rIdx+'/(F'+rIdx+'+G'+rIdx+'),0),ROUNDUP(NPER(D'+rIdx+'/12,-(F'+rIdx+'+G'+rIdx+'),L'+rIdx+'),0)))',
      'IF(OR(Q'+rIdx+'=0,R'+rIdx+'=0),0,MAX(0,Q'+rIdx+'-R'+rIdx+'))',
      'IF(OR(Q'+rIdx+'=0,L'+rIdx+'<=0),0,IF(D'+rIdx+'=0,0,(Q'+rIdx+'-1)*F'+rIdx+'+(L'+rIdx+'*(1+D'+rIdx+'/12)^(Q'+rIdx+'-1)-F'+rIdx+'*(((1+D'+rIdx+'/12)^(Q'+rIdx+'-1)-1)/(D'+rIdx+'/12)))*(1+D'+rIdx+'/12)-L'+rIdx+'))',
      'IF(OR(R'+rIdx+'=0,L'+rIdx+'<=0),0,IF(D'+rIdx+'=0,0,(R'+rIdx+'-1)*(F'+rIdx+'+G'+rIdx+')+(L'+rIdx+'*(1+D'+rIdx+'/12)^(R'+rIdx+'-1)-(F'+rIdx+'+G'+rIdx+')*(((1+D'+rIdx+'/12)^(R'+rIdx+'-1)-1)/(D'+rIdx+'/12)))*(1+D'+rIdx+'/12)-L'+rIdx+'))',
      'IF(OR(T'+rIdx+'=0,U'+rIdx+'=0),0,MAX(0,T'+rIdx+'-U'+rIdx+'))',
      'IF(R'+rIdx+'=0,"",EDATE(TODAY(),R'+rIdx+'))'
    ];
    const projectionResults = [baseline.months, accelerated.months, monthsSaved, baseline.interest, accelerated.interest, interestSaved, payoffDate];
    for (let c = 0; c < projectionFormulas.length; c++) {
      const cell = row.getCell(17 + c);
      cell.value = { formula: projectionFormulas[c], result: projectionResults[c] };
      styleDataCell(cell, { numFmt: c === 3 || c === 4 || c === 5 ? INR_FMT : c === 6 ? DATE_FMT : INT_FMT, align: c >= 3 && c <= 5 ? "right" : "center", bold: c === 5 || c === 6 });
    }
  }

  // How We Paid Mode Breakdown (A15:D21)
  port.getCell("A14").value = "How We Paid — Payment Mode Summary";
  port.getCell("A14").font = { name: "Calibri", size: 11, bold: true, color: { argb: COLORS.navy } };
  styleTableHeader(port.getRow(15), 1, 4, COLORS.indigo);
  ["Payment Mode", "# Payments", "Amount Paid", "% Share"].forEach((h, i) => (port.getRow(15).getCell(i + 1).value = h));
  modes.forEach((mode, idx) => {
    const rIdx = 16 + idx;
    const row = port.getRow(rIdx);
    row.height = 21;
    const matches = samplePayments.filter((p) => p[5] === mode);
    const mAmt = matches.reduce((a, b) => a + b[7], 0);
    row.getCell(1).value = mode;
    row.getCell(2).value = { formula: `COUNTIF('Payment History'!$F$5:$F$400,A${rIdx})`, result: matches.length };
    row.getCell(3).value = { formula: `SUMIFS('Payment History'!$H$5:$H$400,'Payment History'!$F$5:$F$400,A${rIdx})`, result: mAmt };
    row.getCell(4).value = { formula: `IFERROR(C${rIdx}/SUM($C$16:$C$21),0)`, result: mAmt / totalPaidAll };
    styleDataCell(row.getCell(1), { bold: true });
    styleDataCell(row.getCell(2), { numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(3), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(4), { numFmt: PCT_FMT, align: "right" });
  });

  // Portfolio Share Helper (A24:B27)
  styleTableHeader(port.getRow(24), 1, 2, COLORS.navyMid);
  port.getRow(24).getCell(1).value = "Portfolio Split";
  port.getRow(24).getCell(2).value = "Amount (₹)";
  [
    ["Principal Repaid", "SUM(J5:J10)", totalPrinPaid],
    ["Remaining Principal", "SUM(L5:L10)", totalRemBal],
    ["Interest Paid", "SUM(K5:K10)", totalIntPaid],
  ].forEach(([lbl, f, res], idx) => {
    const r = 25 + idx;
    port.getRow(r).getCell(1).value = lbl as string;
    port.getRow(r).getCell(2).value = { formula: f as string, result: res as number };
    styleDataCell(port.getRow(r).getCell(1), { bold: true });
    styleDataCell(port.getRow(r).getCell(2), { numFmt: INR_FMT, align: "right" });
  });

  // Monthly Trend Table (F15:J21)
  port.getCell("F14").value = "Monthly EMI vs. Prepayment Cash Outflow Trend (Jul–Dec 2026)";
  port.getCell("F14").font = { name: "Calibri", size: 11, bold: true, color: { argb: COLORS.navy } };
  styleTableHeader(port.getRow(15), 6, 10, COLORS.teal);
  ["Month Start", "Month", "Regular EMI", "Extra Prepay", "Total Outflow"].forEach((h, i) => (port.getRow(15).getCell(6 + i).value = h));
  for (let i = 0; i < 6; i++) {
    const rIdx = 16 + i;
    const row = port.getRow(rIdx);
    const dt = new Date(Date.UTC(2026, 6 + i, 1));
    const mStr = dt.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
    const monthPays = samplePayments.filter((p) => p[1].getUTCMonth() === 6 + i);
    const regSum = monthPays.filter((p) => p[4] === "Regular EMI").reduce((a, b) => a + b[7], 0);
    const preSum = monthPays.filter((p) => p[4] !== "Regular EMI").reduce((a, b) => a + b[7], 0);

    row.getCell(6).value = dt;
    row.getCell(7).value = { formula: `TEXT(F${rIdx},"mmm yyyy")`, result: mStr };
    row.getCell(8).value = { formula: `SUMIFS('Payment History'!$H$5:$H$400,'Payment History'!$E$5:$E$400,"Regular EMI",'Payment History'!$B$5:$B$400,">="&F${rIdx},'Payment History'!$B$5:$B$400,"<="&EOMONTH(F${rIdx},0))`, result: regSum };
    row.getCell(9).value = { formula: `SUMIFS('Payment History'!$H$5:$H$400,'Payment History'!$E$5:$E$400,"<>Regular EMI",'Payment History'!$B$5:$B$400,">="&F${rIdx},'Payment History'!$B$5:$B$400,"<="&EOMONTH(F${rIdx},0))`, result: preSum };
    row.getCell(10).value = { formula: `H${rIdx}+I${rIdx}`, result: regSum + preSum };

    styleDataCell(row.getCell(6), { numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(7), { bold: true, align: "center" });
    styleDataCell(row.getCell(8), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(9), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(10), { numFmt: INR_FMT, align: "right", bold: true });
  }
  [24, 15, 15, 11, 12, 13, 13, 12, 14, 15, 14, 16, 11, 15, 18, 16, 18, 18, 14, 20, 22, 17, 19].forEach((w, i) => (port.getColumn(i + 1).width = w));

  // TAB 3: Payment History
  const hist = wb.addWorksheet("Payment History", { properties: { tabColor: { argb: COLORS.teal } } });
  hist.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(
    hist,
    "EMI Payment History & How-We-Paid Ledger",
    "Log every EMI & Extra Prepayment here. Pick Loan Name, Payment Type & Payment Mode from dropdowns.",
    "M"
  );
  styleTableHeader(hist.getRow(4), 1, 13, COLORS.indigo);
  [
    "Payment ID", "Payment Date", "Loan Name", "Inst #", "Payment Type",
    "Payment Mode (How Paid)", "Paid From Account", "Total Paid", "Principal Paid",
    "Interest Paid", "UTR / Receipt #", "Status", "Notes",
  ].forEach((h, i) => (hist.getRow(4).getCell(i + 1).value = h));

  for (let i = 0; i < 300; i++) {
    const rIdx = 5 + i;
    const row = hist.getRow(rIdx);
    row.height = 20;
    const s = samplePayments[i];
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
      row.getCell(10).value = s[9];
      row.getCell(11).value = s[10];
      row.getCell(12).value = s[11];
      row.getCell(13).value = s[12];
    }
    row.getCell(3).dataValidation = { type: "list", allowBlank: true, formulae: ["='Loan Portfolio'!$A$5:$A$10"] };
    row.getCell(5).dataValidation = { type: "list", allowBlank: true, formulae: ['"Regular EMI,Extra Prepayment,Part-Closure"'] };
    row.getCell(6).dataValidation = { type: "list", allowBlank: true, formulae: ['"Auto-Debit (NACH),UPI,Bank Transfer (NEFT/IMPS),Cash,Cheque,Debit Card"'] };
    row.getCell(12).dataValidation = { type: "list", allowBlank: true, formulae: ['"Paid - On Time,Paid - Late,Prepayment,Pending"'] };

    styleDataCell(row.getCell(1), { isInput: true, align: "center" });
    styleDataCell(row.getCell(2), { isInput: true, numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(3), { isInput: true });
    styleDataCell(row.getCell(4), { isInput: true, numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(5), { isInput: true, align: "center" });
    styleDataCell(row.getCell(6), { isInput: true, align: "center" });
    styleDataCell(row.getCell(7), { isInput: true });
    styleDataCell(row.getCell(8), { isInput: true, numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(9), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(10), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(11), { isInput: true, align: "center" });
    styleDataCell(row.getCell(12), { isInput: true, align: "center", bold: true });
    styleDataCell(row.getCell(13), { isInput: true });
  }
  [12, 14, 22, 9, 17, 24, 19, 14, 14, 14, 16, 15, 28].forEach((w, i) => (hist.getColumn(i + 1).width = w));

  // TAB 4: Monthly EMI Tracker
  const cal = wb.addWorksheet("Monthly EMI Tracker");
  cal.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(cal, "Monthly EMI Obligation vs. Paid Status Calendar", "Automatically tracks scheduled EMIs against logged payments.", "G");
  styleTableHeader(cal.getRow(4), 1, 7, COLORS.navyMid);
  ["Month Start", "Month", "Expected Total EMI", "Actual EMI Paid", "Extra Prepayments", "Remaining EMI Due", "Month Status"].forEach(
    (h, idx) => (cal.getRow(4).getCell(idx + 1).value = h)
  );
  for (let m = 0; m < 12; m++) {
    const rIdx = 5 + m;
    const row = cal.getRow(rIdx);
    row.height = 21;
    const dt = new Date(Date.UTC(2026, m, 1));
    const mPays = samplePayments.filter((p) => p[1].getUTCMonth() === m);
    const regSum = mPays.filter((p) => p[4] === "Regular EMI").reduce((a, b) => a + b[7], 0);
    const preSum = mPays.filter((p) => p[4] !== "Regular EMI").reduce((a, b) => a + b[7], 0);
    const expected = 62670;
    row.getCell(1).value = dt;
    row.getCell(2).value = { formula: `TEXT(A${rIdx},"mmm yyyy")`, result: dt.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }) };
    row.getCell(3).value = { formula: `SUM('Loan Portfolio'!$F$5:$F$10)`, result: expected };
    row.getCell(4).value = { formula: `SUMIFS('Payment History'!$H$5:$H$400,'Payment History'!$E$5:$E$400,"Regular EMI",'Payment History'!$B$5:$B$400,">="&A${rIdx},'Payment History'!$B$5:$B$400,"<="&EOMONTH(A${rIdx},0))`, result: regSum };
    row.getCell(5).value = { formula: `SUMIFS('Payment History'!$H$5:$H$400,'Payment History'!$E$5:$E$400,"<>Regular EMI",'Payment History'!$B$5:$B$400,">="&A${rIdx},'Payment History'!$B$5:$B$400,"<="&EOMONTH(A${rIdx},0))`, result: preSum };
    row.getCell(6).value = { formula: `MAX(0,C${rIdx}-D${rIdx})`, result: Math.max(0, expected - regSum) };
    row.getCell(7).value = { formula: `IF(D${rIdx}>=C${rIdx}-5,"Fully Paid",IF(D${rIdx}>0,"Partial Paid","Upcoming / Unpaid"))`, result: regSum >= expected - 5 ? "Fully Paid" : regSum > 0 ? "Partial Paid" : "Upcoming / Unpaid" };

    styleDataCell(row.getCell(1), { numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(2), { bold: true, align: "center" });
    styleDataCell(row.getCell(3), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(4), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(5), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(6), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(7), { align: "center", bold: true });
  }
  [14, 14, 18, 18, 18, 18, 20].forEach((w, i) => (cal.getColumn(i + 1).width = w));

  // TAB 5: One-Time Prepayment Planner — compares tenure reduction vs EMI reduction.
  const pre = wb.addWorksheet("One-Time Prepayment Planner", { properties: { tabColor: { argb: COLORS.teal } } });
  pre.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(pre, "One-Time Prepayment Strategy Planner", "Enter a planned lump-sum amount and date. Compare keeping EMI (reduce tenure) with keeping tenure (reduce EMI). Savings assume the lump sum reduces principal immediately; the date is a planning reference.", "K");
  styleTableHeader(pre.getRow(4), 1, 11, COLORS.navyMid);
  ["Loan Name", "Current Balance", "Rate %", "Current EMI", "Baseline Months", "One-Time Prepayment", "Planned Payment Date", "New EMI — Keep Tenure", "Months — Keep EMI", "Interest Saved — Keep EMI", "Interest Saved — Keep Tenure"].forEach((h, i) => (pre.getRow(4).getCell(i + 1).value = h));
  for (let i = 0; i < 6; i++) {
    const r = 5 + i;
    const loan = sampleLoans[i];
    const loanRow = 5 + i;
    const paidPrincipal = loan ? samplePayments.filter((p) => p[2] === loan[0]).reduce((a, p) => a + p[8], 0) : 0;
    const balance = loan ? Math.max(0, loan[2] - paidPrincipal) : 0;
    const emi = loan ? Math.round((loan[2] * (loan[3] / 12) * Math.pow(1 + loan[3] / 12, loan[4])) / (Math.pow(1 + loan[3] / 12, loan[4]) - 1)) : 0;
    const baseline = loan ? calculatePayoff(balance, loan[3], emi) : { months: 0, interest: 0 };
    const lump = 0;
    const postLump = Math.max(0, balance - lump);
    const tenureScenario = loan ? calculatePayoff(postLump, loan[3], emi) : { months: 0, interest: 0 };
    const reducedEmi = loan && baseline.months > 0 && postLump > 0
      ? (loan[3] === 0 ? postLump / baseline.months : (postLump * (loan[3] / 12) * Math.pow(1 + loan[3] / 12, baseline.months)) / (Math.pow(1 + loan[3] / 12, baseline.months) - 1))
      : 0;
    const emiScenario = loan ? calculatePayoff(postLump, loan[3], reducedEmi) : { months: 0, interest: 0 };
    pre.getRow(r).height = 24;
    pre.getCell("A" + r).value = { formula: "'Loan Portfolio'!A" + loanRow, result: loan ? loan[0] : "" };
    pre.getCell("B" + r).value = { formula: "'Loan Portfolio'!L" + loanRow, result: balance };
    pre.getCell("C" + r).value = { formula: "'Loan Portfolio'!D" + loanRow, result: loan ? loan[3] : 0 };
    pre.getCell("D" + r).value = { formula: "'Loan Portfolio'!F" + loanRow, result: emi };
    pre.getCell("E" + r).value = { formula: "'Loan Portfolio'!Q" + loanRow, result: baseline.months };
    pre.getCell("F" + r).value = 0;
    pre.getCell("G" + r).value = null;
    pre.getCell("H" + r).value = { formula: 'IF(OR(A' + r + '="",B' + r + '<=F' + r + ',E' + r + '<=0),0,IF(C' + r + '=0,(B' + r + '-F' + r + ')/E' + r + ',-PMT(C' + r + '/12,E' + r + ',B' + r + '-F' + r + ')))', result: reducedEmi };
    pre.getCell("I" + r).value = { formula: 'IF(OR(A' + r + '="",B' + r + '<=F' + r + ',D' + r + '<=0),0,IF(C' + r + '=0,ROUNDUP((B' + r + '-F' + r + ')/D' + r + ',0),ROUNDUP(NPER(C' + r + '/12,-D' + r + ',B' + r + '-F' + r + '),0)))', result: tenureScenario.months };
    pre.getCell("J" + r).value = { formula: \`IF(OR(A\${r}="",F\${r}<=0,F\${r}>=B\${r},I\${r}<=0,C\${r}<=0),0,MAX(0,'Loan Portfolio'!T\${loanRow}-((I\${r}-1)*D\${r}+(B\${r}-F\${r})*(1+C\${r}/12)^I\${r}-D\${r}*(((1+C\${r}/12)^I\${r}-1)/(C\${r}/12))-(B\${r}-F\${r}))))\`, result: Math.max(0, baseline.interest - tenureScenario.interest) };
    pre.getCell("K" + r).value = { formula: \`IF(OR(A\${r}="",F\${r}<=0,F\${r}>=B\${r},E\${r}<=0,C\${r}<=0),0,MAX(0,'Loan Portfolio'!T\${loanRow}-((E\${r}-1)*H\${r}+(B\${r}-F\${r})*(1+C\${r}/12)^E\${r}-H\${r}*(((1+C\${r}/12)^E\${r}-1)/(C\${r}/12))-(B\${r}-F\${r}))))\`, result: Math.max(0, baseline.interest - emiScenario.interest) };
    for (let c = 1; c <= 11; c++) styleDataCell(pre.getRow(r).getCell(c), { numFmt: [2,4,6,8,10,11].includes(c) ? INR_FMT : c === 7 ? DATE_FMT : c === 3 ? PCT_FMT : INT_FMT, align: c === 1 ? "left" : "right", bold: [8,10,11].includes(c), isInput: [6,7].includes(c) });
  }
  pre.mergeCells("A13:K13");
  pre.getCell("A13").value = "Decision guide: Keep EMI to shorten the loan and usually maximize interest savings. Keep tenure to lower monthly EMI and improve cash flow. Savings assume immediate principal reduction; the date is a planning reference only. Fees and lender rules may change actual results.";
  pre.getCell("A13").font = { name: "Calibri", size: 9, italic: true, color: { argb: COLORS.textMuted } };
  pre.getCell("A13").alignment = { wrapText: true, vertical: "middle" };
  pre.getRow(13).height = 34;
  [24,18,12,17,16,21,19,22,18,23,24].forEach((w, i) => (pre.getColumn(i + 1).width = w));
  for (let r = 5; r <= 10; r++) {
    pre.getCell("F" + r).dataValidation = { type: "decimal", operator: "between", formulae: [0, 100000000], allowBlank: true };
    pre.getCell("G" + r).dataValidation = { type: "date", operator: "greaterThanOrEqual", formulae: [1], allowBlank: true };
  }

  // TAB 6: Rolling 12-month EMI Payment Calendar for all six loan slots.
  const emiCal = wb.addWorksheet("EMI Payment Calendar", { properties: { tabColor: { argb: COLORS.indigo } } });
  emiCal.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(emiCal, "12-Month EMI Payment Calendar", "A rolling schedule generated from each loan's Next EMI Due Date. Record actual payments in Payment History; calendar status updates from the ledger.", "F");
  styleTableHeader(emiCal.getRow(4), 1, 6, COLORS.navyMid);
  ["Scheduled EMI Date", "Loan Name", "Lender", "Expected EMI", "Payment Status", "Payment Logged"].forEach((h, i) => (emiCal.getRow(4).getCell(i + 1).value = h));
  let calRow = 5;
  for (let loanIndex = 0; loanIndex < 6; loanIndex++) {
    const loanRow = 5 + loanIndex;
    const loan = sampleLoans[loanIndex];
    for (let month = 0; month < 12; month++) {
      const r = calRow++;
      const baseDate = loan ? new Date(Date.UTC(2027, 0, [5, 8, 10, 15, 20, 25][loanIndex])) : null;
      if (baseDate) baseDate.setUTCMonth(baseDate.getUTCMonth() + month);
      const dateFormula = month === 0
        ? "IF('Loan Portfolio'!O" + loanRow + "=0,\"\",'Loan Portfolio'!O" + loanRow + ")"
        : 'IF(A' + (r - 1) + '="","",EDATE(A' + (r - 1) + ',1))';
      emiCal.getCell("A" + r).value = { formula: dateFormula, result: baseDate };
      emiCal.getCell("B" + r).value = { formula: 'IF(A' + r + '="","",\'Loan Portfolio\'!A' + loanRow + ')', result: loan ? loan[0] : "" };
      emiCal.getCell("C" + r).value = { formula: 'IF(A' + r + '="","",\'Loan Portfolio\'!B' + loanRow + ')', result: loan ? loan[1] : "" };
      const emi = loan ? Math.round((loan[2] * (loan[3] / 12) * Math.pow(1 + loan[3] / 12, loan[4])) / (Math.pow(1 + loan[3] / 12, loan[4]) - 1)) : 0;
      emiCal.getCell("D" + r).value = { formula: 'IF(B' + r + '="",0,\'Loan Portfolio\'!F' + loanRow + ')', result: emi };
      emiCal.getCell("E" + r).value = { formula: 'IF(A' + r + '="","",IF(COUNTIFS(\'Payment History\'!$C$5:$C$400,B' + r + ',\'Payment History\'!$E$5:$E$400,"Regular EMI",\'Payment History\'!$B$5:$B$400,">="&A' + r + ',\'Payment History\'!$B$5:$B$400,"<="&EOMONTH(A' + r + ',0))>0,"Paid",IF(A' + r + '<TODAY(),"Overdue",IF(A' + r + '<=TODAY()+7,"Due Soon","Upcoming"))))', result: "Upcoming" };
      emiCal.getCell("F" + r).value = { formula: 'IF(E' + r + '="Paid","Yes","")', result: "" };
      styleDataCell(emiCal.getCell("A" + r), { numFmt: DATE_FMT, align: "center" });
      styleDataCell(emiCal.getCell("B" + r), { bold: true });
      styleDataCell(emiCal.getCell("C" + r), {});
      styleDataCell(emiCal.getCell("D" + r), { numFmt: INR_FMT, align: "right" });
      styleDataCell(emiCal.getCell("E" + r), { align: "center", bold: true });
      styleDataCell(emiCal.getCell("F" + r), { align: "center" });
    }
  }
  [18,24,22,18,18,16].forEach((w, i) => (emiCal.getColumn(i + 1).width = w));
  emiCal.autoFilter = "A4:F" + (calRow - 1);

  // TAB 5 & 6: Loan 1 & Loan 2 Schedules
  const buildSchedule = (sheetName: string, loanRow: number) => {
    const ws = wb.addWorksheet(sheetName);
    ws.views = [{ state: "frozen", ySplit: 4 }];
    styleTitleBanner(
      ws,
      `${sampleLoans[loanRow - 5]?.[0] ?? "Loan"} — Amortization & Lump-Sum Prepayment Schedule`,
      "Linked directly to Loan Portfolio inputs. Enter one-time prepayments in Extra Lump Sum.",
      "H"
    );
    styleTableHeader(ws.getRow(4), 1, 8, COLORS.navyMid);
    ["Month #", "Opening Balance", "Monthly Payment", "Extra Lump Sum", "Interest Charged", "Principal Repaid", "Closing Balance", "Status"].forEach(
      (h, i) => (ws.getRow(4).getCell(i + 1).value = h)
    );
    const p = sampleLoans[loanRow - 5][2];
    const rMonthly = sampleLoans[loanRow - 5][3] / 12;
    const n = sampleLoans[loanRow - 5][4];
    const stdEmi = (p * rMonthly * Math.pow(1 + rMonthly, n)) / (Math.pow(1 + rMonthly, n) - 1);
    const payTotal = stdEmi + sampleLoans[loanRow - 5][5];
    let bal = p;
    for (let m = 1; m <= 120; m++) {
      const rIdx = 4 + m;
      const row = ws.getRow(rIdx);
      row.height = 19;
      const open = bal;
      const interest = open > 0 ? open * rMonthly : 0;
      const mPay = open > 0 ? Math.min(open + interest, payTotal) : 0;
      const prin = open > 0 ? Math.min(open, Math.max(0, mPay - interest)) : 0;
      const close = Math.max(0, open - prin);
      bal = close;
      row.getCell(1).value = m;
      row.getCell(2).value = m === 1 ? { formula: `'Loan Portfolio'!C${loanRow}`, result: open } : { formula: `G${rIdx - 1}`, result: open };
      row.getCell(3).value = { formula: `IF(B${rIdx}<=0,0,MIN(B${rIdx}+E${rIdx},'Loan Portfolio'!$F$${loanRow}+'Loan Portfolio'!$G$${loanRow}))`, result: mPay };
      row.getCell(4).value = 0;
      row.getCell(5).value = { formula: `IF(B${rIdx}<=0,0,B${rIdx}*('Loan Portfolio'!$D$${loanRow}/12))`, result: interest };
      row.getCell(6).value = { formula: `IF(B${rIdx}<=0,0,MIN(B${rIdx},MAX(0,C${rIdx}-E${rIdx})+D${rIdx}))`, result: prin };
      row.getCell(7).value = { formula: `MAX(0,B${rIdx}-F${rIdx})`, result: close };
      row.getCell(8).value = { formula: `IF(G${rIdx}<=0.5,"Paid Off","Active")`, result: close <= 0.5 ? "Paid Off" : "Active" };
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
  buildSchedule("Loan 1 Schedule", 5);
  buildSchedule("Loan 2 Schedule", 6);

  addInstructionsSheet(wb, "Pro Multi-Loan & Payment Planner", [
    ["1. Enter Your Loans", "Open the Loan Portfolio tab (rows 5–10) and fill light-blue cells with Loan Name, Lender, Principal, Rate %, Tenure, planned Extra/Mo, and Next EMI Due Date in column O."],
    ["2. Log EMIs & How Paid", "Go to Payment History and record every EMI or Extra Prepayment with Payment Mode (Auto-Debit NACH, UPI, Bank Transfer, Cash, Cheque, Card)."],
    ["3. Prepayment & Payoff Forecast", "On Loan Portfolio, review Standard Months Left vs With Extra Months, Months Saved, projected future interest saved, and estimated debt-free date. Extra / Mo assumes the regular EMI stays unchanged and extra cash reduces tenure."],
    ["4. Compare a One-Time Lump Sum", "Open One-Time Prepayment Planner. Enter a planned lump-sum amount and date for each loan. Compare keeping EMI (shorter tenure) against keeping tenure (lower EMI). These are estimates; lender fees, rate resets, and payment timing can change results."],
    ["5. Track Upcoming Installments", "Open EMI Payment Calendar for a rolling 12-month view across all six loans. Log actual Regular EMI entries in Payment History so calendar statuses update. The next due date remains editable in Loan Portfolio column O."],
    ["4. Executive Dashboard", "Return to Executive Dashboard for the loan payoff and prepayment-savings comparison alongside upcoming EMI due dates."],
  ]);

  await wb.xlsx.writeFile(path.join(OUTPUT_DIR, "pro-multi-loan-emi-planner.xlsx"));
}

// ============================================================================
// 2. PRO DAILY SALES & STOCK CONTROL SHEET
// ============================================================================
async function buildProSalesInventoryWorkbook(): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "NeatGrid";
  wb.created = new Date("2026-12-17T00:00:00Z");
  wb.calcProperties.fullCalcOnLoad = true;

  const sampleSkus: Array<[string, string, string, number, number, number, number]> = [
    ["GR-101", "Basmati Rice 5kg", "Groceries", 410, 520, 40, 8],
    ["GR-102", "Sunflower Oil 1L", "Groceries", 132, 165, 65, 12],
    ["BV-201", "Premium Assam Tea 500g", "Beverages", 185, 240, 35, 8],
    ["HH-301", "Liquid Dishwash 750ml", "Household", 92, 130, 30, 10],
    ["SN-401", "Roasted Almonds 250g", "Snacks", 210, 285, 28, 6],
  ];

  const sampleSales: Array<[Date, string, string, number, string, number, number, string]> = [
    [new Date("2026-07-05"), "INV-1001", "GR-101", 8, "UPI", 4160, 0, "July opening week"],
    [new Date("2026-07-18"), "INV-1002", "GR-102", 14, "Cash", 2310, 40, "Walk-in retail"],
    [new Date("2026-08-06"), "INV-1003", "BV-201", 12, "UPI", 2880, 0, "Bulk office pantry"],
    [new Date("2026-08-21"), "INV-1004", "HH-301", 15, "Card", 1950, 0, "Supermarket lot"],
    [new Date("2026-09-09"), "INV-1005", "GR-101", 10, "UPI", 5200, 100, "Festive season orders"],
    [new Date("2026-09-22"), "INV-1006", "SN-401", 10, "Cash", 2850, 50, "Gift packs"],
    [new Date("2026-10-08"), "INV-1007", "GR-102", 18, "Bank Transfer", 2970, 0, "Hotel supply"],
    [new Date("2026-10-25"), "INV-1008", "BV-201", 10, "UPI", 2400, 0, "Diwali restock buyers"],
    [new Date("2026-11-04"), "INV-1009", "GR-101", 9, "UPI", 4680, 0, "Counter billing"],
    [new Date("2026-11-19"), "INV-1010", "SN-401", 12, "Card", 3420, 60, "Corporate hamper"],
    [new Date("2026-12-03"), "INV-1011", "HH-301", 8, "Cash", 1040, 0, "Walk-in"],
    [new Date("2026-12-12"), "INV-1012", "GR-102", 12, "UPI", 1980, 0, "Weekend rush"],
  ];

  const samplePurchases: Array<[Date, string, string, number, string, string, string, number, string]> = [
    [new Date("2026-07-02"), "Stock Restock", "GR-101", 15, "Metro Wholesale", "Stock Purchase", "Bank Transfer", 6150, "Rice bags lot"],
    [new Date("2026-07-10"), "Shop Expense", "", 0, "Shop Owner", "Rent & Maintenance", "Bank Transfer", 8500, "July rent"],
    [new Date("2026-08-03"), "Shop Expense", "", 0, "MSEB Power", "Utilities & Internet", "UPI", 1850, "Electricity"],
    [new Date("2026-09-04"), "Stock Restock", "BV-201", 10, "Tea Depot", "Stock Purchase", "UPI", 1850, "Tea replenishment"],
    [new Date("2026-10-05"), "Shop Expense", "", 0, "Staff Payroll", "Staff & Wages", "Cash", 6500, "Helper wages"],
    [new Date("2026-11-06"), "Shop Expense", "", 0, "PackWell", "Packaging & Delivery", "UPI", 1450, "Bags & cartons"],
    [new Date("2026-12-01"), "Shop Expense", "", 0, "Shop Owner", "Rent & Maintenance", "Bank Transfer", 8500, "December rent"],
  ];

  const netSalesTotal = sampleSales.reduce((a, s) => a + (s[5] - s[6]), 0);
  const cashTotal = sampleSales.filter((s) => s[4] === "Cash").reduce((a, s) => a + (s[5] - s[6]), 0);
  const digitalTotal = netSalesTotal - cashTotal;
  const expTotal = samplePurchases.reduce((a, p) => a + p[7], 0);
  const netFlow = netSalesTotal - expTotal;

  // TAB 1: Executive Visual Dashboard
  const dash = wb.addWorksheet("Dashboard", { properties: { tabColor: { argb: COLORS.indigo } } });
  paintDashboardCanvas(dash, 70);
  styleDashBanner(
    dash,
    "Small Business Sales, Expenses & Stock Dashboard",
    "Live revenue trends, payment-mode collections, category outflows, and SKU stock health.",
    "FY 2026–27  ·  INR (₹)  ·  LIVE"
  );

  styleDashKpiCard(
    dash, 2, 4, "B", "D", COLORS.indigo,
    "TOTAL SALES REVENUE",
    "SUM('Daily Sales'!I5:I500)", netSalesTotal, INR_FMT,
    `=COUNT('Daily Sales'!I5:I500)&" bills logged"`,
    `${sampleSales.length} bills logged`, COLORS.green
  );
  styleDashKpiCard(
    dash, 6, 8, "F", "H", COLORS.teal,
    "UPI, CARD & BANK SALES",
    `SUMIFS('Daily Sales'!I5:I500,'Daily Sales'!F5:F500,"UPI")+SUMIFS('Daily Sales'!I5:I500,'Daily Sales'!F5:F500,"Card")+SUMIFS('Daily Sales'!I5:I500,'Daily Sales'!F5:F500,"Bank Transfer")`,
    digitalTotal, INR_FMT,
    `="Cash counter: "&TEXT(SUMIFS('Daily Sales'!I5:I500,'Daily Sales'!F5:F500,"Cash"),"₹#,##0")`,
    `Cash counter: ₹${cashTotal.toLocaleString("en-IN")}`, COLORS.textMuted
  );
  styleDashKpiCard(
    dash, 10, 12, "J", "L", COLORS.amber,
    "EXPENSES & STOCK RESTOCK",
    "SUM('Purchases & Expenses'!H5:H500)", expTotal, INR_FMT,
    `=COUNT('Purchases & Expenses'!H5:H500)&" outflow bills"`,
    `${samplePurchases.length} outflow bills`, COLORS.amberText
  );
  styleDashKpiCard(
    dash, 14, 16, "N", "P", COLORS.green,
    "NET OPERATING CASH FLOW",
    "B7-J7", netFlow, INR_FMT,
    `="Operating margin: "&TEXT(IFERROR(N7/B7,0),"0.0%")`,
    `Operating margin: ${((netFlow / netSalesTotal) * 100).toFixed(1)}%`, COLORS.green
  );

  styleChartCardFrame(dash, 2, 8, "B", "H", 10, 23, "6-Month Sales Revenue vs. Net Cash Flow Trend");
  styleChartCardFrame(dash, 10, 16, "J", "P", 10, 23, "How Customers Paid — Sales Payment Mode Share");
  styleChartCardFrame(dash, 2, 8, "B", "H", 25, 38, "Outflow Category Breakdown (Restock, Rent, Staff, Utilities)");
  styleChartCardFrame(dash, 10, 16, "J", "P", 25, 38, "Monthly Sales vs. Stock Restock vs. Shop Expenses");

  // Bottom panels: actionable low-stock alerts + ranked product performance.
  styleSummaryPanelHeader(dash, 2, 8, "B", "H", 40, "Low Stock Alerts — Reorder Watchlist");
  dash.getRow(41).height = 20;
  dash.mergeCells("B41:D41");
  dash.getRow(41).getCell(2).value = "Product";
  dash.getRow(41).getCell(5).value = "SKU";
  dash.getRow(41).getCell(6).value = "Current";
  dash.getRow(41).getCell(7).value = "Order Qty";
  dash.getRow(41).getCell(8).value = "Alert";
  for (let c = 2; c <= 8; c++) {
    const cc = dash.getRow(41).getCell(c);
    cc.font = { name: "Calibri", size: 9, bold: true, color: { argb: COLORS.textMuted } };
    cc.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.slateSoft } };
    cc.border = BORDER_THIN;
    cc.alignment = { vertical: "middle", horizontal: c <= 4 ? "left" : c === 8 ? "center" : "right" };
  }
  const sampleAlertRows = sampleSkus.map((sku, idx) => {
    const rec = samplePurchases.filter((p) => p[2] === sku[0] && p[1] === "Stock Restock").reduce((a, b) => a + b[3], 0);
    const sold = sampleSales.filter((sl) => sl[2] === sku[0]).reduce((a, b) => a + b[3], 0);
    const curr = sku[5] + rec - sold;
    const status = curr <= 0 ? "Out of Stock" : curr <= sku[6] ? "Low Stock" : "In Stock";
    return { sku, idx, curr, status, orderQty: Math.max(2 * sku[6] - curr, 0) };
  }).filter((item) => item.status !== "In Stock").sort((a, b) => a.curr - b.curr || a.idx - b.idx);
  for (let idx = 0; idx < 5; idx++) {
    const r = 42 + idx;
    const sample = sampleAlertRows[idx];
    const srcR = sample ? 5 + sample.idx : 5;
    const rank = idx + 1;
    dash.getRow(r).height = 20;
    dash.mergeCells(`B${r}:D${r}`);
    dash.getRow(r).getCell(2).value = {
      formula: `IFERROR(INDEX('Inventory & Stock'!$B$5:$B$104,MATCH(ROWS($B$42:B${r}),'Inventory & Stock'!$R$5:$R$104,0)),"—")`,
      result: sample ? sample.sku[1] : "—",
    };
    dash.getRow(r).getCell(5).value = {
      formula: `IFERROR(INDEX('Inventory & Stock'!$A$5:$A$104,MATCH(ROWS($B$42:B${r}),'Inventory & Stock'!$R$5:$R$104,0)),"")`,
      result: sample?.sku[0] ?? "",
    };
    dash.getRow(r).getCell(6).value = {
      formula: `IFERROR(INDEX('Inventory & Stock'!$I$5:$I$104,MATCH(ROWS($B$42:B${r}),'Inventory & Stock'!$R$5:$R$104,0)),"")`,
      result: sample?.curr ?? "",
    };
    dash.getRow(r).getCell(7).value = {
      formula: `IFERROR(INDEX('Inventory & Stock'!$N$5:$N$104,MATCH(ROWS($B$42:B${r}),'Inventory & Stock'!$R$5:$R$104,0)),"")`,
      result: sample?.orderQty ?? "",
    };
    dash.getRow(r).getCell(8).value = {
      formula: `IFERROR(INDEX('Inventory & Stock'!$K$5:$K$104,MATCH(ROWS($B$42:B${r}),'Inventory & Stock'!$R$5:$R$104,0)),"—")`,
      result: sample?.status ?? "—",
    };
    styleDataCell(dash.getRow(r).getCell(2), { bold: true });
    styleDataCell(dash.getRow(r).getCell(3), {});
    styleDataCell(dash.getRow(r).getCell(4), {});
    styleDataCell(dash.getRow(r).getCell(5), { align: "center" });
    styleDataCell(dash.getRow(r).getCell(6), { numFmt: INT_FMT, align: "right", bold: true });
    styleDataCell(dash.getRow(r).getCell(7), { numFmt: INT_FMT, align: "right" });
    styleDataCell(dash.getRow(r).getCell(8), {
      align: "center",
      bold: true,
      bg: sample?.status === "Out of Stock" ? COLORS.redSoft : sample?.status === "Low Stock" ? COLORS.amberSoft : COLORS.slateSoft,
      textColor: sample?.status === "Out of Stock" ? COLORS.redText : sample?.status === "Low Stock" ? COLORS.amberText : COLORS.textMuted,
    });
  }

  styleSummaryPanelHeader(dash, 10, 16, "J", "P", 40, "Top Products — Ranked by Units Sold");
  dash.getRow(41).height = 20;
  dash.mergeCells("J41:L41");
  dash.getRow(41).getCell(10).value = "Product";
  dash.getRow(41).getCell(13).value = "Rank";
  dash.getRow(41).getCell(14).value = "Qty Sold";
  dash.getRow(41).getCell(15).value = "Net Sales";
  dash.getRow(41).getCell(16).value = "Avg / Unit";
  for (let c = 10; c <= 16; c++) {
    const cc = dash.getRow(41).getCell(c);
    cc.font = { name: "Calibri", size: 9, bold: true, color: { argb: COLORS.textMuted } };
    cc.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.slateSoft } };
    cc.border = BORDER_THIN;
    cc.alignment = { vertical: "middle", horizontal: c <= 12 ? "left" : "right" };
  }
  for (let idx = 0; idx < 5; idx++) {
    const r = 42 + idx;
    const ranked = sampleSkus.map((sku, j) => ({ sku, srcR: 5 + j, qty: sampleSales.filter((sale) => sale[2] === sku[0]).reduce((sum, sale) => sum + sale[3], 0), revenue: sampleSales.filter((sale) => sale[2] === sku[0]).reduce((sum, sale) => sum + sale[5] - sale[6], 0) })).sort((a, b) => b.qty - a.qty || a.srcR - b.srcR)[idx];
    const sku = ranked?.sku;
    const srcR = ranked?.srcR ?? 5;
    const qty = ranked?.qty ?? 0;
    const revenue = ranked?.revenue ?? 0;
    dash.getRow(r).height = 20;
    dash.mergeCells(`J${r}:L${r}`);
    dash.getRow(r).getCell(10).value = { formula: `IFERROR(INDEX('Inventory & Stock'!$B$5:$B$104,MATCH(M${r},'Inventory & Stock'!$Q$5:$Q$104,0)),"—")`, result: sku?.[1] ?? "—" };
    dash.getRow(r).getCell(13).value = { formula: `ROWS($M$42:M${r})`, result: idx + 1 };
    dash.getRow(r).getCell(14).value = { formula: `IFERROR(INDEX('Inventory & Stock'!$O$5:$O$104,MATCH(M${r},'Inventory & Stock'!$Q$5:$Q$104,0)),0)`, result: qty };
    dash.getRow(r).getCell(15).value = { formula: `IFERROR(INDEX('Inventory & Stock'!$P$5:$P$104,MATCH(M${r},'Inventory & Stock'!$Q$5:$Q$104,0)),0)`, result: revenue };
    dash.getRow(r).getCell(16).value = { formula: `IFERROR(O${r}/N${r},0)`, result: qty ? revenue / qty : 0 };
    styleDataCell(dash.getRow(r).getCell(10), { bold: true });
    styleDataCell(dash.getRow(r).getCell(11), {});
    styleDataCell(dash.getRow(r).getCell(12), {});
    styleDataCell(dash.getRow(r).getCell(13), { align: "center", bold: true, bg: COLORS.indigoSoft, textColor: COLORS.indigo });
    styleDataCell(dash.getRow(r).getCell(14), { numFmt: INT_FMT, align: "right" });
    styleDataCell(dash.getRow(r).getCell(15), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(dash.getRow(r).getCell(16), { numFmt: INR_FMT, align: "right" });
  }

  styleSummaryPanelHeader(dash, 2, 8, "B", "H", 50, "Slow-Moving Stock — Review Before Reordering");
  styleSummaryPanelHeader(dash, 10, 16, "J", "P", 50, "Most Profitable Products — Gross Profit");
  const slowHeaders = [["B51", "Product"], ["E51", "Days Since Sale"], ["F51", "Stock"], ["G51", "Stock Cost Value"]];
  slowHeaders.forEach(([addr, label]) => {
    const cell = dash.getCell(addr);
    cell.value = label;
    cell.font = { name: "Calibri", size: 8, bold: true, color: { argb: COLORS.textMuted } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.slateSoft } };
    cell.border = BORDER_THIN;
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
  });
  ["B51:D51", "G51:H51"].forEach((range) => dash.mergeCells(range));
  const slowSamples = sampleSkus.map((sku, idx) => {
    const salesForSku = sampleSales.filter((sale) => sale[2] === sku[0]);
    const last = salesForSku.length ? Math.max(...salesForSku.map((sale) => sale[0].getTime())) : 0;
    const days = last ? Math.max(0, Math.floor((Date.now() - last) / 86400000)) : 9999;
    const received = samplePurchases.filter((p) => p[2] === sku[0] && p[1] === "Stock Restock").reduce((sum, p) => sum + p[3], 0);
    const sold = salesForSku.reduce((sum, sale) => sum + sale[3], 0);
    const current = sku[5] + received - sold;
    return { sku, idx, days, current, value: current * sku[3] };
  }).filter((item) => item.current > 0).sort((a, b) => b.days - a.days || a.idx - b.idx);
  for (let idx = 0; idx < 5; idx++) {
    const r = 52 + idx;
    const sample = slowSamples[idx];
    const rank = idx + 1;
    dash.mergeCells("B" + r + ":D" + r);
    dash.mergeCells("G" + r + ":H" + r);
    dash.getCell("B" + r).value = { formula: "IFERROR(INDEX('Inventory & Stock'!$B$5:$B$104,MATCH(" + rank + ",'Inventory & Stock'!$Z$5:$Z$104,0)),\"\")", result: sample?.sku[1] ?? "" };
    dash.getCell("E" + r).value = { formula: "IFERROR(IF(INDEX('Inventory & Stock'!$T$5:$T$104,MATCH(" + rank + ",'Inventory & Stock'!$Z$5:$Z$104,0))>=9999,\"No Sale\",INDEX('Inventory & Stock'!$T$5:$T$104,MATCH(" + rank + ",'Inventory & Stock'!$Z$5:$Z$104,0))),\"\")", result: sample?.days >= 9999 ? "No Sale" : sample?.days ?? "" };
    dash.getCell("F" + r).value = { formula: "IFERROR(INDEX('Inventory & Stock'!$I$5:$I$104,MATCH(" + rank + ",'Inventory & Stock'!$Z$5:$Z$104,0)),\"\")", result: sample?.current ?? "" };
    dash.getCell("G" + r).value = { formula: "IFERROR(INDEX('Inventory & Stock'!$L$5:$L$104,MATCH(" + rank + ",'Inventory & Stock'!$Z$5:$Z$104,0)),0)", result: sample?.value ?? 0 };
    styleDataCell(dash.getCell("B" + r), { bold: true });
    styleDataCell(dash.getCell("E" + r), { numFmt: INT_FMT, align: "center" });
    styleDataCell(dash.getCell("F" + r), { numFmt: INT_FMT, align: "right" });
    styleDataCell(dash.getCell("G" + r), { numFmt: INR_FMT, align: "right", bold: true });
    dash.getRow(r).height = 20;
  }
  const profitHeaders = [["J51", "Product"], ["M51", "Rank"], ["N51", "Gross Profit"], ["O51", "Margin"], ["P51", "Units"]];
  profitHeaders.forEach(([addr, label]) => {
    const cell = dash.getCell(addr);
    cell.value = label;
    cell.font = { name: "Calibri", size: 8, bold: true, color: { argb: COLORS.textMuted } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.slateSoft } };
    cell.border = BORDER_THIN;
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
  });
  dash.mergeCells("J51:L51");
  for (let idx = 0; idx < 5; idx++) {
    const r = 52 + idx;
    const sample = sampleSkus.map((sku, j) => {
      const qty = sampleSales.filter((sale) => sale[2] === sku[0]).reduce((sum, sale) => sum + sale[3], 0);
      const revenue = sampleSales.filter((sale) => sale[2] === sku[0]).reduce((sum, sale) => sum + sale[5] - sale[6], 0);
      const profit = revenue - qty * sku[3];
      return { sku, j, qty, revenue, profit, margin: revenue > 0 ? profit / revenue : 0 };
    }).sort((a, b) => b.profit - a.profit || a.j - b.j)[idx];
    const rank = idx + 1;
    dash.mergeCells("J" + r + ":L" + r);
    dash.getCell("J" + r).value = { formula: "IFERROR(INDEX('Inventory & Stock'!$B$5:$B$104,MATCH(" + rank + ",'Inventory & Stock'!$Y$5:$Y$104,0)),\"\")", result: sample?.sku[1] ?? "" };
    dash.getCell("M" + r).value = { formula: "IFERROR(INDEX('Inventory & Stock'!$Y$5:$Y$104,MATCH(" + rank + ",'Inventory & Stock'!$Y$5:$Y$104,0)),\"\")", result: rank };
    dash.getCell("N" + r).value = { formula: "IFERROR(INDEX('Inventory & Stock'!$W$5:$W$104,MATCH(" + rank + ",'Inventory & Stock'!$Y$5:$Y$104,0)),0)", result: sample?.profit ?? 0 };
    dash.getCell("O" + r).value = { formula: "IFERROR(INDEX('Inventory & Stock'!$X$5:$X$104,MATCH(" + rank + ",'Inventory & Stock'!$Y$5:$Y$104,0)),0)", result: sample?.margin ?? 0 };
    dash.getCell("P" + r).value = { formula: "IFERROR(INDEX('Inventory & Stock'!$O$5:$O$104,MATCH(" + rank + ",'Inventory & Stock'!$Y$5:$Y$104,0)),0)", result: sample?.qty ?? 0 };
    styleDataCell(dash.getCell("J" + r), { bold: true });
    styleDataCell(dash.getCell("M" + r), { numFmt: INT_FMT, align: "center" });
    styleDataCell(dash.getCell("N" + r), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(dash.getCell("O" + r), { numFmt: PCT_FMT, align: "right" });
    styleDataCell(dash.getCell("P" + r), { numFmt: INT_FMT, align: "right" });
    dash.getRow(r).height = 20;
  }
  dash.mergeCells("B57:P57");
  dash.getCell("B57").value = "Slow-moving rank uses days since last recorded sale; days since restock is a separate reference, not FIFO batch-age valuation. Reorder suggestions target approximately 30 days of recent sales, with the existing reorder threshold as a floor.";
  dash.getCell("B57").font = { name: "Calibri", size: 8, italic: true, color: { argb: COLORS.textMuted } };
  dash.getCell("B57").alignment = { vertical: "middle", horizontal: "left", wrapText: true };
  dash.getRow(57).height = 28;

  // Forecast & purchase-planning watchlist — ranked by shortest projected stock cover.
  styleSummaryPanelHeader(dash, 2, 16, "B", "P", 60, "Demand Forecast & Purchase Planning — Act Before Stock Runs Out");
  const forecastHeaders = [["B61", "Product"], ["E61", "SKU"], ["G61", "Avg / Day"], ["I61", "Cover Days"], ["K61", "Est. Stock-out"], ["M61", "Lead Days"], ["O61", "Buy Qty"]];
  forecastHeaders.forEach(([addr, label]) => {
    const cell = dash.getCell(addr);
    cell.value = label;
    cell.font = { name: "Calibri", size: 8, bold: true, color: { argb: COLORS.textMuted } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.slateSoft } };
    cell.border = BORDER_THIN;
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
  });
  ["B61:D61", "E61:F61", "G61:H61", "I61:J61", "K61:L61", "M61:N61"].forEach((range) => dash.mergeCells(range));
  for (let idx = 0; idx < 5; idx++) {
    const r = 62 + idx;
    const sample = sampleSkus.map((sku, j) => {
      const recent = sampleSales.filter(sl => sl[2] === sku[0] && sl[0].getTime() >= Date.now() - 90 * 86400000);
      const avg = recent.reduce((sum, sl) => sum + sl[3], 0) / 90;
      const received = samplePurchases.filter(p => p[2] === sku[0] && p[1] === "Stock Restock").reduce((sum, p) => sum + p[3], 0);
      const current = sku[5] + received - sampleSales.filter(sl => sl[2] === sku[0]).reduce((sum, sl) => sum + sl[3], 0);
      return { sku, j, avg, current, cover: avg > 0 ? current / avg : Number.POSITIVE_INFINITY };
    }).filter(x => x.avg > 0).sort((a,b) => a.cover - b.cover || a.j - b.j)[idx];
    const rank = idx + 1;
    dash.mergeCells("B" + r + ":D" + r);
    dash.mergeCells("E" + r + ":F" + r);
    dash.mergeCells("G" + r + ":H" + r);
    dash.mergeCells("I" + r + ":J" + r);
    dash.mergeCells("K" + r + ":L" + r);
    dash.mergeCells("M" + r + ":N" + r);
    dash.getCell("B" + r).value = { formula: "IFERROR(INDEX('Inventory & Stock'!$B$5:$B$104,MATCH("+rank+",'Inventory & Stock'!$AK$5:$AK$104,0)),\"—\")", result: sample?.sku[1] ?? "—" };
    dash.getCell("E" + r).value = { formula: "IFERROR(INDEX('Inventory & Stock'!$A$5:$A$104,MATCH("+rank+",'Inventory & Stock'!$AK$5:$AK$104,0)),\"\")", result: sample?.sku[0] ?? "" };
    dash.getCell("G" + r).value = { formula: "IFERROR(INDEX('Inventory & Stock'!$U$5:$U$104,MATCH("+rank+",'Inventory & Stock'!$AK$5:$AK$104,0)),\"\")", result: sample?.avg ?? "" };
    dash.getCell("I" + r).value = { formula: "IFERROR(INDEX('Inventory & Stock'!$V$5:$V$104,MATCH("+rank+",'Inventory & Stock'!$AK$5:$AK$104,0)),\"\")", result: sample?.cover ?? "" };
    dash.getCell("K" + r).value = { formula: "IFERROR(INDEX('Inventory & Stock'!$AH$5:$AH$104,MATCH("+rank+",'Inventory & Stock'!$AK$5:$AK$104,0)),\"\")", result: sample ? new Date(Date.now() + Math.ceil(sample.cover) * 86400000) : "" };
    dash.getCell("M" + r).value = { formula: "IFERROR(INDEX('Inventory & Stock'!$AC$5:$AC$104,MATCH("+rank+",'Inventory & Stock'!$AK$5:$AK$104,0)),\"\")", result: sample ? 7 : "" };
    dash.getCell("O" + r).value = { formula: "IFERROR(INDEX('Inventory & Stock'!$AI$5:$AI$104,MATCH("+rank+",'Inventory & Stock'!$AK$5:$AK$104,0)),\"\")", result: sample ? Math.max(0,Math.ceil(sample.avg*14-sample.current)) : "" };
    for (const col of ["B","E","G","I","K","M","O"]) styleDataCell(dash.getCell(col + r), { bold: col === "B" || col === "O", numFmt: col === "K" ? DATE_FMT : col === "G" ? "0.00" : ["I","M","O"].includes(col) ? INT_FMT : undefined, align: col === "B" ? "left" : "center" });
    dash.getRow(r).height = 21;
  }
  dash.mergeCells("B67:P68");
  dash.getCell("B67").value = "Forecasts use the last 90 days of recorded sales, averaged per calendar day. Lead time and safety stock default to 7 days each and can be edited per SKU in Inventory & Stock (blue cells). Purchase quantity covers lead time + safety stock, less current stock. Estimates are planning signals, not guaranteed demand or supplier commitments.";
  dash.getCell("B67").font = { name: "Calibri", size: 8, italic: true, color: { argb: COLORS.textMuted } };
  dash.getCell("B67").alignment = { vertical: "middle", horizontal: "left", wrapText: true };
  dash.getRow(67).height = 24;
  dash.getRow(68).height = 20;

  // TAB 2: Monthly Summary (Structured Chart Data Engine)
  const summ = wb.addWorksheet("Monthly Summary", { properties: { tabColor: { argb: COLORS.navyMid } } });
  summ.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(summ, "Monthly Revenue, Payment Modes & Outflow Summary", "All summary metrics calculate dynamically from Daily Sales & Purchases & Expenses.", "J");

  styleTableHeader(summ.getRow(4), 1, 6, COLORS.navyMid);
  ["Month Start", "Month", "Total Sales", "Stock Restock", "Shop Expenses", "Net Cash Flow"].forEach((h, i) => (summ.getRow(4).getCell(i + 1).value = h));
  for (let m = 0; m < 6; m++) {
    const rIdx = 5 + m;
    const row = summ.getRow(rIdx);
    row.height = 21;
    const dt = new Date(Date.UTC(2026, 6 + m, 1));
    const sSum = sampleSales.filter((s) => s[0].getUTCMonth() === 6 + m).reduce((a, s) => a + (s[5] - s[6]), 0);
    const rSum = samplePurchases.filter((p) => p[0].getUTCMonth() === 6 + m && p[1] === "Stock Restock").reduce((a, p) => a + p[7], 0);
    const eSum = samplePurchases.filter((p) => p[0].getUTCMonth() === 6 + m && p[1] === "Shop Expense").reduce((a, p) => a + p[7], 0);
    row.getCell(1).value = dt;
    row.getCell(2).value = { formula: `TEXT(A${rIdx},"mmm yyyy")`, result: dt.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }) };
    row.getCell(3).value = { formula: `SUMIFS('Daily Sales'!$I$5:$I$500,'Daily Sales'!$A$5:$A$500,">="&A${rIdx},'Daily Sales'!$A$5:$A$500,"<="&EOMONTH(A${rIdx},0))`, result: sSum };
    row.getCell(4).value = { formula: `SUMIFS('Purchases & Expenses'!$H$5:$H$500,'Purchases & Expenses'!$B$5:$B$500,"Stock Restock",'Purchases & Expenses'!$A$5:$A$500,">="&A${rIdx},'Purchases & Expenses'!$A$5:$A$500,"<="&EOMONTH(A${rIdx},0))`, result: rSum };
    row.getCell(5).value = { formula: `SUMIFS('Purchases & Expenses'!$H$5:$H$500,'Purchases & Expenses'!$B$5:$B$500,"Shop Expense",'Purchases & Expenses'!$A$5:$A$500,">="&A${rIdx},'Purchases & Expenses'!$A$5:$A$500,"<="&EOMONTH(A${rIdx},0))`, result: eSum };
    row.getCell(6).value = { formula: `C${rIdx}-D${rIdx}-E${rIdx}`, result: sSum - rSum - eSum };
    styleDataCell(row.getCell(1), { numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(2), { bold: true, align: "center" });
    styleDataCell(row.getCell(3), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(4), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(5), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(6), { numFmt: INR_FMT, align: "right", bold: true });
  }

  styleTableHeader(summ.getRow(4), 8, 10, COLORS.indigo);
  ["Payment Method", "Total Sales", "% Share"].forEach((h, i) => (summ.getRow(4).getCell(8 + i).value = h));
  ["UPI", "Cash", "Card", "Bank Transfer"].forEach((m, idx) => {
    const rIdx = 5 + idx;
    const row = summ.getRow(rIdx);
    const val = sampleSales.filter((s) => s[4] === m).reduce((a, s) => a + (s[5] - s[6]), 0);
    row.getCell(8).value = m;
    row.getCell(9).value = { formula: `SUMIFS('Daily Sales'!$I$5:$I$500,'Daily Sales'!$F$5:$F$500,H${rIdx})`, result: val };
    row.getCell(10).value = { formula: `IFERROR(I${rIdx}/SUM($I$5:$I$8),0)`, result: val / netSalesTotal };
    styleDataCell(row.getCell(8), { bold: true });
    styleDataCell(row.getCell(9), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(10), { numFmt: PCT_FMT, align: "right" });
  });

  styleTableHeader(summ.getRow(12), 8, 10, COLORS.teal);
  ["Outflow Category", "Amount", "% Share"].forEach((h, i) => (summ.getRow(12).getCell(8 + i).value = h));
  ["Rent & Maintenance", "Stock Purchase", "Staff & Wages", "Utilities & Internet", "Packaging & Delivery"].forEach((cat, idx) => {
    const rIdx = 13 + idx;
    const row = summ.getRow(rIdx);
    row.height = 21;
    const val = samplePurchases.filter((p) => p[5] === cat).reduce((a, p) => a + p[7], 0);
    row.getCell(8).value = cat;
    row.getCell(9).value = { formula: `SUMIFS('Purchases & Expenses'!$H$5:$H$500,'Purchases & Expenses'!$F$5:$F$500,H${rIdx})`, result: val };
    row.getCell(10).value = { formula: `IFERROR(I${rIdx}/SUM($I$13:$I$17),0)`, result: val / expTotal };
    styleDataCell(row.getCell(8), { bold: true });
    styleDataCell(row.getCell(9), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(10), { numFmt: PCT_FMT, align: "right" });
  });
  [14, 14, 15, 16, 15, 15, 4, 24, 15, 12].forEach((w, i) => (summ.getColumn(i + 1).width = w));

  // TAB 3: Inventory & Stock
  const inv = wb.addWorksheet("Inventory & Stock");
  inv.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(inv, "Inventory, Stock Ageing, Profitability & Demand Forecast", "Current Stock = Opening + Received - Sold. Sales velocity, forecast demand, stock-out risk and purchase planning calculate automatically; lead time and safety stock are editable.", "AK");
  styleTableHeader(inv.getRow(4), 1, 37, COLORS.navyMid);
  ["SKU", "Product Name", "Category", "Unit Cost", "Selling Price", "Opening Stock", "Received (+)", "Sold (-)", "Current Stock", "Reorder Alert", "Stock Status", "Cost Value", "Selling Value", "Suggested Reorder Qty", "Units Sold", "Net Sales", "Sales Rank", "Low Stock Rank", "Last Sale Date", "Days Since Last Sale", "Avg Daily Units (90d)", "Stock Cover Days", "Gross Profit", "Gross Margin %", "Profit Rank", "Slow-Moving Rank", "Last Restock Date", "Days Since Restock", "Supplier Lead Time (Days)", "Safety Stock (Days)", "30-Day Demand", "60-Day Demand", "90-Day Demand", "Estimated Stock-out Date", "Purchase Plan Qty", "Forecast Risk", "Risk Rank"].forEach(
    (h, i) => (inv.getRow(4).getCell(i + 1).value = h)
  );
  for (let i = 0; i < 100; i++) {
    const rIdx = 5 + i;
    const row = inv.getRow(rIdx);
    row.height = 20;
    const s = sampleSkus[i];
    const rec = s ? samplePurchases.filter((p) => p[2] === s[0] && p[1] === "Stock Restock").reduce((a, b) => a + b[3], 0) : 0;
    const sold = s ? sampleSales.filter((sl) => sl[2] === s[0]).reduce((a, b) => a + b[3], 0) : 0;
    const curr = s ? s[5] + rec - sold : 0;
    if (s) {
      row.getCell(1).value = s[0];
      row.getCell(2).value = s[1];
      row.getCell(3).value = s[2];
      row.getCell(4).value = s[3];
      row.getCell(5).value = s[4];
      row.getCell(6).value = s[5];
      row.getCell(10).value = s[6];
    }
    row.getCell(7).value = { formula: `IF(A${rIdx}="",0,SUMIFS('Purchases & Expenses'!$D$5:$D$500,'Purchases & Expenses'!$C$5:$C$500,A${rIdx},'Purchases & Expenses'!$B$5:$B$500,"Stock Restock"))`, result: rec };
    row.getCell(8).value = { formula: `IF(A${rIdx}="",0,SUMIFS('Daily Sales'!$E$5:$E$500,'Daily Sales'!$C$5:$C$500,A${rIdx}))`, result: sold };
    row.getCell(9).value = s ? { formula: `IF(A${rIdx}="","",F${rIdx}+G${rIdx}-H${rIdx})`, result: curr } : { formula: `IF(A${rIdx}="","",F${rIdx}+G${rIdx}-H${rIdx})` };
    const statusStr = !s ? "" : curr <= 0 ? "Out of Stock" : curr <= s[6] ? "Low Stock" : "In Stock";
    row.getCell(11).value = s ? { formula: `IF(A${rIdx}="","",IF(I${rIdx}<=0,"Out of Stock",IF(I${rIdx}<=J${rIdx},"Low Stock","In Stock")))`, result: statusStr } : { formula: `IF(A${rIdx}="","",IF(I${rIdx}<=0,"Out of Stock",IF(I${rIdx}<=J${rIdx},"Low Stock","In Stock")))` };
    row.getCell(12).value = { formula: `IF(A${rIdx}="",0,I${rIdx}*D${rIdx})`, result: s ? curr * s[3] : 0 };
    row.getCell(13).value = { formula: `IF(A${rIdx}="",0,I${rIdx}*E${rIdx})`, result: s ? curr * s[4] : 0 };
    row.getCell(14).value = { formula: `IF(A${rIdx}="","",IF(U${rIdx}>0,MAX(0,ROUNDUP(MAX(J${rIdx},U${rIdx}*30)-I${rIdx},0)),MAX(2*J${rIdx}-I${rIdx},0)))`, result: s ? Math.max(0, Math.ceil(Math.max(s[6], sampleSales.filter((sl) => sl[2] === s[0] && sl[0].getTime() >= Date.now() - 90 * 86400000).reduce((sum, sl) => sum + sl[3], 0) / 90 * 30) - curr)) : "" };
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
    styleDataCell(row.getCell(14), { numFmt: INT_FMT, align: "right", bold: true, bg: COLORS.tealSoft, textColor: COLORS.greenText });
    row.getCell(15).value = { formula: `IF(A${rIdx}="",0,H${rIdx})`, result: sold };
    const skuNetSales = s ? sampleSales.filter((sl) => sl[2] === s[0]).reduce((sum, sl) => sum + sl[5] - sl[6], 0) : 0;
    const skuSales = s ? sampleSales.filter((sl) => sl[2] === s[0]) : [];
    const lastSale = skuSales.length ? new Date(Math.max(...skuSales.map((sl) => sl[0].getTime()))) : null;
    const daysSinceSale = lastSale ? Math.max(0, Math.floor((Date.now() - lastSale.getTime()) / 86400000)) : 9999;
    const avgDaily90 = skuSales.filter((sl) => sl[0].getTime() >= Date.now() - 90 * 86400000).reduce((sum, sl) => sum + sl[3], 0) / 90;
    const stockCover = avgDaily90 > 0 ? curr / avgDaily90 : 0;
    const grossProfit = s ? skuNetSales - sold * s[3] : 0;
    const grossMargin = skuNetSales > 0 ? grossProfit / skuNetSales : 0;
    const lastRestock = s ? samplePurchases.filter((p) => p[2] === s[0] && p[1] === "Stock Restock").map((p) => p[0]).sort((a, b) => b.getTime() - a.getTime())[0] ?? null : null;
    const daysSinceRestock = lastRestock ? Math.max(0, Math.floor((Date.now() - lastRestock.getTime()) / 86400000)) : 0;
    row.getCell(19).value = { formula: "IF(A"+rIdx+"=\"\",\"\",IF(COUNTIFS('Daily Sales'!$C$5:$C$204,A"+rIdx+",'Daily Sales'!$A$5:$A$204,\">0\")=0,\"\",MAXIFS('Daily Sales'!$A$5:$A$204,'Daily Sales'!$C$5:$C$204,A"+rIdx+")))", result: lastSale ?? undefined };
    row.getCell(20).value = { formula: "IF(A"+rIdx+"=\"\",\"\",IF(S"+rIdx+"=\"\",9999,MAX(0,TODAY()-S"+rIdx+")))", result: daysSinceSale };
    row.getCell(21).value = { formula: "IF(A"+rIdx+"=\"\",0,SUMIFS('Daily Sales'!$E$5:$E$204,'Daily Sales'!$C$5:$C$204,A"+rIdx+",'Daily Sales'!$A$5:$A$204,\">=\"&TODAY()-90,'Daily Sales'!$A$5:$A$204,\"<=\"&TODAY())/90)", result: avgDaily90 };
    row.getCell(22).value = { formula: "IF(OR(A"+rIdx+"=\"\",U"+rIdx+"<=0),\"\",I"+rIdx+"/U"+rIdx+")", result: stockCover };
    row.getCell(23).value = { formula: "IF(A"+rIdx+"=\"\",0,P"+rIdx+"-O"+rIdx+"*D"+rIdx+")", result: grossProfit };
    row.getCell(24).value = { formula: "IFERROR(W"+rIdx+"/P"+rIdx+",0)", result: grossMargin };
    const profitRank = s ? sampleSkus.filter((x, j) => { const xQty = sampleSales.filter((sl) => sl[2] === x[0]).reduce((sum, sl) => sum + sl[3], 0); const xRevenue = sampleSales.filter((sl) => sl[2] === x[0]).reduce((sum, sl) => sum + sl[5] - sl[6], 0); const xProfit = xRevenue - xQty * x[3]; return xProfit > grossProfit || (xProfit === grossProfit && j < i); }).length + 1 : "";
    row.getCell(25).value = { formula: "IF(A"+rIdx+"=\"\",\"\",COUNTIFS($W$5:$W$104,\">\"&W"+rIdx+",$A$5:$A$104,\"<>\")+COUNTIFS($W$5:W"+rIdx+",W"+rIdx+",$A$5:A"+rIdx+",\"<>\"))", result: profitRank };
    const slowRank = s && curr > 0 ? sampleSkus.filter((x, j) => { const xs = sampleSales.filter((sl) => sl[2] === x[0]); const last = xs.length ? Math.max(...xs.map((sl) => sl[0].getTime())) : 0; const days = last ? Math.max(0, Math.floor((Date.now() - last) / 86400000)) : 9999; const xCurrent = x[5] + samplePurchases.filter((p) => p[2] === x[0] && p[1] === "Stock Restock").reduce((a, p) => a + p[3], 0) - sampleSales.filter((sl) => sl[2] === x[0]).reduce((a, sl) => a + sl[3], 0); return xCurrent > 0 && (days > daysSinceSale || (days === daysSinceSale && j <= i)); }).length : "";
    row.getCell(26).value = { formula: "IF(OR(A"+rIdx+"=\"\",I"+rIdx+"<=0),\"\",COUNTIFS($T$5:$T$104,\">\"&T"+rIdx+",$I$5:$I$104,\">0\")+COUNTIFS($T$5:T"+rIdx+",T"+rIdx+",$I$5:I"+rIdx+",\">0\"))", result: slowRank };
    row.getCell(27).value = { formula: "IF(A"+rIdx+"=\"\",\"\",IF(COUNTIFS('Purchases & Expenses'!$C$5:$C$204,A"+rIdx+",'Purchases & Expenses'!$B$5:$B$204,\"Stock Restock\")=0,\"\",MAXIFS('Purchases & Expenses'!$A$5:$A$204,'Purchases & Expenses'!$C$5:$C$204,A"+rIdx+",'Purchases & Expenses'!$B$5:$B$204,\"Stock Restock\")))", result: lastRestock ?? undefined };
    row.getCell(28).value = { formula: "IF(OR(A"+rIdx+"=\"\",AA"+rIdx+"=\"\"),\"\",MAX(0,TODAY()-AA"+rIdx+"))", result: lastRestock ? daysSinceRestock : "" };
    styleDataCell(row.getCell(19), { numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(20), { numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(21), { numFmt: "0.00", align: "right" });
    styleDataCell(row.getCell(22), { numFmt: INT_FMT, align: "right" });
    styleDataCell(row.getCell(23), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(24), { numFmt: PCT_FMT, align: "right" });
    styleDataCell(row.getCell(25), { numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(26), { numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(27), { numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(28), { numFmt: INT_FMT, align: "center" });
    const leadDays = 7;
    const safetyDays = 7;
    const forecast30 = avgDaily90 * 30;
    const forecast60 = avgDaily90 * 60;
    const forecast90 = avgDaily90 * 90;
    const stockoutDays = avgDaily90 > 0 ? Math.ceil(Math.max(0, curr) / avgDaily90) : null;
    const stockoutDate = stockoutDays === null ? undefined : new Date(Date.now() + stockoutDays * 86400000);
    const purchasePlanQty = avgDaily90 > 0 ? Math.max(0, Math.ceil(avgDaily90 * (leadDays + safetyDays) - curr)) : 0;
    const forecastRisk = !s ? "" : avgDaily90 <= 0 ? "No Recent Sales" : curr <= 0 ? "Out of Stock" : curr / avgDaily90 <= leadDays ? "Stock-out Before Lead Time" : curr / avgDaily90 <= leadDays + safetyDays ? "Reorder Soon" : "Healthy";
    row.getCell(29).value = leadDays;
    row.getCell(30).value = safetyDays;
    row.getCell(31).value = { formula: "IF(OR(A"+rIdx+"=\"\",U"+rIdx+"<=0),\"\",U"+rIdx+"*30)", result: s && avgDaily90 > 0 ? forecast30 : "" };
    row.getCell(32).value = { formula: "IF(OR(A"+rIdx+"=\"\",U"+rIdx+"<=0),\"\",U"+rIdx+"*60)", result: s && avgDaily90 > 0 ? forecast60 : "" };
    row.getCell(33).value = { formula: "IF(OR(A"+rIdx+"=\"\",U"+rIdx+"<=0),\"\",U"+rIdx+"*90)", result: s && avgDaily90 > 0 ? forecast90 : "" };
    row.getCell(34).value = { formula: "IF(OR(A"+rIdx+"=\"\",U"+rIdx+"<=0),\"\",TODAY()+ROUNDUP(MAX(0,I"+rIdx+")/U"+rIdx+",0))", result: stockoutDate };
    row.getCell(35).value = { formula: "IF(OR(A"+rIdx+"=\"\",U"+rIdx+"<=0),\"\",MAX(0,ROUNDUP(U"+rIdx+"*(AC"+rIdx+"+AD"+rIdx+")-I"+rIdx+",0)))", result: s && avgDaily90 > 0 ? purchasePlanQty : "" };
    row.getCell(36).value = { formula: "IF(A"+rIdx+"=\"\",\"\",IF(U"+rIdx+"<=0,\"No Recent Sales\",IF(I"+rIdx+"<=0,\"Out of Stock\",IF(V"+rIdx+"<=AC"+rIdx+",\"Stock-out Before Lead Time\",IF(V"+rIdx+"<=AC"+rIdx+"+AD"+rIdx+",\"Reorder Soon\",\"Healthy\")))))", result: forecastRisk };
    row.getCell(37).value = { formula: "IF(OR(A"+rIdx+"=\"\",U"+rIdx+"<=0),\"\",COUNTIFS($V$5:$V$104,\"<\"&V"+rIdx+",$U$5:$U$104,\">0\")+COUNTIFS($V$5:V"+rIdx+",V"+rIdx+",$U$5:U"+rIdx+",\">0\"))", result: s && avgDaily90 > 0 ? sampleSkus.filter((x,j) => { const xs=sampleSales.filter(sl=>sl[2]===x[0] && sl[0].getTime()>=Date.now()-90*86400000); const avg=xs.reduce((sum,sl)=>sum+sl[3],0)/90; const xrec=samplePurchases.filter(p=>p[2]===x[0]&&p[1]==="Stock Restock").reduce((sum,p)=>sum+p[3],0); const xcurr=x[5]+xrec-sampleSales.filter(sl=>sl[2]===x[0]).reduce((sum,sl)=>sum+sl[3],0); return avg>0 && (xcurr/avg<stockCover || (xcurr/avg===stockCover && j<=i)); }).length : "" };
    styleDataCell(row.getCell(29), { isInput: true, numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(30), { isInput: true, numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(31), { numFmt: "0.0", align: "right" });
    styleDataCell(row.getCell(32), { numFmt: "0.0", align: "right" });
    styleDataCell(row.getCell(33), { numFmt: "0.0", align: "right" });
    styleDataCell(row.getCell(34), { numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(35), { numFmt: INT_FMT, align: "right", bold: true, bg: COLORS.tealSoft, textColor: COLORS.greenText });
    styleDataCell(row.getCell(36), { align: "center", bold: true });
    styleDataCell(row.getCell(37), { numFmt: INT_FMT, align: "center" });
    row.getCell(16).value = { formula: `IF(A${rIdx}="",0,SUMIFS('Daily Sales'!$I$5:$I$500,'Daily Sales'!$C$5:$C$500,A${rIdx}))`, result: skuNetSales };
    const skuRank = s ? sampleSkus.filter((x, j) => { const q = sampleSales.filter((sl) => sl[2] === x[0]).reduce((sum, sl) => sum + sl[3], 0); return q > sold || (q === sold && j < i); }).length + 1 : "";
    row.getCell(17).value = { formula: `IF(A${rIdx}="","",RANK.EQ(O${rIdx},$O$5:$O$104,0)+COUNTIF($O$5:O${rIdx},O${rIdx})-1)`, result: skuRank };
    const lowStockRank = s && statusStr !== "In Stock" ? sampleSkus.filter((x, j) => {
      const xRec = samplePurchases.filter((p) => p[2] === x[0] && p[1] === "Stock Restock").reduce((a, b) => a + b[3], 0);
      const xSold = sampleSales.filter((sl) => sl[2] === x[0]).reduce((a, b) => a + b[3], 0);
      const xCurrent = x[5] + xRec - xSold;
      const xStatus = xCurrent <= 0 ? "Out of Stock" : xCurrent <= x[6] ? "Low Stock" : "In Stock";
      return xStatus !== "In Stock" && (xCurrent < curr || (xCurrent === curr && j <= i));
    }).length : "";
    row.getCell(18).value = { formula: `IF(OR(A${rIdx}="",K${rIdx}="In Stock"),"",COUNTIFS($K$5:$K$104,"<>In Stock",$K$5:$K$104,"<>",$I$5:$I$104,"<"&I${rIdx})+COUNTIFS($K$5:K${rIdx},"<>In Stock",$K$5:K${rIdx},"<>",$I$5:I${rIdx},I${rIdx}))`, result: lowStockRank };
    styleDataCell(row.getCell(15), { numFmt: INT_FMT, align: "right" });
    styleDataCell(row.getCell(16), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(17), { numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(18), { numFmt: INT_FMT, align: "center" });
  }
  [12, 26, 15, 13, 14, 14, 13, 12, 14, 13, 14, 14, 14, 18, 13, 15, 12, 14, 15, 17, 18, 16, 16, 14, 12, 16, 15, 16, 18, 16, 14, 14, 14, 18, 16, 26, 12].forEach((w, i) => (inv.getColumn(i + 1).width = w));

  // TAB 4: Daily Sales
  const sales = wb.addWorksheet("Daily Sales");
  sales.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(sales, "Daily Sales Entry & Counter Reconciliation", "Select SKU & Payment Method from dropdowns.", "J");
  styleTableHeader(sales.getRow(4), 1, 10, COLORS.indigo);
  ["Date", "Bill #", "SKU", "Product Name", "Qty Sold", "Payment Method", "Gross Sale", "Discount", "Net Sale", "Notes"].forEach(
    (h, i) => (sales.getRow(4).getCell(i + 1).value = h)
  );
  for (let i = 0; i < 200; i++) {
    const rIdx = 5 + i;
    const row = sales.getRow(rIdx);
    row.height = 20;
    const s = sampleSales[i];
    const prodName = s ? sampleSkus.find((k) => k[0] === s[2])?.[1] ?? "General Sale" : "";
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
    row.getCell(4).value = s ? { formula: `IF(C${rIdx}="","",IFERROR(INDEX('Inventory & Stock'!$B$5:$B$104,MATCH(C${rIdx},'Inventory & Stock'!$A$5:$A$104,0)),"General Counter Sale"))`, result: prodName } : { formula: `IF(C${rIdx}="","",IFERROR(INDEX('Inventory & Stock'!$B$5:$B$104,MATCH(C${rIdx},'Inventory & Stock'!$A$5:$A$104,0)),"General Counter Sale"))` };
    row.getCell(9).value = { formula: `IF(G${rIdx}="",0,MAX(0,G${rIdx}-H${rIdx}))`, result: s ? s[5] - s[6] : 0 };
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
  [14, 12, 12, 26, 11, 16, 14, 12, 14, 28].forEach((w, i) => (sales.getColumn(i + 1).width = w));

  // TAB 5: Purchases & Expenses
  const exp = wb.addWorksheet("Purchases & Expenses");
  exp.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(exp, "Stock Purchases & Shop Expense Ledger", "Record stock restocks and operating expenses here.", "I");
  styleTableHeader(exp.getRow(4), 1, 9, COLORS.teal);
  ["Date", "Entry Type", "SKU", "Qty Received", "Supplier / Payee", "Category", "Payment Mode", "Amount", "Notes"].forEach(
    (h, i) => (exp.getRow(4).getCell(i + 1).value = h)
  );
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
    row.getCell(6).dataValidation = { type: "list", allowBlank: true, formulae: ['"Stock Purchase,Rent & Maintenance,Staff & Wages,Utilities & Internet,Packaging & Delivery"'] };
    row.getCell(7).dataValidation = { type: "list", allowBlank: true, formulae: ['"Cash,UPI,Card,Bank Transfer"'] };
    styleDataCell(row.getCell(1), { isInput: true, numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(2), { isInput: true, align: "center" });
    styleDataCell(row.getCell(3), { isInput: true, align: "center" });
    styleDataCell(row.getCell(4), { isInput: true, numFmt: INT_FMT, align: "right" });
    styleDataCell(row.getCell(5), { isInput: true });
    styleDataCell(row.getCell(6), { isInput: true });
    styleDataCell(row.getCell(7), { isInput: true, align: "center" });
    styleDataCell(row.getCell(8), { isInput: true, numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(9), { isInput: true });
  }
  [14, 15, 13, 13, 22, 22, 15, 14, 28].forEach((w, i) => (exp.getColumn(i + 1).width = w));

  addInstructionsSheet(wb, "Pro Daily Sales & Stock Control Sheet", [
    ["1. Add SKUs", "Edit Inventory & Stock with your products, unit cost, selling price, and reorder thresholds."],
    ["2. Log Sales & Payment Mode", "Enter daily sales on Daily Sales choosing Cash, UPI, Card, or Bank Transfer."],
    ["3. Log Restocks & Expenses", "Enter Stock Restock or Shop Expense rows on Purchases & Expenses."],
    ["4. Forecast & Purchase Planning", "In Inventory & Stock, edit Supplier Lead Time (Days) and Safety Stock (Days) in the blue cells for each SKU. Review 30/60/90-day demand forecasts, estimated stock-out dates and purchase quantities. The Dashboard ranks the five SKUs with the shortest projected stock cover. Forecasts use the last 90 days of recorded sales."],
    ["5. Executive Dashboard", "Review KPI cards, charts, low-stock alerts, top sellers, slow-moving stock, product profitability and the forecast/purchase-planning watchlist."],
  ]);

  await wb.xlsx.writeFile(path.join(OUTPUT_DIR, "pro-daily-sales-stock-tracker.xlsx"));
}

// ============================================================================
// 3. PRO CUSTOMER CREDIT & AGING LEDGER
// ============================================================================
async function buildProCustomerCreditWorkbook(): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "NeatGrid";
  wb.created = new Date("2026-12-17T00:00:00Z");
  wb.calcProperties.fullCalcOnLoad = true;

  const sampleCust: Array<[string, string, string, string, number]> = [
    ["CUST-01", "Ramesh Kirana Store", "98001-12233", "Main Market", 25000],
    ["CUST-02", "Shakti Hardware Traders", "98002-44556", "Station Road", 50000],
    ["CUST-03", "Ananya Bakery & Cafe", "98003-77889", "Ring Road", 15000],
    ["CUST-04", "Kiran Wholesale Mart", "98004-99001", "Industrial Estate", 40000],
  ];

  const sampleInvoices: Array<[string, string, Date, Date, number, string]> = [
    ["CR-201", "CUST-01", new Date("2026-09-10"), new Date("2026-09-25"), 18500, "Sep grocery stock lot"],
    ["CR-202", "CUST-02", new Date("2026-10-20"), new Date("2026-11-05"), 32000, "Pipe fittings & cement"],
    ["CR-203", "CUST-03", new Date("2026-11-15"), new Date("2026-11-25"), 9500, "Flour & sugar sacks"],
    ["CR-204", "CUST-04", new Date("2026-12-10"), new Date("2026-12-28"), 22000, "Bulk oil tins"],
  ];

  const sampleCollections: Array<[string, Date, string, string, string, number, string, string]> = [
    ["REC-01", new Date("2026-09-28"), "CR-201", "CUST-01", "UPI", 10000, "UPI-1029", "Part 1 collection"],
    ["REC-02", new Date("2026-11-01"), "CR-202", "CUST-02", "Bank Transfer", 12000, "NEFT-882", "Part payment"],
    ["REC-03", new Date("2026-11-24"), "CR-203", "CUST-03", "Cash", 9500, "CASH-09", "Full invoice settled"],
    ["REC-04", new Date("2026-12-12"), "CR-204", "CUST-04", "UPI", 5000, "UPI-4401", "Initial advance"],
    ["REC-05", new Date("2026-12-14"), "CR-202", "CUST-02", "Cheque", 5000, "CHQ-1120", "Cleared cheque part 2"],
  ];

  const totalIssued = sampleInvoices.reduce((a, b) => a + b[4], 0);
  const totalCollected = sampleCollections.reduce((a, b) => a + b[5], 0);
  const totalOut = totalIssued - totalCollected;

  // TAB 1: AR Executive Dashboard
  const dash = wb.addWorksheet("AR Dashboard", { properties: { tabColor: { argb: COLORS.indigo } } });
  paintDashboardCanvas(dash, 49);
  styleDashBanner(
    dash,
    "Customer Credit, Collections & Overdue Aging Dashboard",
    "Tracks credit issued, how customers paid, overdue aging buckets, and account credit limits.",
    "FY 2026–27  ·  INR (₹)  ·  LIVE"
  );

  styleDashKpiCard(
    dash, 2, 4, "B", "D", COLORS.indigo,
    "TOTAL CREDIT ISSUED",
    "SUM('Credit Ledger'!F5:F500)", totalIssued, INR_FMT,
    `=COUNTA('Credit Ledger'!A5:A500)&" credit invoices"`,
    `${sampleInvoices.length} credit invoices`, COLORS.textMuted
  );
  styleDashKpiCard(
    dash, 6, 8, "F", "H", COLORS.teal,
    "TOTAL COLLECTED",
    "SUM('Collection History'!F5:F500)", totalCollected, INR_FMT,
    `=COUNT('Collection History'!F5:F500)&" receipts logged"`,
    `${sampleCollections.length} receipts logged`, COLORS.green
  );
  styleDashKpiCard(
    dash, 10, 12, "J", "L", COLORS.amber,
    "OUTSTANDING RECEIVABLES",
    "SUM('Credit Ledger'!H5:H500)", totalOut, INR_FMT,
    `="Active dues across "&COUNTIF('Credit Ledger'!H5:H500,">0")&" bills"`,
    "Active dues across 3 bills", COLORS.amberText
  );
  styleDashKpiCard(
    dash, 14, 16, "N", "P", COLORS.green,
    "COLLECTION RECOVERY RATE",
    "IFERROR(F7/B7,0)", totalCollected / totalIssued, PCT_FMT,
    `=IF(N7>=0.5,"Healthy collection pace","Follow-up recommended")`,
    "Healthy collection pace", COLORS.green
  );

  styleChartCardFrame(dash, 2, 8, "B", "H", 10, 23, "Collected vs. Outstanding Receivables Share");
  styleChartCardFrame(dash, 10, 16, "J", "P", 10, 23, "How Customers Paid — Collection Mode Share");
  styleChartCardFrame(dash, 2, 8, "B", "H", 25, 38, "Receivables Overdue Aging Analysis");
  styleChartCardFrame(dash, 10, 16, "J", "P", 25, 38, "Customer-Wise Credit vs. Collected vs. Balance Due");

  // Bottom Panels (Rows 40..46)
  styleSummaryPanelHeader(dash, 2, 8, "B", "H", 40, "Customer Credit Limit & Status Monitor");
  dash.getRow(41).height = 20;
  dash.mergeCells("B41:D41");
  dash.getRow(41).getCell(2).value = "Customer Name";
  dash.getRow(41).getCell(5).value = "Limit";
  dash.getRow(41).getCell(6).value = "Paid";
  dash.getRow(41).getCell(7).value = "Balance";
  dash.getRow(41).getCell(8).value = "Status";
  for (let c = 2; c <= 8; c++) {
    const cc = dash.getRow(41).getCell(c);
    cc.font = { name: "Calibri", size: 9, bold: true, color: { argb: COLORS.textMuted } };
    cc.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.slateSoft } };
    cc.border = BORDER_THIN;
    cc.alignment = { vertical: "middle", horizontal: c <= 4 ? "left" : c === 8 ? "center" : "right" };
  }
  const sampleCustomerBalances = sampleCust.map((custRow, idx) => {
    const credit = sampleInvoices.filter((iv) => iv[1] === custRow[0]).reduce((a, b) => a + b[4], 0);
    const paid = sampleCollections.filter((col) => col[3] === custRow[0]).reduce((a, b) => a + b[5], 0);
    const balance = credit - paid;
    return { custRow, idx, credit, paid, balance, status: balance <= 0 ? "Settled" : "Due" };
  }).filter((item) => item.balance > 0).sort((a, b) => b.balance - a.balance || a.idx - b.idx);
  for (let idx = 0; idx < 5; idx++) {
    const r = 42 + idx;
    const sample = sampleCustomerBalances[idx];
    const rank = idx + 1;
    dash.getRow(r).height = 20;
    dash.mergeCells(`B${r}:D${r}`);
    dash.getRow(r).getCell(2).value = {
      formula: `IFERROR(INDEX('Customer Directory'!$B$5:$B$124,MATCH(ROWS($B$42:B${r}),'Customer Directory'!$L$5:$L$124,0)),"—")`,
      result: sample?.custRow[1] ?? "—",
    };
    dash.getRow(r).getCell(5).value = {
      formula: `IFERROR(INDEX('Customer Directory'!$E$5:$E$124,MATCH(ROWS($B$42:B${r}),'Customer Directory'!$L$5:$L$124,0)),"")`,
      result: sample?.custRow[4] ?? "",
    };
    dash.getRow(r).getCell(6).value = {
      formula: `IFERROR(INDEX('Customer Directory'!$G$5:$G$124,MATCH(ROWS($B$42:B${r}),'Customer Directory'!$L$5:$L$124,0)),"")`,
      result: sample?.paid ?? "",
    };
    dash.getRow(r).getCell(7).value = {
      formula: `IFERROR(INDEX('Customer Directory'!$H$5:$H$124,MATCH(ROWS($B$42:B${r}),'Customer Directory'!$L$5:$L$124,0)),"")`,
      result: sample?.balance ?? "",
    };
    dash.getRow(r).getCell(8).value = {
      formula: `IFERROR(IF(INDEX('Customer Directory'!$K$5:$K$124,MATCH(ROWS($B$42:B${r}),'Customer Directory'!$L$5:$L$124,0))="OVER LIMIT","OVER LIMIT",INDEX('Customer Directory'!$J$5:$J$124,MATCH(ROWS($B$42:B${r}),'Customer Directory'!$L$5:$L$124,0))),"—")`,
      result: sample ? (sample.custRow[4] > 0 && sample.balance > sample.custRow[4] ? "OVER LIMIT" : sample.status) : "—",
    };
    styleDataCell(dash.getRow(r).getCell(2), { bold: true });
    styleDataCell(dash.getRow(r).getCell(3), {});
    styleDataCell(dash.getRow(r).getCell(4), {});
    styleDataCell(dash.getRow(r).getCell(5), { numFmt: INR_FMT, align: "right" });
    styleDataCell(dash.getRow(r).getCell(6), { numFmt: INR_FMT, align: "right" });
    styleDataCell(dash.getRow(r).getCell(7), { numFmt: INR_FMT, align: "right", bold: true });
    const isOverLimit = !!sample && sample.custRow[4] > 0 && sample.balance > sample.custRow[4];
    styleDataCell(dash.getRow(r).getCell(8), {
      align: "center",
      bold: true,
      bg: isOverLimit ? COLORS.redSoft : sample ? COLORS.amberSoft : COLORS.slateSoft,
      textColor: isOverLimit ? COLORS.redText : sample ? COLORS.amberText : COLORS.textMuted,
    });
  }

  styleSummaryPanelHeader(dash, 10, 16, "J", "P", 40, "Overdue Aging Bucket Breakdown");
  dash.getRow(41).height = 20;
  dash.mergeCells("J41:L41");
  dash.mergeCells("N41:O41");
  dash.getRow(41).getCell(10).value = "Aging Bucket";
  dash.getRow(41).getCell(13).value = "Bills";
  dash.getRow(41).getCell(14).value = "Balance Due";
  dash.getRow(41).getCell(16).value = "% Share";
  for (let c = 10; c <= 16; c++) {
    const cc = dash.getRow(41).getCell(c);
    cc.font = { name: "Calibri", size: 9, bold: true, color: { argb: COLORS.textMuted } };
    cc.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.slateSoft } };
    cc.border = BORDER_THIN;
    cc.alignment = { vertical: "middle", horizontal: c <= 12 ? "left" : "right" };
  }
  ["Not Due", "1-30 Days", "31-60 Days", "60+ Days"].forEach((b, idx) => {
    const r = 42 + idx;
    const srcR = 11 + idx;
    const est = sampleInvoices.reduce((sum, iv) => { const paid = sampleCollections.filter((col) => col[2] === iv[0]).reduce((a, col) => a + col[5], 0); const balance = Math.max(0, iv[4] - paid); const days = balance > 0 && iv[3] < new Date() ? Math.floor((Date.now() - iv[3].getTime()) / 86400000) : 0; const bucket = balance <= 0 ? "Settled" : days === 0 ? "Not Due" : days <= 30 ? "1-30 Days" : days <= 60 ? "31-60 Days" : "60+ Days"; return sum + (bucket === b ? balance : 0); }, 0);
    dash.getRow(r).height = 20;
    dash.mergeCells(`J${r}:L${r}`);
    dash.mergeCells(`N${r}:O${r}`);
    dash.getRow(r).getCell(10).value = { formula: `'AR Summary'!A${srcR}`, result: b };
    dash.getRow(r).getCell(13).value = { formula: `'AR Summary'!B${srcR}`, result: est > 0 ? 1 : 0 };
    dash.getRow(r).getCell(14).value = { formula: `'AR Summary'!C${srcR}`, result: est };
    dash.getRow(r).getCell(16).value = { formula: `'AR Summary'!D${srcR}`, result: est / totalOut };
    styleDataCell(dash.getRow(r).getCell(10), { bold: true });
    styleDataCell(dash.getRow(r).getCell(11), {});
    styleDataCell(dash.getRow(r).getCell(12), {});
    styleDataCell(dash.getRow(r).getCell(13), { numFmt: INT_FMT, align: "center" });
    styleDataCell(dash.getRow(r).getCell(14), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(dash.getRow(r).getCell(15), {});
    styleDataCell(dash.getRow(r).getCell(16), { numFmt: PCT_FMT, align: "right", bg: b === "60+ Days" ? COLORS.redSoft : COLORS.slateSoft, textColor: b === "60+ Days" ? COLORS.redText : COLORS.textDark, bold: true });
  });

  // Priority follow-up queue and recent collection activity.
  styleSummaryPanelHeader(dash, 2, 8, "B", "H", 50, "Priority Collection Follow-up Queue");
  styleSummaryPanelHeader(dash, 10, 16, "J", "P", 50, "Recent Collection Activity");
  const followHeaders = [["B51", "Customer"], ["D51", "Risk"], ["E51", "Days Late"], ["F51", "Overdue"], ["G51", "Next Follow-up"], ["H51", "Follow-up Status"]];
  followHeaders.forEach(([addr, label]) => {
    const cell = dash.getCell(addr);
    cell.value = label;
    cell.font = { name: "Calibri", size: 8, bold: true, color: { argb: COLORS.textMuted } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.slateSoft } };
    cell.border = BORDER_THIN;
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
  });
  ["B51:C51"].forEach((range) => dash.mergeCells(range));
  const followSamples = sampleCust.map((customer) => {
    const invoices = sampleInvoices.filter((iv) => iv[1] === customer[0]);
    const maxDays = Math.max(0, ...invoices.map((iv) => {
      const paid = sampleCollections.filter((col) => col[2] === iv[0]).reduce((a, col) => a + col[5], 0);
      return iv[4] - paid > 0 && iv[3] < new Date() ? Math.floor((Date.now() - iv[3].getTime()) / 86400000) : 0;
    }));
    const overdue = invoices.reduce((sum, iv) => {
      const paid = sampleCollections.filter((col) => col[2] === iv[0]).reduce((a, col) => a + col[5], 0);
      return sum + (iv[4] - paid > 0 && iv[3] < new Date() ? iv[4] - paid : 0);
    }, 0);
    const total = invoices.reduce((sum, iv) => sum + iv[4], 0) - sampleCollections.filter((col) => col[3] === customer[0]).reduce((sum, col) => sum + col[5], 0);
    const score = Math.min(100, (maxDays >= 60 ? 45 : maxDays >= 31 ? 30 : maxDays > 0 ? 15 : 0) + (overdue > 0 ? 20 : 0) + (customer[4] > 0 && total > customer[4] ? 25 : 0) + (total > 0 && overdue / total >= 0.5 ? 10 : 0));
    return { customer, maxDays, overdue, score };
  }).filter((x) => x.maxDays > 0).sort((a, b) => b.score - a.score || b.maxDays - a.maxDays);
  for (let i = 0; i < 5; i++) {
    const r = 52 + i;
    const sample = followSamples[i];
    dash.mergeCells("B" + r + ":C" + r);
    const rank = i + 1;
    dash.getCell("B" + r).value = { formula: "IFERROR(INDEX('Customer Directory'!$B$5:$B$124,MATCH(" + rank + ",'Customer Directory'!$Q$5:$Q$124,0)),\"\")", result: sample ? sample.customer[1] : "" };
    dash.getCell("D" + r).value = { formula: "IFERROR(INDEX('Customer Directory'!$O$5:$O$124,MATCH(" + rank + ",'Customer Directory'!$Q$5:$Q$124,0)),\"\")", result: sample ? (sample.score >= 60 ? "High" : sample.score >= 30 ? "Medium" : "Low") : "" };
    dash.getCell("E" + r).value = { formula: "IFERROR(INDEX('Customer Directory'!$M$5:$M$124,MATCH(" + rank + ",'Customer Directory'!$Q$5:$Q$124,0)),\"\")", result: sample ? sample.maxDays : "" };
    dash.getCell("F" + r).value = { formula: "IFERROR(INDEX('Customer Directory'!$I$5:$I$124,MATCH(" + rank + ",'Customer Directory'!$Q$5:$Q$124,0)),\"\")", result: sample ? sample.overdue : "" };
    dash.getCell("G" + r).value = { formula: "IFERROR(INDEX('Customer Directory'!$R$5:$R$124,MATCH(" + rank + ",'Customer Directory'!$Q$5:$Q$124,0)),\"\")", result: "" };
    dash.getCell("H" + r).value = { formula: "IFERROR(INDEX('Customer Directory'!$S$5:$S$124,MATCH(" + rank + ",'Customer Directory'!$Q$5:$Q$124,0)),\"\")", result: sample ? (sample.maxDays > 0 ? "Pending" : "Not Required") : "" };
    styleDataCell(dash.getCell("B" + r), { bold: true });
    styleDataCell(dash.getCell("D" + r), { align: "center", bold: true });
    styleDataCell(dash.getCell("E" + r), { numFmt: INT_FMT, align: "center" });
    styleDataCell(dash.getCell("F" + r), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(dash.getCell("G" + r), { numFmt: DATE_FMT, align: "center" });
    styleDataCell(dash.getCell("H" + r), { align: "center", bold: true });
    dash.getRow(r).height = 20;
  }
  const recentHeaders = [["J51", "Date"], ["L51", "Customer"], ["N51", "Mode"], ["O51", "Amount"]];
  recentHeaders.forEach(([addr, label]) => {
    const cell = dash.getCell(addr);
    cell.value = label;
    cell.font = { name: "Calibri", size: 8, bold: true, color: { argb: COLORS.textMuted } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.slateSoft } };
    cell.border = BORDER_THIN;
    cell.alignment = { vertical: "middle", horizontal: "center" };
  });
  ["J51:K51", "L51:M51", "O51:P51"].forEach((range) => dash.mergeCells(range));
  for (let i = 0; i < 5; i++) {
    const r = 52 + i;
    const offset = i + 1;
    const idx = "MAX(1,COUNTA('Collection History'!$A$5:$A$500)-" + i + ")";
    dash.mergeCells("J" + r + ":K" + r);
    dash.mergeCells("L" + r + ":M" + r);
    dash.mergeCells("O" + r + ":P" + r);
    dash.getCell("J" + r).value = { formula: "IF(COUNTA('Collection History'!$A$5:$A$500)<" + offset + ",\"\",INDEX('Collection History'!$B$5:$B$500," + idx + "))", result: sampleCollections[sampleCollections.length - offset]?.[1] ?? "" };
    dash.getCell("L" + r).value = { formula: "IFERROR(INDEX('Customer Directory'!$B$5:$B$124,MATCH(INDEX('Collection History'!$D$5:$D$500," + idx + "),'Customer Directory'!$A$5:$A$124,0)),\"\")", result: sampleCust.find((c) => c[0] === sampleCollections[sampleCollections.length - offset]?.[3])?.[1] ?? "" };
    dash.getCell("N" + r).value = { formula: "IF(COUNTA('Collection History'!$A$5:$A$500)<" + offset + ",\"\",INDEX('Collection History'!$E$5:$E$500," + idx + "))", result: sampleCollections[sampleCollections.length - offset]?.[4] ?? "" };
    dash.getCell("O" + r).value = { formula: "IF(COUNTA('Collection History'!$A$5:$A$500)<" + offset + ",0,INDEX('Collection History'!$F$5:$F$500," + idx + "))", result: sampleCollections[sampleCollections.length - offset]?.[5] ?? 0 };
    styleDataCell(dash.getCell("J" + r), { numFmt: DATE_FMT, align: "center" });
    styleDataCell(dash.getCell("L" + r), { bold: true });
    styleDataCell(dash.getCell("N" + r), { align: "center" });
    styleDataCell(dash.getCell("O" + r), { numFmt: INR_FMT, align: "right", bold: true });
    dash.getRow(r).height = 20;
  }
  dash.mergeCells("B57:P57");
  dash.getCell("B57").value = "Risk score is an internal collection-management indicator based on overdue age, overdue exposure and credit-limit utilization; it is not a credit-bureau score.";
  dash.getCell("B57").font = { name: "Calibri", size: 8, italic: true, color: { argb: COLORS.textMuted } };
  dash.getCell("B57").alignment = { vertical: "middle", horizontal: "left", wrapText: true };
  dash.getRow(57).height = 25;

  // TAB 2: AR Summary (Clean Chart Data Sheet)
  const arSum = wb.addWorksheet("AR Summary", { properties: { tabColor: { argb: COLORS.navyMid } } });
  arSum.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(arSum, "Accounts Receivable & Aging Summary Engine", "Auto-calculates collected vs outstanding, customer payment modes, and aging buckets.", "H");

  styleTableHeader(arSum.getRow(4), 1, 2, COLORS.navyMid);
  arSum.getRow(4).getCell(1).value = "Receivables Status";
  arSum.getRow(4).getCell(2).value = "Amount (₹)";
  arSum.getRow(5).getCell(1).value = "Collected";
  arSum.getRow(5).getCell(2).value = { formula: "SUM('Collection History'!F5:F500)", result: totalCollected };
  arSum.getRow(6).getCell(1).value = "Outstanding Due";
  arSum.getRow(6).getCell(2).value = { formula: "SUM('Credit Ledger'!H5:H500)", result: totalOut };
  styleDataCell(arSum.getRow(5).getCell(1), { bold: true });
  styleDataCell(arSum.getRow(5).getCell(2), { numFmt: INR_FMT, align: "right" });
  styleDataCell(arSum.getRow(6).getCell(1), { bold: true });
  styleDataCell(arSum.getRow(6).getCell(2), { numFmt: INR_FMT, align: "right" });

  styleTableHeader(arSum.getRow(10), 1, 4, COLORS.indigo);
  ["Aging Bucket", "Open Bills", "Balance Due", "% Share"].forEach((h, i) => (arSum.getRow(10).getCell(i + 1).value = h));
  ["Not Due", "1-30 Days", "31-60 Days", "60+ Days"].forEach((b, idx) => {
    const rIdx = 11 + idx;
    const row = arSum.getRow(rIdx);
    const est = b === "60+ Days" ? 8500 : b === "31-60 Days" ? 15000 : b === "Not Due" ? 17000 : 0;
    row.getCell(1).value = b;
    row.getCell(2).value = { formula: `COUNTIF('Credit Ledger'!$J$5:$J$500,A${rIdx})`, result: est > 0 ? 1 : 0 };
    row.getCell(3).value = { formula: `SUMIFS('Credit Ledger'!$H$5:$H$500,'Credit Ledger'!$J$5:$J$500,A${rIdx})`, result: est };
    row.getCell(4).value = { formula: `IFERROR(C${rIdx}/SUM($C$11:$C$14),0)`, result: est / totalOut };
    styleDataCell(row.getCell(1), { bold: true });
    styleDataCell(row.getCell(2), { numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(3), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(4), { numFmt: PCT_FMT, align: "right" });
  });

  styleTableHeader(arSum.getRow(4), 6, 8, COLORS.teal);
  ["Payment Mode", "Total Collected", "% Share"].forEach((h, i) => (arSum.getRow(4).getCell(6 + i).value = h));
  ["UPI", "Bank Transfer", "Cash", "Cheque"].forEach((mode, idx) => {
    const rIdx = 5 + idx;
    const row = arSum.getRow(rIdx);
    const val = sampleCollections.filter((c) => c[4] === mode).reduce((a, b) => a + b[5], 0);
    row.getCell(6).value = mode;
    row.getCell(7).value = { formula: `SUMIFS('Collection History'!$F$5:$F$500,'Collection History'!$E$5:$E$500,F${rIdx})`, result: val };
    row.getCell(8).value = { formula: `IFERROR(G${rIdx}/SUM($G$5:$G$8),0)`, result: val / totalCollected };
    styleDataCell(row.getCell(6), { bold: true });
    styleDataCell(row.getCell(7), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(8), { numFmt: PCT_FMT, align: "right" });
  });
  [20, 14, 15, 13, 4, 18, 16, 13].forEach((w, i) => (arSum.getColumn(i + 1).width = w));

  // TAB 3: Customer Directory
  const cust = wb.addWorksheet("Customer Directory");
  cust.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(cust, "Customer Directory, Credit Risk & Collection Follow-up Tracker", "Balances, overdue age and risk calculate live. Blue columns record collection contacts, next follow-up dates and outcomes.", "U");
  styleTableHeader(cust.getRow(4), 1, 21, COLORS.navyMid);
  ["Customer ID", "Customer Name", "Phone", "City", "Credit Limit", "Total Credit", "Total Paid", "Outstanding", "Overdue Bal", "Status", "Limit Check", "Outstanding Rank", "Max Days Overdue", "Risk Score", "Risk Level", "Follow-up Priority", "Follow-up Rank", "Next Follow-up Date", "Follow-up Status", "Last Contact Date", "Collection Notes"].forEach(
    (h, i) => (cust.getRow(4).getCell(i + 1).value = h)
  );
  for (let i = 0; i < 120; i++) {
    const rIdx = 5 + i;
    const row = cust.getRow(rIdx);
    row.height = 20;
    const c = sampleCust[i];
    const cred = c ? sampleInvoices.filter((iv) => iv[1] === c[0]).reduce((a, b) => a + b[4], 0) : 0;
    const paid = c ? sampleCollections.filter((col) => col[3] === c[0]).reduce((a, b) => a + b[5], 0) : 0;
    if (c) {
      row.getCell(1).value = c[0];
      row.getCell(2).value = c[1];
      row.getCell(3).value = c[2];
      row.getCell(4).value = c[3];
      row.getCell(5).value = c[4];
    }
    row.getCell(6).value = { formula: `IF(A${rIdx}="",0,SUMIFS('Credit Ledger'!$F$5:$F$500,'Credit Ledger'!$B$5:$B$500,A${rIdx}))`, result: cred };
    row.getCell(7).value = { formula: `IF(A${rIdx}="",0,SUMIFS('Collection History'!$F$5:$F$500,'Collection History'!$D$5:$D$500,A${rIdx}))`, result: paid };
    row.getCell(8).value = { formula: `IF(A${rIdx}="",0,F${rIdx}-G${rIdx})`, result: cred - paid };
    row.getCell(9).value = { formula: `IF(A${rIdx}="",0,SUMIFS('Credit Ledger'!$H$5:$H$500,'Credit Ledger'!$B$5:$B$500,A${rIdx},'Credit Ledger'!$I$5:$I$500,">0"))`, result: Math.max(0, cred - paid) };
    row.getCell(10).value = c ? { formula: `IF(A${rIdx}="","",IF(H${rIdx}<=0,"Settled",IF(I${rIdx}>0,"Overdue","Due")))`, result: cred - paid <= 0 ? "Settled" : "Due" } : { formula: `IF(A${rIdx}="","",IF(H${rIdx}<=0,"Settled",IF(I${rIdx}>0,"Overdue","Due")))` };
    row.getCell(11).value = c ? { formula: `IF(A${rIdx}="","",IF(AND(E${rIdx}>0,H${rIdx}>E${rIdx}),"OVER LIMIT","OK"))`, result: cred - paid > c[4] ? "OVER LIMIT" : "OK" } : { formula: `IF(A${rIdx}="","",IF(AND(E${rIdx}>0,H${rIdx}>E${rIdx}),"OVER LIMIT","OK"))` };
    const outstandingRank = c && cred - paid > 0 ? sampleCust.filter((other, j) => {
      const otherCredit = sampleInvoices.filter((iv) => iv[1] === other[0]).reduce((a, b) => a + b[4], 0);
      const otherPaid = sampleCollections.filter((col) => col[3] === other[0]).reduce((a, b) => a + b[5], 0);
      return otherCredit - otherPaid > cred - paid || (otherCredit - otherPaid === cred - paid && j <= i);
    }).length : "";
    row.getCell(12).value = { formula: 'IF(OR(A'+rIdx+'="",H'+rIdx+'<=0),"",COUNTIFS($H$5:$H$124,">"&H'+rIdx+',$A$5:$A$124,"<>")+COUNTIFS($H$5:H'+rIdx+',H'+rIdx+',$A$5:A'+rIdx+',"<>"))', result: outstandingRank };
    const maxDaysOverdue = c ? Math.max(0, ...sampleInvoices.filter((iv) => iv[1] === c[0]).map((iv) => {
      const paidForInvoice = sampleCollections.filter((col) => col[2] === iv[0]).reduce((a, col) => a + col[5], 0);
      return iv[4] - paidForInvoice > 0 && iv[3] < new Date() ? Math.floor((Date.now() - iv[3].getTime()) / 86400000) : 0;
    })) : 0;
    const overdueBalance = c ? sampleInvoices.filter((iv) => iv[1] === c[0]).reduce((sum, iv) => {
      const paidForInvoice = sampleCollections.filter((col) => col[2] === iv[0]).reduce((a, col) => a + col[5], 0);
      return sum + (iv[4] - paidForInvoice > 0 && iv[3] < new Date() ? iv[4] - paidForInvoice : 0);
    }, 0) : 0;
    const riskScore = c ? Math.min(100, (maxDaysOverdue >= 60 ? 45 : maxDaysOverdue >= 31 ? 30 : maxDaysOverdue > 0 ? 15 : 0) + (overdueBalance > 0 ? 20 : 0) + (c[4] > 0 && cred - paid > c[4] ? 25 : 0) + (cred - paid > 0 && overdueBalance / (cred - paid) >= 0.5 ? 10 : 0)) : 0;
    const riskLevel = riskScore >= 60 ? "High" : riskScore >= 30 ? "Medium" : riskScore > 0 ? "Low" : "Current";
    const followUp = maxDaysOverdue >= 60 || riskLevel === "High" ? "Urgent — Call Today" : maxDaysOverdue >= 31 || riskLevel === "Medium" ? "Call Within 3 Days" : maxDaysOverdue > 0 ? "Send Reminder" : "No Action";
    const riskRank = c && maxDaysOverdue > 0 ? sampleCust.filter((other, j) => {
      const otherInvoices = sampleInvoices.filter((iv) => iv[1] === other[0]);
      const otherDays = Math.max(0, ...otherInvoices.map((iv) => {
        const p = sampleCollections.filter((col) => col[2] === iv[0]).reduce((a, col) => a + col[5], 0);
        return iv[4] - p > 0 && iv[3] < new Date() ? Math.floor((Date.now() - iv[3].getTime()) / 86400000) : 0;
      }));
      const otherOverdue = otherInvoices.reduce((sum, iv) => {
        const p = sampleCollections.filter((col) => col[2] === iv[0]).reduce((a, col) => a + col[5], 0);
        return sum + (iv[4] - p > 0 && iv[3] < new Date() ? iv[4] - p : 0);
      }, 0);
      const otherCredit = otherInvoices.reduce((sum, iv) => sum + iv[4], 0);
      const otherPaid = sampleCollections.filter((col) => col[3] === other[0]).reduce((sum, col) => sum + col[5], 0);
      const otherBalance = otherCredit - otherPaid;
      const otherScore = Math.min(100, (otherDays >= 60 ? 45 : otherDays >= 31 ? 30 : otherDays > 0 ? 15 : 0) + (otherOverdue > 0 ? 20 : 0) + (other[4] > 0 && otherBalance > other[4] ? 25 : 0) + (otherBalance > 0 && otherOverdue / otherBalance >= 0.5 ? 10 : 0));
      return otherDays > 0 && (otherScore > riskScore || (otherScore === riskScore && j <= i));
    }).length : "";
    row.getCell(13).value = { formula: "IF(A" + rIdx + "=\"\",\"\",MAXIFS('Credit Ledger'!$I$5:$I$304,'Credit Ledger'!$B$5:$B$304,A" + rIdx + "))", result: maxDaysOverdue };
    row.getCell(14).value = { formula: 'IF(A'+rIdx+'="","",MIN(100,IF(M'+rIdx+'>=60,45,IF(M'+rIdx+'>=31,30,IF(M'+rIdx+'>0,15,0)))+IF(I'+rIdx+'>0,20,0)+IF(AND(E'+rIdx+'>0,H'+rIdx+'>E'+rIdx+'),25,0)+IF(AND(H'+rIdx+'>0,I'+rIdx+'/H'+rIdx+'>=0.5),10,0)))', result: riskScore };
    row.getCell(15).value = { formula: 'IF(A'+rIdx+'="","",IF(N'+rIdx+'>=60,"High",IF(N'+rIdx+'>=30,"Medium",IF(N'+rIdx+'>0,"Low","Current"))))', result: riskLevel };
    row.getCell(16).value = { formula: 'IF(A'+rIdx+'="","",IF(OR(M'+rIdx+'>=60,O'+rIdx+'="High"),"Urgent — Call Today",IF(OR(M'+rIdx+'>=31,O'+rIdx+'="Medium"),"Call Within 3 Days",IF(M'+rIdx+'>0,"Send Reminder","No Action"))))', result: followUp };
    row.getCell(17).value = { formula: 'IF(OR(A'+rIdx+'="",M'+rIdx+'<=0),"",COUNTIFS($N$5:$N$124,">"&N'+rIdx+',$M$5:$M$124,">0",$A$5:$A$124,"<>")+COUNTIFS($N$5:N'+rIdx+',N'+rIdx+',$M$5:M'+rIdx+',">0",$A$5:A'+rIdx+',"<>"))', result: riskRank };
    row.getCell(18).value = c ? "" : "";
    row.getCell(19).value = c ? (maxDaysOverdue > 0 ? "Pending" : "Not Required") : "";
    row.getCell(20).value = "";
    row.getCell(21).value = "";
    row.getCell(18).dataValidation = { type: "date", operator: "between", allowBlank: true, formulae: [new Date("2020-01-01"), new Date("2100-12-31")] };
    row.getCell(19).dataValidation = { type: "list", allowBlank: true, formulae: ['"Pending,Contacted,Promised to Pay,Partially Paid,Disputed,Escalate,Closed,Not Required"'] };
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
    styleDataCell(row.getCell(12), { numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(13), { numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(14), { numFmt: INT_FMT, align: "center", bold: true });
    styleDataCell(row.getCell(15), { align: "center", bold: true });
    styleDataCell(row.getCell(16), { align: "center", bold: true });
    styleDataCell(row.getCell(17), { numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(18), { isInput: true, numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(19), { isInput: true, align: "center", bold: true });
    styleDataCell(row.getCell(20), { isInput: true, numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(21), { isInput: true });
  }
  [13, 24, 15, 17, 14, 14, 14, 14, 14, 14, 14, 14, 17, 12, 13, 22, 15, 19, 20, 18, 30].forEach((w, i) => (cust.getColumn(i + 1).width = w));

  // TAB 4: Credit Ledger
  const ledger = wb.addWorksheet("Credit Ledger");
  ledger.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(ledger, "Invoice Credit Ledger", "Log credit bills here. Amount Paid updates automatically from Collection History.", "K");
  styleTableHeader(ledger.getRow(4), 1, 11, COLORS.indigo);
  ["Invoice #", "Customer ID", "Customer Name", "Credit Date", "Due Date", "Credit Amount", "Amount Paid (Auto)", "Balance Due", "Days Overdue", "Aging Bucket", "Notes"].forEach(
    (h, i) => (ledger.getRow(4).getCell(i + 1).value = h)
  );
  for (let i = 0; i < 300; i++) {
    const rIdx = 5 + i;
    const row = ledger.getRow(rIdx);
    row.height = 20;
    const s = sampleInvoices[i];
    const paid = s ? sampleCollections.filter((c) => c[2] === s[0]).reduce((a, b) => a + b[5], 0) : 0;
    const bal = s ? Math.max(0, s[4] - paid) : 0;
    if (s) {
      row.getCell(1).value = s[0];
      row.getCell(2).value = s[1];
      row.getCell(4).value = s[2];
      row.getCell(5).value = s[3];
      row.getCell(6).value = s[4];
      row.getCell(11).value = s[5];
    }
    row.getCell(3).value = s ? { formula: `IF(B${rIdx}="","",IFERROR(INDEX('Customer Directory'!$B$5:$B$124,MATCH(B${rIdx},'Customer Directory'!$A$5:$A$124,0)),"Unknown"))`, result: sampleCust.find((c) => c[0] === s[1])?.[1] ?? "" } : { formula: `IF(B${rIdx}="","",IFERROR(INDEX('Customer Directory'!$B$5:$B$124,MATCH(B${rIdx},'Customer Directory'!$A$5:$A$124,0)),"Unknown"))` };
    row.getCell(7).value = { formula: `IF(A${rIdx}="",0,SUMIFS('Collection History'!$F$5:$F$500,'Collection History'!$C$5:$C$500,A${rIdx}))`, result: paid };
    row.getCell(8).value = { formula: `IF(F${rIdx}="",0,MAX(0,F${rIdx}-G${rIdx}))`, result: bal };
    const daysOverdue = s && bal > 0 && s[3] < new Date() ? Math.floor((Date.now() - s[3].getTime()) / 86400000) : 0;
    const agingBucket = bal <= 0 ? "Settled" : daysOverdue === 0 ? "Not Due" : daysOverdue <= 30 ? "1-30 Days" : daysOverdue <= 60 ? "31-60 Days" : "60+ Days";
    row.getCell(9).value = { formula: 'IF(OR(E'+rIdx+'="",H'+rIdx+'<=0),0,MAX(0,TODAY()-E'+rIdx+'))', result: daysOverdue };
    row.getCell(10).value = s ? { formula: 'IF(F'+rIdx+'="","",IF(H'+rIdx+'<=0,"Settled",IF(I'+rIdx+'=0,"Not Due",IF(I'+rIdx+'<=30,"1-30 Days",IF(I'+rIdx+'<=60,"31-60 Days","60+ Days")))))', result: agingBucket } : { formula: 'IF(F'+rIdx+'="","",IF(H'+rIdx+'<=0,"Settled",IF(I'+rIdx+'=0,"Not Due",IF(I'+rIdx+'<=30,"1-30 Days",IF(I'+rIdx+'<=60,"31-60 Days","60+ Days")))))' };
    row.getCell(2).dataValidation = { type: "list", allowBlank: true, formulae: ["='Customer Directory'!$A$5:$A$124"] };
    styleDataCell(row.getCell(1), { isInput: true, align: "center" });
    styleDataCell(row.getCell(2), { isInput: true, align: "center" });
    styleDataCell(row.getCell(3));
    styleDataCell(row.getCell(4), { isInput: true, numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(5), { isInput: true, numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(6), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(7), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(8), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(9), { numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(10), { align: "center", bold: true });
    styleDataCell(row.getCell(11), { isInput: true });
  }
  [12, 14, 24, 13, 13, 15, 16, 15, 13, 14, 26].forEach((w, i) => (ledger.getColumn(i + 1).width = w));

  // TAB 5: Collection History
  const coll = wb.addWorksheet("Collection History");
  coll.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(coll, "Customer Payments & Collection Mode Log", "Record partial or full customer receipts and select Payment Mode.", "H");
  styleTableHeader(coll.getRow(4), 1, 8, COLORS.teal);
  ["Receipt #", "Date", "Invoice #", "Customer ID", "Payment Mode (How Paid)", "Amount Received", "UTR / Cheque Ref", "Notes"].forEach(
    (h, i) => (coll.getRow(4).getCell(i + 1).value = h)
  );
  for (let i = 0; i < 300; i++) {
    const rIdx = 5 + i;
    const row = coll.getRow(rIdx);
    row.height = 20;
    const s = sampleCollections[i];
    if (s) {
      row.getCell(1).value = s[0];
      row.getCell(2).value = s[1];
      row.getCell(3).value = s[2];
      row.getCell(4).value = s[3];
      row.getCell(5).value = s[4];
      row.getCell(6).value = s[5];
      row.getCell(7).value = s[6];
      row.getCell(8).value = s[7];
    }
    row.getCell(3).dataValidation = { type: "list", allowBlank: true, formulae: ["='Credit Ledger'!$A$5:$A$304"] };
    row.getCell(4).dataValidation = { type: "list", allowBlank: true, formulae: ["='Customer Directory'!$A$5:$A$124"] };
    row.getCell(5).dataValidation = { type: "list", allowBlank: true, formulae: ['"UPI,Bank Transfer,Cash,Cheque"'] };
    styleDataCell(row.getCell(1), { isInput: true, align: "center" });
    styleDataCell(row.getCell(2), { isInput: true, numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(3), { isInput: true, align: "center" });
    styleDataCell(row.getCell(4), { isInput: true, align: "center" });
    styleDataCell(row.getCell(5), { isInput: true, align: "center" });
    styleDataCell(row.getCell(6), { isInput: true, numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(7), { isInput: true, align: "center" });
    styleDataCell(row.getCell(8), { isInput: true });
  }
  [12, 14, 13, 14, 24, 16, 16, 26].forEach((w, i) => (coll.getColumn(i + 1).width = w));

  addInstructionsSheet(wb, "Pro Customer Credit & Aging Ledger", [
    ["1. Add Customers", "Enter customers and credit limits on Customer Directory."],
    ["2. Issue Credit Bills", "Log invoices and due dates on Credit Ledger."],
    ["3. Log Collections & How Paid", "Record receipts on Collection History selecting UPI, Bank Transfer, Cash, or Cheque."],
    ["4. Track Collection Follow-ups", "On Customer Directory, use the blue Next Follow-up Date, Follow-up Status, Last Contact Date and Collection Notes columns to record calls, promises, disputes and next actions. The AR Dashboard shows the follow-up date and status for the highest-priority overdue customers."],
    ["5. Follow-up Status Choices", "Use Pending, Contacted, Promised to Pay, Partially Paid, Disputed, Escalate, Closed or Not Required. Update the status after each customer interaction."],
  ]);

  await wb.xlsx.writeFile(path.join(OUTPUT_DIR, "pro-customer-credit-aging-ledger.xlsx"));
}

// ============================================================================
// 4. PRO BUSINESS EXPENSE & TAX CATEGORY TRACKER
// ============================================================================
async function buildProExpenseGstWorkbook(): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "NeatGrid";
  wb.created = new Date("2026-12-17T00:00:00Z");
  wb.calcProperties.fullCalcOnLoad = true;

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

  const sampleExp: Array<[Date, string, string, string, string, number, number, string, string]> = [
    [new Date("2026-10-05"), "Metro Cash & Carry", "October grocery lot", "Stock & Inventory", "Business Bank", 22000, 0.05, "Yes", "BILL-310"],
    [new Date("2026-10-10"), "Plaza Properties", "Shop rent October", "Rent & Lease", "Business Bank", 12000, 0, "No", "RENT-OCT"],
    [new Date("2026-11-04"), "Metro Cash & Carry", "Festive inventory stock", "Stock & Inventory", "Business Bank", 28000, 0.05, "Yes", "BILL-390"],
    [new Date("2026-11-12"), "Local Staff Payroll", "Helper salary Nov", "Staff & Wages", "Cash Till", 16000, 0, "No", "WAGE-NOV"],
    [new Date("2026-11-18"), "Meta Ads", "Local promo campaign", "Marketing & Ads", "Business Card", 3200, 0.18, "Yes", "ADS-221"],
    [new Date("2026-12-02"), "Metro Cash & Carry", "Monthly stock refill", "Stock & Inventory", "Business Bank", 18000, 0.05, "Yes", "BILL-441"],
    [new Date("2026-12-05"), "Plaza Properties", "Shop rent December", "Rent & Lease", "Business Bank", 12000, 0, "No", "RENT-DEC"],
    [new Date("2026-12-08"), "Airtel Business", "Shop fiber & phone", "Electricity & Internet", "UPI Wallet", 1200, 0.18, "Yes", "AIR-998"],
    [new Date("2026-12-10"), "PackWell Suppliers", "Carry bags & cartons", "Packaging & Supplies", "Cash Till", 2200, 0.12, "Yes", "PW-112"],
    [new Date("2026-12-12"), "SpeedCourier", "Wholesale dispatch", "Transport & Delivery", "UPI Wallet", 3100, 0.12, "Yes", "SC-882"],
    [new Date("2026-12-14"), "Zoho Books", "Accounting renewal", "Software & Bank Fees", "Business Card", 1500, 0.18, "Yes", "ZOH-01"],
  ];

  const totalBase = sampleExp.reduce((a, b) => a + b[5], 0);
  const totalGst = sampleExp.reduce((a, b) => a + b[5] * b[6], 0);
  const totalSpend = totalBase + totalGst;
  const budgetTotal = cats.reduce((a, b) => a + b[1], 0);

  // TAB 1: Executive Visual Dashboard
  const dash = wb.addWorksheet("Dashboard", { properties: { tabColor: { argb: COLORS.indigo } } });
  paintDashboardCanvas(dash, 78);
  styleDashBanner(
    dash,
    "Business Expense, Budget Control & Input GST Dashboard",
    "Category budget variance, spend by payment account, monthly GST trend, and tax readiness.",
    "FY 2026–27  ·  INR (₹)  ·  GST READY"
  );

  styleDashKpiCard(
    dash, 2, 4, "B", "D", COLORS.indigo,
    "TOTAL SPEND (INCL. TAX)",
    "SUM('Expense Log'!I5:I500)", totalSpend, INR_FMT,
    `=COUNTA('Expense Log'!B5:B500)&" vendor bills logged"`,
    `${sampleExp.length} vendor bills logged`, COLORS.textMuted
  );
  styleDashKpiCard(
    dash, 6, 8, "F", "H", COLORS.navyMid,
    "BASE TAXABLE SPEND",
    "SUM('Expense Log'!F5:F500)", totalBase, INR_FMT,
    `="Excl. GST taxes"`,
    "Excl. GST taxes", COLORS.textMuted
  );
  styleDashKpiCard(
    dash, 10, 12, "J", "L", COLORS.teal,
    "CLAIMABLE INPUT GST",
    `SUMIFS('Expense Log'!H5:H500,'Expense Log'!J5:J500,"Yes")`, totalGst, INR_FMT,
    `="Tax credit eligible"`,
    "Tax credit eligible", COLORS.green
  );
  styleDashKpiCard(
    dash, 14, 16, "N", "P", COLORS.amber,
    "MONTHLY BUDGET CAP",
    "SUM('Budget & GST Summary'!B5:B13)", budgetTotal, INR_FMT,
    `="Actual vs Budget: "&TEXT(IFERROR(B7/N7,0),"0.0%")`,
    `Used: ${((totalSpend / budgetTotal) * 100).toFixed(1)}% of cap`, COLORS.amberText
  );

  styleChartCardFrame(dash, 2, 8, "B", "H", 10, 23, "Monthly Budget vs. Actual Spend by Category");
  styleChartCardFrame(dash, 10, 16, "J", "P", 10, 23, "Expense Breakdown Share by Category");
  styleChartCardFrame(dash, 2, 8, "B", "H", 25, 38, "How We Paid — Outflow by Payment Account");
  styleChartCardFrame(dash, 10, 16, "J", "P", 25, 38, "Monthly Spend & Input GST Trend (FY 2026–27)");

  // Bottom Executive Panels (Rows 40..47)
  styleSummaryPanelHeader(dash, 2, 8, "B", "H", 40, "Top Expense Categories & Budget Status");
  dash.getRow(41).height = 20;
  dash.mergeCells("B41:D41");
  dash.getRow(41).getCell(2).value = "Category";
  dash.getRow(41).getCell(5).value = "Budget";
  dash.getRow(41).getCell(6).value = "Actual";
  dash.getRow(41).getCell(7).value = "% Used";
  dash.getRow(41).getCell(8).value = "Status";
  for (let c = 2; c <= 8; c++) {
    const cc = dash.getRow(41).getCell(c);
    cc.font = { name: "Calibri", size: 9, bold: true, color: { argb: COLORS.textMuted } };
    cc.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.slateSoft } };
    cc.border = BORDER_THIN;
    cc.alignment = { vertical: "middle", horizontal: c <= 4 ? "left" : c === 8 ? "center" : "right" };
  }
  for (let idx = 0; idx < 6; idx++) {
    const r = 42 + idx;
    const ranked = [...cats].map(([catName, bCap]) => {
      const act = sampleExp.filter((e) => e[3] === catName).reduce((a, b) => a + b[5] * (1 + b[6]), 0);
      return { catName, bCap, act };
    }).sort((a, b) => b.act - a.act);
    const item = ranked[idx];
    const st = item && item.act > item.bCap ? "Over Budget" : item && item.act > 0.85 * item.bCap ? "Near Limit" : "On Track";
    const rankMatch = `MATCH(ROWS($B$42:B${r}),'Budget & GST Summary'!$G$5:$G$13,0)`;
    dash.getRow(r).height = 20;
    dash.mergeCells(`B${r}:D${r}`);
    dash.getRow(r).getCell(2).value = { formula: `IFERROR(INDEX('Budget & GST Summary'!$A$5:$A$13,${rankMatch}),"")`, result: item?.catName ?? "" };
    dash.getRow(r).getCell(5).value = { formula: `IFERROR(INDEX('Budget & GST Summary'!$B$5:$B$13,${rankMatch}),0)`, result: item?.bCap ?? 0 };
    dash.getRow(r).getCell(6).value = { formula: `IFERROR(INDEX('Budget & GST Summary'!$C$5:$C$13,${rankMatch}),0)`, result: item?.act ?? 0 };
    dash.getRow(r).getCell(7).value = { formula: `IFERROR(INDEX('Budget & GST Summary'!$E$5:$E$13,${rankMatch}),0)`, result: item && item.bCap ? item.act / item.bCap : 0 };
    dash.getRow(r).getCell(8).value = { formula: `IFERROR(INDEX('Budget & GST Summary'!$F$5:$F$13,${rankMatch}),"")`, result: item ? st : "" };
    styleDataCell(dash.getRow(r).getCell(2), { bold: true });
    styleDataCell(dash.getRow(r).getCell(3), {});
    styleDataCell(dash.getRow(r).getCell(4), {});
    styleDataCell(dash.getRow(r).getCell(5), { numFmt: INR_FMT, align: "right" });
    styleDataCell(dash.getRow(r).getCell(6), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(dash.getRow(r).getCell(7), { numFmt: PCT_FMT, align: "right" });
    styleDataCell(dash.getRow(r).getCell(8), {
      align: "center", bold: true,
      bg: st === "Over Budget" ? COLORS.redSoft : st === "Near Limit" ? COLORS.amberSoft : COLORS.greenSoft,
      textColor: st === "Over Budget" ? COLORS.redText : st === "Near Limit" ? COLORS.amberText : COLORS.greenText,
    });
  }

  styleSummaryPanelHeader(dash, 10, 16, "J", "P", 40, "Spend by Payment Account (How Paid)");
  dash.getRow(41).height = 20;
  dash.mergeCells("J41:L41");
  dash.mergeCells("N41:O41");
  dash.getRow(41).getCell(10).value = "Payment Account";
  dash.getRow(41).getCell(13).value = "Bills";
  dash.getRow(41).getCell(14).value = "Total Outflow";
  dash.getRow(41).getCell(16).value = "% Share";
  for (let c = 10; c <= 16; c++) {
    const cc = dash.getRow(41).getCell(c);
    cc.font = { name: "Calibri", size: 9, bold: true, color: { argb: COLORS.textMuted } };
    cc.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.slateSoft } };
    cc.border = BORDER_THIN;
    cc.alignment = { vertical: "middle", horizontal: c <= 12 ? "left" : "right" };
  }
  ["Business Bank", "UPI Wallet", "Cash Till", "Business Card"].forEach((acc, idx) => {
    const r = 42 + idx;
    const srcR = 5 + idx;
    const items = sampleExp.filter((e) => e[4] === acc);
    const sum = items.reduce((a, b) => a + b[5] * (1 + b[6]), 0);
    dash.getRow(r).height = 20;
    dash.mergeCells(`J${r}:L${r}`);
    dash.mergeCells(`N${r}:O${r}`);
    dash.getRow(r).getCell(10).value = { formula: `'Budget & GST Summary'!H${srcR}`, result: acc };
    dash.getRow(r).getCell(13).value = { formula: `'Budget & GST Summary'!I${srcR}`, result: items.length };
    dash.getRow(r).getCell(14).value = { formula: `'Budget & GST Summary'!J${srcR}`, result: sum };
    dash.getRow(r).getCell(16).value = { formula: `IFERROR(N${r}/SUM('Budget & GST Summary'!$J$5:$J$8),0)`, result: sum / totalSpend };
    styleDataCell(dash.getRow(r).getCell(10), { bold: true });
    styleDataCell(dash.getRow(r).getCell(11), {});
    styleDataCell(dash.getRow(r).getCell(12), {});
    styleDataCell(dash.getRow(r).getCell(13), { numFmt: INT_FMT, align: "center" });
    styleDataCell(dash.getRow(r).getCell(14), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(dash.getRow(r).getCell(15), {});
    styleDataCell(dash.getRow(r).getCell(16), { numFmt: PCT_FMT, align: "right", bg: COLORS.indigoSoft, textColor: COLORS.indigo, bold: true });
  });

  // TAB 2: Budget & GST Summary (Clean Chart Data Engine)
  const bgSum = wb.addWorksheet("Budget & GST Summary", { properties: { tabColor: { argb: COLORS.navyMid } } });
  bgSum.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(bgSum, "Category Budgets, Payment Accounts & Monthly GST Summary", "Edit Monthly Budget column B (light-blue). Charts on Dashboard read directly from this sheet.", "K");

  styleTableHeader(bgSum.getRow(4), 1, 7, COLORS.navyMid);
  ["Expense Category", "Monthly Budget", "Actual Spend", "Variance", "% Used", "Status", "Spend Rank"].forEach(
    (h, i) => (bgSum.getRow(4).getCell(i + 1).value = h)
  );
  cats.forEach(([name, budget], idx) => {
    const rIdx = 5 + idx;
    const row = bgSum.getRow(rIdx);
    row.height = 21;
    const act = sampleExp.filter((e) => e[3] === name).reduce((a, b) => a + b[5] * (1 + b[6]), 0);
    row.getCell(1).value = name;
    row.getCell(2).value = budget;
    row.getCell(3).value = { formula: `SUMIFS('Expense Log'!$I$5:$I$500,'Expense Log'!$D$5:$D$500,A${rIdx})`, result: act };
    row.getCell(4).value = { formula: `B${rIdx}-C${rIdx}`, result: budget - act };
    row.getCell(5).value = { formula: `IFERROR(C${rIdx}/B${rIdx},0)`, result: budget > 0 ? act / budget : 0 };
    row.getCell(6).value = { formula: `IF(C${rIdx}>B${rIdx},"Over Budget",IF(C${rIdx}>0.85*B${rIdx},"Near Limit","On Track"))`, result: act > budget ? "Over Budget" : act > 0.85 * budget ? "Near Limit" : "On Track" };
    row.getCell(7).value = { formula: `IF(OR(A${rIdx}="",C${rIdx}<=0),"",COUNTIFS($C$5:$C$13,">"&C${rIdx},$A$5:$A$13,"<>")+COUNTIFS($C$5:C${rIdx},C${rIdx},$A$5:A${rIdx},"<>"))`, result: act > 0 ? cats.map(([n]) => sampleExp.filter((e) => e[3] === n).reduce((a, b) => a + b[5] * (1 + b[6]), 0)).filter((v) => v > act).length + cats.slice(0, idx + 1).filter(([n]) => sampleExp.filter((e) => e[3] === n).reduce((a, b) => a + b[5] * (1 + b[6]), 0) === act).length : "" };
    styleDataCell(row.getCell(1), { isInput: true, bold: true });
    styleDataCell(row.getCell(2), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(3), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(4), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(5), { numFmt: PCT_FMT, align: "right" });
    styleDataCell(row.getCell(6), { align: "center", bold: true });
    styleDataCell(row.getCell(7), { align: "center", textColor: COLORS.textMuted });
  });

  styleTableHeader(bgSum.getRow(4), 8, 10, COLORS.indigo);
  ["Payment Account", "Entries", "Total Outflow"].forEach((h, i) => (bgSum.getRow(4).getCell(8 + i).value = h));
  ["Business Bank", "UPI Wallet", "Cash Till", "Business Card"].forEach((acc, idx) => {
    const rIdx = 5 + idx;
    const row = bgSum.getRow(rIdx);
    const items = sampleExp.filter((e) => e[4] === acc);
    const sum = items.reduce((a, b) => a + b[5] * (1 + b[6]), 0);
    row.getCell(8).value = acc;
    row.getCell(9).value = { formula: `COUNTIF('Expense Log'!$E$5:$E$500,H${rIdx})`, result: items.length };
    row.getCell(10).value = { formula: `SUMIFS('Expense Log'!$I$5:$I$500,'Expense Log'!$E$5:$E$500,H${rIdx})`, result: sum };
    styleDataCell(row.getCell(8), { bold: true });
    styleDataCell(row.getCell(9), { numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(10), { numFmt: INR_FMT, align: "right", bold: true });
  });

  // Full FY 2026–27 monthly trend with month-over-month movement.
  styleTableHeader(bgSum.getRow(12), 7, 11, COLORS.teal);
  ["Month Start", "Month", "Total Spend", "Input GST", "MoM Change"].forEach((h, i) => (bgSum.getRow(12).getCell(7 + i).value = h));
  const fyMonths = Array.from({ length: 12 }, (_, m) => new Date(Date.UTC(2026, 3 + m, 1)));
  const monthlySpendValues: number[] = [];
  for (let m = 0; m < 12; m++) {
    const rIdx = 13 + m;
    const row = bgSum.getRow(rIdx);
    row.height = 21;
    const dt = fyMonths[m];
    const mItems = sampleExp.filter((e) => e[0].getUTCFullYear() === dt.getUTCFullYear() && e[0].getUTCMonth() === dt.getUTCMonth());
    const sp = mItems.reduce((a, b) => a + b[5] * (1 + b[6]), 0);
    const gst = mItems.reduce((a, b) => a + b[5] * b[6], 0);
    monthlySpendValues.push(sp);
    row.getCell(7).value = dt;
    row.getCell(8).value = { formula: `TEXT(G${rIdx},"mmm yyyy")`, result: dt.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }) };
    row.getCell(9).value = { formula: `SUMIFS('Expense Log'!$I$5:$I$500,'Expense Log'!$A$5:$A$500,">="&G${rIdx},'Expense Log'!$A$5:$A$500,"<="&EOMONTH(G${rIdx},0))`, result: sp };
    row.getCell(10).value = { formula: `SUMIFS('Expense Log'!$H$5:$H$500,'Expense Log'!$A$5:$A$500,">="&G${rIdx},'Expense Log'!$A$5:$A$500,"<="&EOMONTH(G${rIdx},0))`, result: gst };
    const mom = m === 0 ? "" : monthlySpendValues[m - 1] > 0 ? sp / monthlySpendValues[m - 1] - 1 : "";
    row.getCell(11).value = { formula: m === 0 ? `IF(I${rIdx}=0,"",0)` : `IFERROR(IF(I${rIdx-1}=0,"",I${rIdx}/I${rIdx-1}-1),"")`, result: mom };
    styleDataCell(row.getCell(7), { numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(8), { bold: true, align: "center" });
    styleDataCell(row.getCell(9), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(10), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(11), { numFmt: PCT_FMT, align: "right" });
  }
  [24, 16, 15, 14, 11, 14, 12, 18, 13, 15, 12, 14].forEach((w, i) => (bgSum.getColumn(i + 1).width = w));

  // TAB 3: Expense Log
  const log = wb.addWorksheet("Expense Log");
  log.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(log, "Daily Business Expense & Input GST Log", "Pick Category & Account from dropdowns, enter Base Amount and GST Rate %. Column L ranks bills dynamically for the Dashboard.", "L");
  styleTableHeader(log.getRow(4), 1, 17, COLORS.indigo);
  ["Date", "Vendor", "Description", "Category", "Account (How Paid)", "Base Amount", "GST Rate %", "GST Amount", "Total Outflow", "GST Claimable", "Invoice #", "Spend Rank", "Potential ITC", "ITC Review", "Bill Outlier", "Category Budget Alert", "Review Alert"].forEach(
    (h, i) => (log.getRow(4).getCell(i + 1).value = h)
  );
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
    row.getCell(8).value = { formula: `IF(F${rIdx}="",0,F${rIdx}*G${rIdx})`, result: s ? s[5] * s[6] : 0 };
    row.getCell(9).value = { formula: `IF(F${rIdx}="",0,F${rIdx}+H${rIdx})`, result: s ? s[5] * (1 + s[6]) : 0 };
    const spendRank = s
      ? sampleExp.filter((e) => e[5] * (1 + e[6]) > s[5] * (1 + s[6])).length
        + sampleExp.slice(0, i + 1).filter((e) => e[5] * (1 + e[6]) === s[5] * (1 + s[6])).length
      : "";
    row.getCell(12).value = { formula: `IF(OR(B${rIdx}="",I${rIdx}<=0),"",COUNTIFS($I$5:$I$304,">"&I${rIdx},$B$5:$B$304,"<>")+COUNTIFS($I$5:I${rIdx},I${rIdx},$B$5:B${rIdx},"<>"))`, result: spendRank };
    row.getCell(13).value = { formula: 'IF(AND(J'+rIdx+'="Yes",H'+rIdx+'>0),H'+rIdx+',0)', result: s && s[7] === "Yes" ? s[5] * s[6] : 0 };
    row.getCell(14).value = { formula: 'IF(H'+rIdx+'<=0,"No GST",IF(J'+rIdx+'="Yes",IF(K'+rIdx+'="","Invoice Missing","Review Eligible"),"Not Claimable"))', result: !s || s[5] * s[6] <= 0 ? "No GST" : s[7] === "Yes" ? (s[8] ? "Review Eligible" : "Invoice Missing") : "Not Claimable" };
    row.getCell(15).value = { formula: `IF(OR(B${rIdx}="",I${rIdx}<=0),"",IF(I${rIdx}>2*AVERAGEIF($I$5:$I$304,">0",$I$5:$I$304),"Unusually High","Normal"))`, result: s ? (s[5] * (1 + s[6]) > 2 * totalSpend / sampleExp.length ? "Unusually High" : "Normal") : "" };
    row.getCell(16).value = { formula: `IF(OR(D${rIdx}="",I${rIdx}<=0),"",IF(SUMIFS($I$5:$I$304,$D$5:$D$304,D${rIdx})>IFERROR(INDEX('Budget & GST Summary'!$B$5:$B$13,MATCH(D${rIdx},'Budget & GST Summary'!$A$5:$A$13,0)),0),"Over Budget","Within Budget"))`, result: s ? (sampleExp.filter(e=>e[3]===s[3]).reduce((a,e)=>a+e[5]*(1+e[6]),0) > (cats.find(c=>c[0]===s[3])?.[1] ?? 0) ? "Over Budget" : "Within Budget") : "" };
    row.getCell(17).value = { formula: `IF(OR(O${rIdx}="Unusually High",P${rIdx}="Over Budget"),"Review","Normal")`, result: s && (s[5]*(1+s[6]) > 2*totalSpend/sampleExp.length || sampleExp.filter(e=>e[3]===s[3]).reduce((a,e)=>a+e[5]*(1+e[6]),0) > (cats.find(c=>c[0]===s[3])?.[1] ?? 0)) ? "Review" : s ? "Normal" : "" };
    row.getCell(4).dataValidation = { type: "list", allowBlank: true, formulae: ["='Budget & GST Summary'!$A$5:$A$13"] };
    row.getCell(5).dataValidation = { type: "list", allowBlank: true, formulae: ['"Business Bank,UPI Wallet,Cash Till,Business Card"'] };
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
    styleDataCell(row.getCell(12), { numFmt: INT_FMT, align: "center", textColor: COLORS.textMuted });
    styleDataCell(row.getCell(13), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(14), { align: "center", bold: true });
    styleDataCell(row.getCell(15), { align: "center", bold: true });
    styleDataCell(row.getCell(16), { align: "center", bold: true });
    styleDataCell(row.getCell(17), { align: "center", bold: true });
  }
  [14, 22, 26, 22, 19, 14, 12, 13, 15, 13, 14, 12, 15, 19, 18, 20, 15].forEach((w, i) => (log.getColumn(i + 1).width = w));

  // Dynamic individual-bill ranking and budget warning dashboard.
  styleSummaryPanelHeader(dash, 2, 16, "B", "P", 50, "Highest Individual Expenses & Spend Alerts");
  dash.getRow(51).height = 20;
  dash.mergeCells("B51:C51");
  dash.mergeCells("D51:F51");
  dash.mergeCells("G51:J51");
  dash.mergeCells("K51:M51");
  dash.mergeCells("N51:P51");
  [["B51", "Date"], ["D51", "Vendor"], ["G51", "Category"], ["K51", "Total Outflow"], ["N51", "Spend Signal"]].forEach(([addr, label]) => {
    const cell = dash.getCell(addr);
    cell.value = label;
    cell.font = { name: "Calibri", size: 9, bold: true, color: { argb: COLORS.textMuted } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.slateSoft } };
    cell.border = BORDER_THIN;
    cell.alignment = { vertical: "middle", horizontal: "center" };
  });
  const rankedExpenseSamples = [...sampleExp].sort((a, b) => (b[5] * (1 + b[6])) - (a[5] * (1 + a[6])));
  for (let idx = 0; idx < 5; idx++) {
    const r = 52 + idx;
    const item = rankedExpenseSamples[idx];
    const rankMatch = `MATCH(ROWS($B$52:B${r}),'Expense Log'!$L$5:$L$304,0)`;
    const spend = item ? item[5] * (1 + item[6]) : 0;
    const avgSpend = totalSpend / sampleExp.length;
    const signal = item ? (spend > avgSpend ? "Above Average" : "Normal") : "";
    dash.getRow(r).height = 21;
    dash.mergeCells(`B${r}:C${r}`);
    dash.mergeCells(`D${r}:F${r}`);
    dash.mergeCells(`G${r}:J${r}`);
    dash.mergeCells(`K${r}:M${r}`);
    dash.mergeCells(`N${r}:P${r}`);
    dash.getCell(`B${r}`).value = { formula: `IFERROR(INDEX('Expense Log'!$A$5:$A$304,${rankMatch}),"")`, result: item?.[0] ?? "" };
    dash.getCell(`D${r}`).value = { formula: `IFERROR(INDEX('Expense Log'!$B$5:$B$304,${rankMatch}),"")`, result: item?.[1] ?? "" };
    dash.getCell(`G${r}`).value = { formula: `IFERROR(INDEX('Expense Log'!$D$5:$D$304,${rankMatch}),"")`, result: item?.[3] ?? "" };
    dash.getCell(`K${r}`).value = { formula: `IFERROR(INDEX('Expense Log'!$I$5:$I$304,${rankMatch}),0)`, result: spend };
    dash.getCell(`N${r}`).value = { formula: `IF(K${r}=0,"",IF(K${r}>AVERAGEIF('Expense Log'!$I$5:$I$304,">0",'Expense Log'!$I$5:$I$304),"Above Average","Normal"))`, result: signal };
    styleDataCell(dash.getCell(`B${r}`), { align: "center" });
    styleDataCell(dash.getCell(`D${r}`), { bold: true });
    styleDataCell(dash.getCell(`G${r}`), {});
    styleDataCell(dash.getCell(`K${r}`), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(dash.getCell(`N${r}`), { align: "center", bold: true, bg: signal === "Above Average" ? COLORS.amberSoft : COLORS.greenSoft, textColor: signal === "Above Average" ? COLORS.amberText : COLORS.greenText });
  }
  dash.mergeCells("B58:P58");
  dash.getCell("B58").value = {
    formula: `"Budget alerts: "&COUNTIF('Budget & GST Summary'!$F$5:$F$13,"Over Budget")&" over budget · "&COUNTIF('Budget & GST Summary'!$F$5:$F$13,"Near Limit")&" near limit · Highest bill: "&TEXT(MAX('Expense Log'!$I$5:$I$304),"₹#,##0")`,
    result: `Budget alerts: ${cats.filter(([name,budget]) => sampleExp.filter((e) => e[3] === name).reduce((a,b) => a + b[5]*(1+b[6]),0) > budget).length} over budget · ${cats.filter(([name,budget]) => { const actual = sampleExp.filter((e) => e[3] === name).reduce((a,b) => a + b[5]*(1+b[6]),0); return actual > 0.85*budget && actual <= budget; }).length} near limit · Highest bill: ₹${Math.max(...sampleExp.map((e) => e[5]*(1+e[6]))).toLocaleString("en-IN")}`
  };
  dash.getCell("B58").font = { name: "Calibri", size: 9, bold: true, color: { argb: COLORS.navy } };
  dash.getCell("B58").fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.indigoSoft } };
  dash.getCell("B58").alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  dash.getCell("B58").border = BORDER_THIN;
  dash.getRow(58).height = 24;

  styleSummaryPanelHeader(dash, 2, 16, "B", "P", 60, "Budget vs Actual — Executive Performance");
  dash.mergeCells("B61:P61");
  const overBudgetCount = cats.filter(([name, budget]) => sampleExp.filter((e) => e[3] === name).reduce((a, e) => a + e[5] * (1 + e[6]), 0) > budget).length;
  const nearLimitCount = cats.filter(([name, budget]) => { const actual = sampleExp.filter((e) => e[3] === name).reduce((a, e) => a + e[5] * (1 + e[6]), 0); return actual > 0.85 * budget && actual <= budget; }).length;
  const peakMonthIdx = monthlySpendValues.indexOf(Math.max(...monthlySpendValues));
  const peakMonthLabel = fyMonths[peakMonthIdx].toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
  dash.getCell("B61").value = {
    formula: `"Logged spend: "&TEXT(SUM('Expense Log'!$I$5:$I$500),"₹#,##0")&"  |  Budget cap: "&TEXT(SUM('Budget & GST Summary'!$B$5:$B$13),"₹#,##0")&"  |  Variance: "&TEXT(SUM('Budget & GST Summary'!$B$5:$B$13)-SUM('Expense Log'!$I$5:$I$500),"₹#,##0")&"  |  Over budget: "&COUNTIF('Budget & GST Summary'!$F$5:$F$13,"Over Budget")&" categories  |  Near limit: "&COUNTIF('Budget & GST Summary'!$F$5:$F$13,"Near Limit")&"  |  Highest spend month: "&INDEX('Budget & GST Summary'!$H$13:$H$24,MATCH(MAX('Budget & GST Summary'!$I$13:$I$24),'Budget & GST Summary'!$I$13:$I$24,0))`,
    result: `Logged spend: ₹${totalSpend.toLocaleString("en-IN")}  |  Budget cap: ₹${budgetTotal.toLocaleString("en-IN")}  |  Variance: ₹${(budgetTotal-totalSpend).toLocaleString("en-IN")}  |  Over budget: ${overBudgetCount} categories  |  Near limit: ${nearLimitCount}  |  Highest spend month: ${peakMonthLabel}`
  };
  dash.getCell("B61").font = { name: "Calibri", size: 9, bold: true, color: { argb: COLORS.navy } };
  dash.getCell("B61").fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.indigoSoft } };
  dash.getCell("B61").alignment = { vertical: "middle", horizontal: "left", wrapText: true, indent: 1 };
  dash.getCell("B61").border = BORDER_THIN;
  dash.getRow(61).height = 30;

  styleSummaryPanelHeader(dash, 2, 16, "B", "P", 64, "Input GST Credit — Reconciliation & Invoice Controls");
  const gstPanelRows = [
    ["Total GST recorded", "SUM('Expense Log'!$H$5:$H$304)", totalGst, "All recorded GST"],
    ["Potential claimable ITC", "SUM('Expense Log'!$M$5:$M$304)", sampleExp.filter((e) => e[7] === "Yes").reduce((a, e) => a + e[5] * e[6], 0), "Marked Yes — verify eligibility"],
    ["Non-claimable GST", `SUMIFS('Expense Log'!$H$5:$H$304,'Expense Log'!$J$5:$J$304,"No")`, sampleExp.filter((e) => e[7] === "No").reduce((a, e) => a + e[5] * e[6], 0), "Marked No"],
    ["Potential ITC bills", `COUNTIFS('Expense Log'!$J$5:$J$304,"Yes",'Expense Log'!$H$5:$H$304,">0")`, sampleExp.filter((e) => e[7] === "Yes" && e[5] * e[6] > 0).length, "GST-bearing bills marked Yes"],
    ["Missing invoice references", `COUNTIFS('Expense Log'!$J$5:$J$304,"Yes",'Expense Log'!$H$5:$H$304,">0",'Expense Log'!$K$5:$K$304,"")`, sampleExp.filter((e) => e[7] === "Yes" && e[5] * e[6] > 0 && !e[8]).length, "Enter invoice # before review"],
  ];
  gstPanelRows.forEach(([label, formula, result, note], idx) => {
    const r = 65 + idx;
    dash.mergeCells("B" + r + ":F" + r);
    dash.mergeCells("G" + r + ":J" + r);
    dash.mergeCells("K" + r + ":P" + r);
    dash.getCell("B" + r).value = label;
    dash.getCell("G" + r).value = { formula: "=" + formula, result };
    dash.getCell("K" + r).value = note;
    styleDataCell(dash.getCell("B" + r), { bold: true });
    styleDataCell(dash.getCell("G" + r), { numFmt: idx < 3 ? INR_FMT : INT_FMT, align: "right", bold: true });
    styleDataCell(dash.getCell("K" + r), {});
    dash.getRow(r).height = 22;
  });

  styleSummaryPanelHeader(dash, 2, 16, "B", "P", 72, "Expense Anomaly Detection — Review Before Month-End");
  const anomalyRows = [
    ["Unusually high bills", 'COUNTIF(\'Expense Log\'!$O$5:$O$304,"Unusually High")', sampleExp.filter(e=>e[5]*(1+e[6]) > 2*totalSpend/sampleExp.length).length, "Bills more than 2× the average logged bill"],
    ["Over-budget category entries", 'COUNTIF(\'Expense Log\'!$P$5:$P$304,"Over Budget")', sampleExp.filter(e=>sampleExp.filter(x=>x[3]===e[3]).reduce((a,x)=>a+x[5]*(1+x[6]),0) > (cats.find(c=>c[0]===e[3])?.[1] ?? 0)).length, "Category total is above its budget"],
    ["Bills needing review", 'COUNTIF(\'Expense Log\'!$Q$5:$Q$304,"Review")', sampleExp.filter(e=>e[5]*(1+e[6]) > 2*totalSpend/sampleExp.length || sampleExp.filter(x=>x[3]===e[3]).reduce((a,x)=>a+x[5]*(1+x[6]),0) > (cats.find(c=>c[0]===e[3])?.[1] ?? 0)).length, "Check amount, category and supporting bill"],
    ["Months with spend spike", `COUNTIF('Budget & GST Summary'!$K$14:$K$24,">0.25")`, monthlySpendValues.slice(1).filter((v,i)=>monthlySpendValues[i]>0 && v/monthlySpendValues[i]-1>0.25).length, "Month-on-month spend increased by more than 25%"],
  ];
  anomalyRows.forEach(([label, formula, result, note], idx) => {
    const r = 73 + idx;
    dash.mergeCells("B" + r + ":F" + r);
    dash.mergeCells("G" + r + ":H" + r);
    dash.mergeCells("I" + r + ":P" + r);
    dash.getCell("B" + r).value = label;
    dash.getCell("G" + r).value = { formula, result };
    dash.getCell("I" + r).value = note;
    styleDataCell(dash.getCell("B" + r), { bold: true });
    styleDataCell(dash.getCell("G" + r), { numFmt: INT_FMT, align: "center", bold: true });
    styleDataCell(dash.getCell("I" + r), {});
    dash.getRow(r).height = 23;
  });

  addInstructionsSheet(wb, "Pro Business Expense & GST Tracker", [
    ["1. Set Category Budgets", "Adjust Monthly Budget targets on the Budget & GST Summary tab."],
    ["2. Log Bills & How Paid", "Add daily vendor bills in Expense Log choosing Account (Bank, UPI, Cash, Card) and GST %."],
    ["3. Review Dashboard", "Review the dynamic Top 5 individual expenses, spend signals and budget warning summary on the Dashboard."],
  ]);

  await wb.xlsx.writeFile(path.join(OUTPUT_DIR, "pro-business-expense-gst-tracker.xlsx"));
}

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  await buildProMultiLoanWorkbook();
  await buildProSalesInventoryWorkbook();
  await buildProCustomerCreditWorkbook();
  await buildProExpenseGstWorkbook();
  console.log("Built Executive BI Pro workbooks in", OUTPUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
