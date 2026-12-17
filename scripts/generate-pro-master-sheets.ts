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
  ws.getRow(1).height = 34;

  ws.mergeCells(`A2:${lastColLetter}2`);
  const subCell = ws.getCell("A2");
  subCell.value = subtitle;
  subCell.font = { name: "Calibri", size: 10, italic: true, color: { argb: COLORS.textMuted } };
  subCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.indigoSoft } };
  subCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  ws.getRow(2).height = 22;
}

function styleTableHeader(row: ExcelJS.Row, startCol: number, endCol: number, bg = COLORS.navyMid) {
  row.height = 25;
  for (let c = startCol; c <= endCol; c++) {
    const cell = row.getCell(c);
    cell.font = { name: "Calibri", size: 10, bold: true, color: { argb: COLORS.white } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: bg } };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = BORDER_THIN;
  }
}

function styleDataCell(
  cell: ExcelJS.Cell,
  options?: { numFmt?: string; isInput?: boolean; align?: "left" | "center" | "right"; bold?: boolean; bg?: string }
) {
  cell.font = {
    name: "Calibri",
    size: 10,
    bold: Boolean(options?.bold),
    color: { argb: COLORS.textDark },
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

function styleKpiCard(
  ws: ExcelJS.Worksheet,
  colStart: string,
  colEnd: string,
  rowLabel: number,
  rowVal: number,
  label: string,
  formula: string,
  result: number | Date,
  numFmt = INR_FMT,
  accentHex = COLORS.indigo
) {
  ws.mergeCells(`${colStart}${rowLabel}:${colEnd}${rowLabel}`);
  ws.mergeCells(`${colStart}${rowVal}:${colEnd}${rowVal}`);

  const lbl = ws.getCell(`${colStart}${rowLabel}`);
  lbl.value = label;
  lbl.font = { name: "Calibri", size: 9, bold: true, color: { argb: COLORS.white } };
  lbl.fill = { type: "pattern", pattern: "solid", fgColor: { argb: accentHex } };
  lbl.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  lbl.border = {
    top: { style: "thin", color: { argb: COLORS.border } },
    left: { style: "thin", color: { argb: COLORS.border } },
    right: { style: "thin", color: { argb: COLORS.border } },
  };

  const val = ws.getCell(`${colStart}${rowVal}`);
  val.value = { formula, result };
  val.font = { name: "Calibri", size: 15, bold: true, color: { argb: COLORS.navy } };
  val.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.white } };
  val.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  val.numFmt = numFmt;
  val.border = {
    bottom: { style: "thin", color: { argb: COLORS.border } },
    left: { style: "thin", color: { argb: COLORS.border } },
    right: { style: "thin", color: { argb: COLORS.border } },
  };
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
  ws.getColumn(3).width = 88;

  styleTableHeader(ws.getRow(4), 1, 3, COLORS.indigo);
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
// 1. PRO MULTI-LOAN & PREPAYMENT PLANNER (WITH FULL PAYMENT TRACKING & HOW PAID)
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

  // Sample EMI & Prepayment records across all payment modes ("How Paid")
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

  // 1) Executive Dashboard (gridlines OFF for crisp modern dashboard card layout)
  const dash = wb.addWorksheet("Executive Dashboard", { properties: { tabColor: { argb: COLORS.indigo } } });
  dash.views = [{ showGridLines: false }];
  styleTitleBanner(
    dash,
    "Multi-Loan Portfolio, EMI Payment & How-Paid Executive Dashboard",
    "All totals, repayment progress, remaining balances, and payment-mode charts update automatically from Loan Inputs & Payment History.",
    "L"
  );

  // Top 6 Executive KPI Cards
  dash.getRow(4).height = 20;
  dash.getRow(5).height = 30;
  styleKpiCard(dash, "A", "B", 4, 5, "TOTAL LOAN PRINCIPAL", "SUM(C9:C14)", totalPrincipal, INR_FMT, COLORS.navyMid);
  styleKpiCard(dash, "C", "D", 4, 5, "TOTAL PAID TO DATE", "SUM(I9:I14)", totalPaidAll, INR_FMT, COLORS.indigo);
  styleKpiCard(dash, "E", "F", 4, 5, "PRINCIPAL REPAID", "SUM(J9:J14)", totalPrinPaid, INR_FMT, COLORS.teal);
  styleKpiCard(dash, "G", "H", 4, 5, "REMAINING BALANCE", "SUM(L9:L14)", totalRemBal, INR_FMT, "FFDC2626");
  styleKpiCard(dash, "I", "J", 4, 5, "INTEREST PAID TO DATE", "SUM(K9:K14)", totalIntPaid, INR_FMT, "FFD97706");
  styleKpiCard(dash, "K", "L", 4, 5, "OVERALL REPAYMENT %", "IFERROR(E5/A5,0)", totalPrinPaid / totalPrincipal, PCT_FMT, "FF16A34A");

  // Section 1: Loan Portfolio & Live Balance Table (rows 7..14)
  dash.getCell("A7").value = "1. Active Loan Portfolio & Live Repayment Progress (Edit light-blue inputs; payments update from Payment History tab)";
  dash.getCell("A7").font = { name: "Calibri", size: 11, bold: true, color: { argb: COLORS.navy } };

  styleTableHeader(dash.getRow(8), 1, 13, COLORS.navyMid);
  [
    "Loan Name",
    "Lender",
    "Principal",
    "Rate %",
    "Tenure (Mo)",
    "Std EMI",
    "Extra / Mo",
    "# Payments",
    "Total Paid",
    "Principal Repaid",
    "Interest Paid",
    "Remaining Balance",
    "% Repaid",
  ].forEach((h, i) => (dash.getRow(8).getCell(i + 1).value = h));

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
      row.getCell(7).value = s[5];
    }

    const loanPays = s ? samplePayments.filter((p) => p[2] === s[0]) : [];
    const cnt = loanPays.length;
    const paidSum = loanPays.reduce((a, b) => a + b[7], 0);
    const prinSum = loanPays.reduce((a, b) => a + b[8], 0);
    const intSum = loanPays.reduce((a, b) => a + b[9], 0);
    const stdEmi = s
      ? Math.round((s[2] * (s[3] / 12) * Math.pow(1 + s[3] / 12, s[4])) / (Math.pow(1 + s[3] / 12, s[4]) - 1))
      : 0;

    row.getCell(6).value = {
      formula: `IF(OR(C${rIdx}<=0,E${rIdx}<=0),0,IFERROR(PMT(D${rIdx}/12,E${rIdx},-C${rIdx}),0))`,
      result: stdEmi,
    };
    row.getCell(8).value = {
      formula: `IF(A${rIdx}="",0,COUNTIF('Payment History'!$C$5:$C$400,A${rIdx}))`,
      result: cnt,
    };
    row.getCell(9).value = {
      formula: `IF(A${rIdx}="",0,SUMIFS('Payment History'!$H$5:$H$400,'Payment History'!$C$5:$C$400,A${rIdx}))`,
      result: paidSum,
    };
    row.getCell(10).value = {
      formula: `IF(A${rIdx}="",0,SUMIFS('Payment History'!$I$5:$I$400,'Payment History'!$C$5:$C$400,A${rIdx}))`,
      result: prinSum,
    };
    row.getCell(11).value = {
      formula: `IF(A${rIdx}="",0,SUMIFS('Payment History'!$J$5:$J$400,'Payment History'!$C$5:$C$400,A${rIdx}))`,
      result: intSum,
    };
    row.getCell(12).value = {
      formula: `IF(C${rIdx}<=0,0,MAX(0,C${rIdx}-J${rIdx}))`,
      result: s ? Math.max(0, s[2] - prinSum) : 0,
    };
    row.getCell(13).value = {
      formula: `IFERROR(J${rIdx}/C${rIdx},0)`,
      result: s && s[2] > 0 ? prinSum / s[2] : 0,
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
  }

  // Section 2: "How We Paid" Payment Mode Breakdown (A17:D23) + Portfolio Balance Share (A25:B27) + Monthly Cash Outflow (F17:I23)
  dash.getCell("A16").value = "2. How We Paid — Payment Mode Breakdown";
  dash.getCell("A16").font = { name: "Calibri", size: 11, bold: true, color: { argb: COLORS.navy } };
  styleTableHeader(dash.getRow(17), 1, 4, COLORS.indigo);
  ["Payment Mode", "# Payments", "Amount Paid", "% Share"].forEach(
    (h, idx) => (dash.getRow(17).getCell(idx + 1).value = h)
  );

  const modes = ["Auto-Debit (NACH)", "UPI", "Bank Transfer (NEFT/IMPS)", "Cash", "Cheque", "Debit Card"];
  modes.forEach((mode, idx) => {
    const rIdx = 18 + idx;
    const row = dash.getRow(rIdx);
    row.height = 21;
    const matches = samplePayments.filter((p) => p[5] === mode);
    const mAmt = matches.reduce((a, b) => a + b[7], 0);
    row.getCell(1).value = mode;
    row.getCell(2).value = { formula: `COUNTIF('Payment History'!$F$5:$F$400,A${rIdx})`, result: matches.length };
    row.getCell(3).value = { formula: `SUMIFS('Payment History'!$H$5:$H$400,'Payment History'!$F$5:$F$400,A${rIdx})`, result: mAmt };
    row.getCell(4).value = { formula: `IFERROR(C${rIdx}/SUM($C$18:$C$23),0)`, result: totalPaidAll > 0 ? mAmt / totalPaidAll : 0 };

    styleDataCell(row.getCell(1), { bold: true });
    styleDataCell(row.getCell(2), { numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(3), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(4), { numFmt: PCT_FMT, align: "right" });
  });

  // Compact Repayment Progress Helper Table (A25:B27) for Donut Chart 1
  dash.getCell("A25").value = "Repayment Summary";
  dash.getCell("A25").font = { name: "Calibri", size: 10, bold: true, color: { argb: COLORS.white } };
  dash.getCell("B25").value = "Amount (₹)";
  dash.getCell("B25").font = { name: "Calibri", size: 10, bold: true, color: { argb: COLORS.white } };
  styleTableHeader(dash.getRow(25), 1, 2, COLORS.navyMid);

  dash.getRow(26).getCell(1).value = "Principal Repaid";
  dash.getRow(26).getCell(2).value = { formula: "E5", result: totalPrinPaid };
  styleDataCell(dash.getRow(26).getCell(1), { bold: true });
  styleDataCell(dash.getRow(26).getCell(2), { numFmt: INR_FMT, align: "right" });

  dash.getRow(27).getCell(1).value = "Remaining Principal";
  dash.getRow(27).getCell(2).value = { formula: "G5", result: totalRemBal };
  styleDataCell(dash.getRow(27).getCell(1), { bold: true });
  styleDataCell(dash.getRow(27).getCell(2), { numFmt: INR_FMT, align: "right" });

  // Section 3: Monthly EMI & Prepayment Cash Outflow Trend (F17:J23, Jul–Dec 2026)
  dash.getCell("F16").value = "3. Monthly EMI vs. Prepayment Cash Outflow Trend (Jul–Dec 2026)";
  dash.getCell("F16").font = { name: "Calibri", size: 11, bold: true, color: { argb: COLORS.navy } };
  styleTableHeader(dash.getRow(17), 6, 10, COLORS.teal);
  ["Month Start", "Month", "Regular EMI", "Extra Prepay", "Total Outflow"].forEach(
    (h, idx) => (dash.getRow(17).getCell(6 + idx).value = h)
  );

  for (let i = 0; i < 6; i++) {
    const rIdx = 18 + i;
    const row = dash.getRow(rIdx);
    const dt = new Date(Date.UTC(2026, 6 + i, 1));
    const mStr = dt.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
    const monthPays = samplePayments.filter((p) => p[1].getUTCMonth() === 6 + i);
    const regSum = monthPays.filter((p) => p[4] === "Regular EMI").reduce((a, b) => a + b[7], 0);
    const preSum = monthPays.filter((p) => p[4] !== "Regular EMI").reduce((a, b) => a + b[7], 0);

    row.getCell(6).value = dt;
    row.getCell(7).value = { formula: `TEXT(F${rIdx},"mmm yyyy")`, result: mStr };
    row.getCell(8).value = {
      formula: `SUMIFS('Payment History'!$H$5:$H$400,'Payment History'!$E$5:$E$400,"Regular EMI",'Payment History'!$B$5:$B$400,">="&F${rIdx},'Payment History'!$B$5:$B$400,"<="&EOMONTH(F${rIdx},0))`,
      result: regSum,
    };
    row.getCell(9).value = {
      formula: `SUMIFS('Payment History'!$H$5:$H$400,'Payment History'!$E$5:$E$400,"<>Regular EMI",'Payment History'!$B$5:$B$400,">="&F${rIdx},'Payment History'!$B$5:$B$400,"<="&EOMONTH(F${rIdx},0))`,
      result: preSum,
    };
    row.getCell(10).value = { formula: `H${rIdx}+I${rIdx}`, result: regSum + preSum };

    styleDataCell(row.getCell(6), { numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(7), { bold: true, align: "center" });
    styleDataCell(row.getCell(8), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(9), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(10), { numFmt: INR_FMT, align: "right", bold: true });
  }

  // Row 29+ reserved cleanly for the 4 native charts!
  [22, 14, 15, 10, 12, 13, 13, 12, 14, 15, 14, 16, 11].forEach((w, i) => (dash.getColumn(i + 1).width = w));

  // 2) Payment History Tab (Full tracking + "How We Paid")
  const hist = wb.addWorksheet("Payment History", { properties: { tabColor: { argb: COLORS.teal } } });
  hist.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(
    hist,
    "EMI Payment History & How-We-Paid Ledger",
    "Log every EMI & Extra Prepayment here. Select Loan Name, Payment Type & Payment Mode from dropdowns—Executive Dashboard updates automatically.",
    "M"
  );
  styleTableHeader(hist.getRow(4), 1, 13, COLORS.indigo);
  [
    "Payment ID",
    "Payment Date",
    "Loan Name",
    "Inst #",
    "Payment Type",
    "Payment Mode (How Paid)",
    "Paid From Account",
    "Total Paid",
    "Principal Paid",
    "Interest Paid",
    "UTR / Receipt #",
    "Status",
    "Notes",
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

    row.getCell(3).dataValidation = { type: "list", allowBlank: true, formulae: ["='Executive Dashboard'!$A$9:$A$14"] };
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

  // 3) Monthly EMI Due vs Paid Calendar
  const cal = wb.addWorksheet("Monthly EMI Tracker");
  cal.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(cal, "Monthly EMI Obligation vs. Paid Status Calendar", "Automatically compares expected EMIs against logged rows in Payment History.", "G");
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
    row.getCell(3).value = { formula: `'Executive Dashboard'!$F$9+'Executive Dashboard'!$F$10+'Executive Dashboard'!$F$11+'Executive Dashboard'!$F$12`, result: expected };
    row.getCell(4).value = {
      formula: `SUMIFS('Payment History'!$H$5:$H$400,'Payment History'!$E$5:$E$400,"Regular EMI",'Payment History'!$B$5:$B$400,">="&A${rIdx},'Payment History'!$B$5:$B$400,"<="&EOMONTH(A${rIdx},0))`,
      result: regSum,
    };
    row.getCell(5).value = {
      formula: `SUMIFS('Payment History'!$H$5:$H$400,'Payment History'!$E$5:$E$400,"<>Regular EMI",'Payment History'!$B$5:$B$400,">="&A${rIdx},'Payment History'!$B$5:$B$400,"<="&EOMONTH(A${rIdx},0))`,
      result: preSum,
    };
    row.getCell(6).value = { formula: `MAX(0,C${rIdx}-D${rIdx})`, result: Math.max(0, expected - regSum) };
    row.getCell(7).value = {
      formula: `IF(D${rIdx}>=C${rIdx}-5,"Fully Paid",IF(D${rIdx}>0,"Partial Paid","Upcoming / Unpaid"))`,
      result: regSum >= expected - 5 ? "Fully Paid" : regSum > 0 ? "Partial Paid" : "Upcoming / Unpaid",
    };

    styleDataCell(row.getCell(1), { numFmt: DATE_FMT, align: "center" });
    styleDataCell(row.getCell(2), { bold: true, align: "center" });
    styleDataCell(row.getCell(3), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(4), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(5), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(6), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(7), { align: "center", bold: true });
  }
  [14, 14, 18, 18, 18, 18, 20].forEach((w, i) => (cal.getColumn(i + 1).width = w));

  // 4) Loan 1 & 2 120-Month Amortization Schedules
  const buildSchedule = (sheetName: string, loanRow: number) => {
    const ws = wb.addWorksheet(sheetName);
    ws.views = [{ state: "frozen", ySplit: 4 }];
    styleTitleBanner(
      ws,
      `${sampleLoans[loanRow - 9]?.[0] ?? "Loan"} — Amortization & Lump-Sum Prepayment Schedule`,
      "Linked directly to Executive Dashboard inputs. Type one-time prepayments in the Extra Lump Sum column.",
      "H"
    );
    styleTableHeader(ws.getRow(4), 1, 8, COLORS.navyMid);
    ["Month #", "Opening Balance", "Monthly Payment", "Extra Lump Sum", "Interest Charged", "Principal Repaid", "Closing Balance", "Status"].forEach(
      (h, i) => (ws.getRow(4).getCell(i + 1).value = h)
    );

    const p = sampleLoans[loanRow - 9][2];
    const rMonthly = sampleLoans[loanRow - 9][3] / 12;
    const n = sampleLoans[loanRow - 9][4];
    const stdEmi = (p * rMonthly * Math.pow(1 + rMonthly, n)) / (Math.pow(1 + rMonthly, n) - 1);
    const payTotal = stdEmi + sampleLoans[loanRow - 9][5];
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
      row.getCell(2).value =
        m === 1
          ? { formula: `'Executive Dashboard'!C${loanRow}`, result: open }
          : { formula: `G${rIdx - 1}`, result: open };
      row.getCell(3).value = {
        formula: `IF(B${rIdx}<=0,0,MIN(B${rIdx}+E${rIdx},'Executive Dashboard'!$F$${loanRow}+'Executive Dashboard'!$G$${loanRow}))`,
        result: mPay,
      };
      row.getCell(4).value = 0;
      row.getCell(5).value = {
        formula: `IF(B${rIdx}<=0,0,B${rIdx}*('Executive Dashboard'!$D$${loanRow}/12))`,
        result: interest,
      };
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
  buildSchedule("Loan 1 Schedule", 9);
  buildSchedule("Loan 2 Schedule", 10);

  addInstructionsSheet(wb, "Pro Multi-Loan & Payment Planner", [
    ["1. Enter Your Loans", "On Executive Dashboard rows 9–14, fill light-blue cells with Loan Name, Lender, Principal, Rate %, Tenure (Months), and any planned Extra/Month."],
    ["2. Record Payments & How Paid", "Go to Payment History and add every EMI or Extra Prepayment. Pick Payment Type and Payment Mode (Auto-Debit NACH, UPI, Bank Transfer, Cash, Cheque, Card)."],
    ["3. Instant Balance & Charts", "As soon as you log a payment, Total Paid, Principal Repaid, Remaining Balance, % Repaid, Payment-Mode Donut, and Monthly Trend update automatically."],
    ["4. Google Sheets Usage", "Open Google Sheets -> File -> Import -> Upload. All formulas and charts transfer cleanly."],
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
  const upiTotal = sampleSales.filter((s) => s[4] === "UPI").reduce((a, s) => a + (s[5] - s[6]), 0);
  const cardBankTotal = sampleSales.filter((s) => s[4] === "Card" || s[4] === "Bank Transfer").reduce((a, s) => a + (s[5] - s[6]), 0);
  const expTotal = samplePurchases.reduce((a, p) => a + p[7], 0);

  // 1) Dashboard (gridlines off)
  const dash = wb.addWorksheet("Dashboard", { properties: { tabColor: { argb: COLORS.indigo } } });
  dash.views = [{ showGridLines: false }];
  styleTitleBanner(
    dash,
    "Small Business Daily Sales, Expenses & Stock Executive Dashboard",
    "Live KPIs, payment-mode share, 6-month revenue & profit trends, and low-stock alerts.",
    "L"
  );

  dash.getRow(4).height = 20;
  dash.getRow(5).height = 28;
  dash.getRow(7).height = 20;
  dash.getRow(8).height = 28;

  styleKpiCard(dash, "A", "B", 4, 5, "TOTAL SALES REVENUE", "SUM('Daily Sales'!I5:I500)", netSalesTotal, INR_FMT, COLORS.indigo);
  styleKpiCard(dash, "C", "D", 4, 5, "CASH SALES", 'SUMIFS(\'Daily Sales\'!I5:I500,\'Daily Sales\'!F5:F500,"Cash")', cashTotal, INR_FMT, COLORS.navyMid);
  styleKpiCard(dash, "E", "F", 4, 5, "UPI SALES", 'SUMIFS(\'Daily Sales\'!I5:I500,\'Daily Sales\'!F5:F500,"UPI")', upiTotal, INR_FMT, COLORS.teal);
  styleKpiCard(dash, "G", "H", 4, 5, "CARD & BANK SALES", 'SUMIFS(\'Daily Sales\'!I5:I500,\'Daily Sales\'!F5:F500,"Card")+SUMIFS(\'Daily Sales\'!I5:I500,\'Daily Sales\'!F5:F500,"Bank Transfer")', cardBankTotal, INR_FMT, COLORS.indigo);
  styleKpiCard(dash, "I", "J", 4, 5, "TOTAL OUTFLOWS (EXP/STOCK)", "SUM('Purchases & Expenses'!H5:H500)", expTotal, INR_FMT, "FFD97706");
  styleKpiCard(dash, "K", "L", 4, 5, "NET OPERATING CASH FLOW", "A5-I5", netSalesTotal - expTotal, INR_FMT, "FF16A34A");

  // Monthly Trend Table (A8:F14 for Jul–Dec 2026)
  dash.getCell("A7").value = "1. Monthly Revenue vs. Outflows & Net Cash Flow (Jul–Dec 2026)";
  dash.getCell("A7").font = { name: "Calibri", size: 11, bold: true, color: { argb: COLORS.navy } };
  styleTableHeader(dash.getRow(8), 1, 6, COLORS.navyMid);
  ["Month Start", "Month", "Total Sales", "Stock Purchases", "Shop Expenses", "Net Cash Flow"].forEach(
    (h, idx) => (dash.getRow(8).getCell(idx + 1).value = h)
  );
  for (let m = 0; m < 6; m++) {
    const rIdx = 9 + m;
    const row = dash.getRow(rIdx);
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

  // Payment Mode Breakdown Table (H8:J12)
  dash.getCell("H7").value = "2. Sales by Payment Mode";
  dash.getCell("H7").font = { name: "Calibri", size: 11, bold: true, color: { argb: COLORS.navy } };
  styleTableHeader(dash.getRow(8), 8, 10, COLORS.indigo);
  ["Payment Method", "Total Sales", "% Share"].forEach((h, i) => (dash.getRow(8).getCell(8 + i).value = h));
  ["UPI", "Cash", "Card", "Bank Transfer"].forEach((m, idx) => {
    const rIdx = 9 + idx;
    const row = dash.getRow(rIdx);
    const val = sampleSales.filter((s) => s[4] === m).reduce((a, s) => a + (s[5] - s[6]), 0);
    row.getCell(8).value = m;
    row.getCell(9).value = { formula: `SUMIFS('Daily Sales'!$I$5:$I$500,'Daily Sales'!$F$5:$F$500,H${rIdx})`, result: val };
    row.getCell(10).value = { formula: `IFERROR(I${rIdx}/SUM($I$9:$I$12),0)`, result: val / netSalesTotal };
    styleDataCell(row.getCell(8), { bold: true });
    styleDataCell(row.getCell(9), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(10), { numFmt: PCT_FMT, align: "right" });
  });

  // Expense Category Breakdown (H15:J20)
  dash.getCell("H14").value = "3. Outflow Category Breakdown";
  dash.getCell("H14").font = { name: "Calibri", size: 11, bold: true, color: { argb: COLORS.navy } };
  styleTableHeader(dash.getRow(15), 8, 10, COLORS.teal);
  ["Category", "Amount", "% Share"].forEach((h, i) => (dash.getRow(15).getCell(8 + i).value = h));
  ["Rent & Maintenance", "Stock Purchase", "Staff & Wages", "Utilities & Internet", "Packaging & Delivery"].forEach((cat, idx) => {
    const rIdx = 16 + idx;
    const row = dash.getRow(rIdx);
    const val = samplePurchases.filter((p) => p[5] === cat).reduce((a, p) => a + p[7], 0);
    row.getCell(8).value = cat;
    row.getCell(9).value = { formula: `SUMIFS('Purchases & Expenses'!$H$5:$H$500,'Purchases & Expenses'!$F$5:$F$500,H${rIdx})`, result: val };
    row.getCell(10).value = { formula: `IFERROR(I${rIdx}/SUM($I$16:$I$20),0)`, result: val / expTotal };
    styleDataCell(row.getCell(8), { bold: true });
    styleDataCell(row.getCell(9), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(10), { numFmt: PCT_FMT, align: "right" });
  });

  [14, 14, 15, 16, 15, 15, 4, 22, 15, 12, 14, 14].forEach((w, i) => (dash.getColumn(i + 1).width = w));

  // 2) Inventory & Stock Tab
  const inv = wb.addWorksheet("Inventory & Stock");
  inv.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(inv, "Inventory & SKU Stock Control", "Current Stock = Opening + Received - Sold. Links directly to Daily Sales & Restock purchases.", "M");
  styleTableHeader(inv.getRow(4), 1, 13, COLORS.navyMid);
  ["SKU", "Product Name", "Category", "Unit Cost", "Selling Price", "Opening Stock", "Received (+)", "Sold (-)", "Current Stock", "Reorder Alert", "Stock Status", "Cost Value", "Selling Value"].forEach(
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
  [12, 26, 15, 13, 14, 14, 13, 12, 14, 13, 14, 14, 14].forEach((w, i) => (inv.getColumn(i + 1).width = w));

  // 3) Daily Sales
  const sales = wb.addWorksheet("Daily Sales");
  sales.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(sales, "Daily Sales Entry & Counter Reconciliation", "Select SKU & Payment Method from dropdowns. Totals feed Dashboard & deduct Inventory live.", "J");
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

  // 4) Purchases & Expenses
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
    ["1. Add SKUs", "Edit Inventory & Stock with your products, unit cost, selling price, opening stock, and reorder alerts."],
    ["2. Log Sales & How Paid", "Enter daily sales on Daily Sales choosing Payment Method (Cash, UPI, Card, Bank Transfer). Stock deducts live."],
    ["3. Log Restocks & Expenses", "Add Stock Restock entries (with SKU) or Shop Expenses on Purchases & Expenses."],
    ["4. Executive Dashboard", "View all KPI totals, monthly trend lines, payment-mode donut, and category breakdown charts on the Dashboard tab."],
  ]);

  await wb.xlsx.writeFile(path.join(OUTPUT_DIR, "pro-daily-sales-stock-tracker.xlsx"));
}

// ============================================================================
// 3. PRO CUSTOMER CREDIT & AGING LEDGER (WITH COLLECTION HISTORY & HOW PAID)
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

  // [Invoice#, CustID, CreditDate, DueDate, CreditAmt, Notes]
  const sampleInvoices: Array<[string, string, Date, Date, number, string]> = [
    ["CR-201", "CUST-01", new Date("2026-09-10"), new Date("2026-09-25"), 18500, "Sep grocery stock lot"],
    ["CR-202", "CUST-02", new Date("2026-10-20"), new Date("2026-11-05"), 32000, "Pipe fittings & cement"],
    ["CR-203", "CUST-03", new Date("2026-11-15"), new Date("2026-11-25"), 9500, "Flour & sugar sacks"],
    ["CR-204", "CUST-04", new Date("2026-12-10"), new Date("2026-12-28"), 22000, "Bulk oil tins"],
  ];

  // [Receipt#, Date, Invoice#, CustID, PaymentMode, AmountReceived, Ref, Notes]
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

  const dash = wb.addWorksheet("AR Dashboard", { properties: { tabColor: { argb: COLORS.indigo } } });
  dash.views = [{ showGridLines: false }];
  styleTitleBanner(
    dash,
    "Customer Credit, Collections & Overdue Aging Executive Dashboard",
    "Monitors credit issued, payment modes collected, aging buckets (1-30 / 31-60 / 60+ days), and credit limits.",
    "H"
  );

  dash.getRow(4).height = 20;
  dash.getRow(5).height = 28;
  dash.getRow(7).height = 20;
  dash.getRow(8).height = 28;

  styleKpiCard(dash, "A", "B", 4, 5, "TOTAL CREDIT ISSUED", "SUM('Credit Ledger'!F5:F500)", totalIssued, INR_FMT, COLORS.navyMid);
  styleKpiCard(dash, "C", "D", 4, 5, "TOTAL COLLECTED", "SUM('Collection History'!F5:F500)", totalCollected, INR_FMT, COLORS.teal);
  styleKpiCard(dash, "E", "F", 4, 5, "OUTSTANDING DUES", "SUM('Credit Ledger'!H5:H500)", totalOut, INR_FMT, COLORS.indigo);
  styleKpiCard(dash, "G", "H", 4, 5, "COLLECTION RATE %", "IFERROR(C5/A5,0)", totalCollected / totalIssued, PCT_FMT, "FF16A34A");

  // Receivables Collection Share (A8:B10) + Aging Buckets (A13:D17) + How Customers Paid (F8:H12)
  dash.getCell("A7").value = "1. Collections vs. Outstanding Share";
  dash.getCell("A7").font = { name: "Calibri", size: 11, bold: true, color: { argb: COLORS.navy } };
  styleTableHeader(dash.getRow(8), 1, 2, COLORS.navyMid);
  dash.getRow(8).getCell(1).value = "Status";
  dash.getRow(8).getCell(2).value = "Amount";
  dash.getRow(9).getCell(1).value = "Collected";
  dash.getRow(9).getCell(2).value = { formula: "C5", result: totalCollected };
  dash.getRow(10).getCell(1).value = "Outstanding Due";
  dash.getRow(10).getCell(2).value = { formula: "E5", result: totalOut };
  styleDataCell(dash.getRow(9).getCell(1), { bold: true });
  styleDataCell(dash.getRow(9).getCell(2), { numFmt: INR_FMT, align: "right" });
  styleDataCell(dash.getRow(10).getCell(1), { bold: true });
  styleDataCell(dash.getRow(10).getCell(2), { numFmt: INR_FMT, align: "right" });

  dash.getCell("A12").value = "2. Overdue Aging Bucket Breakdown";
  dash.getCell("A12").font = { name: "Calibri", size: 11, bold: true, color: { argb: COLORS.navy } };
  styleTableHeader(dash.getRow(13), 1, 4, COLORS.indigo);
  ["Aging Bucket", "Open Bills", "Balance Due", "% Share"].forEach((h, i) => (dash.getRow(13).getCell(i + 1).value = h));
  ["Not Due", "1-30 Days", "31-60 Days", "60+ Days"].forEach((b, idx) => {
    const rIdx = 14 + idx;
    const row = dash.getRow(rIdx);
    const est = b === "60+ Days" ? 8500 : b === "31-60 Days" ? 15000 : b === "Not Due" ? 17000 : 0;
    row.getCell(1).value = b;
    row.getCell(2).value = { formula: `COUNTIF('Credit Ledger'!$J$5:$J$500,A${rIdx})`, result: est > 0 ? 1 : 0 };
    row.getCell(3).value = { formula: `SUMIFS('Credit Ledger'!$H$5:$H$500,'Credit Ledger'!$J$5:$J$500,A${rIdx})`, result: est };
    row.getCell(4).value = { formula: `IFERROR(C${rIdx}/$E$5,0)`, result: est / totalOut };
    styleDataCell(row.getCell(1), { bold: true });
    styleDataCell(row.getCell(2), { numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(3), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(4), { numFmt: PCT_FMT, align: "right" });
  });

  dash.getCell("F7").value = "3. How Customers Paid (Collection Mode)";
  dash.getCell("F7").font = { name: "Calibri", size: 11, bold: true, color: { argb: COLORS.navy } };
  styleTableHeader(dash.getRow(8), 6, 8, COLORS.teal);
  ["Payment Mode", "Total Collected", "% Share"].forEach((h, i) => (dash.getRow(8).getCell(6 + i).value = h));
  ["UPI", "Bank Transfer", "Cash", "Cheque"].forEach((mode, idx) => {
    const rIdx = 9 + idx;
    const row = dash.getRow(rIdx);
    const val = sampleCollections.filter((c) => c[4] === mode).reduce((a, b) => a + b[5], 0);
    row.getCell(6).value = mode;
    row.getCell(7).value = { formula: `SUMIFS('Collection History'!$F$5:$F$500,'Collection History'!$E$5:$E$500,F${rIdx})`, result: val };
    row.getCell(8).value = { formula: `IFERROR(G${rIdx}/SUM($G$9:$G$12),0)`, result: val / totalCollected };
    styleDataCell(row.getCell(6), { bold: true });
    styleDataCell(row.getCell(7), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(8), { numFmt: PCT_FMT, align: "right" });
  });

  [18, 13, 15, 13, 4, 18, 16, 13].forEach((w, i) => (dash.getColumn(i + 1).width = w));

  // Customer Directory
  const cust = wb.addWorksheet("Customer Directory");
  cust.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(cust, "Customer Directory & Credit Limits", "Balances & Overdue warnings calculate from Credit Ledger & Collection History.", "K");
  styleTableHeader(cust.getRow(4), 1, 11, COLORS.navyMid);
  ["Customer ID", "Customer Name", "Phone", "City", "Credit Limit", "Total Credit", "Total Paid", "Outstanding", "Overdue Bal", "Status", "Limit Check"].forEach(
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
  [13, 24, 15, 17, 14, 14, 14, 14, 14, 14, 14].forEach((w, i) => (cust.getColumn(i + 1).width = w));

  // Credit Ledger (auto-pulls Amount Paid from Collection History!)
  const ledger = wb.addWorksheet("Credit Ledger");
  ledger.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(ledger, "Invoice Credit Ledger", "Log credit bills here. 'Amount Paid' updates automatically when receipts are logged in Collection History.", "K");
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
    row.getCell(9).value = { formula: `IF(OR(E${rIdx}="",H${rIdx}<=0),0,MAX(0,TODAY()-E${rIdx}))`, result: 0 };
    row.getCell(10).value = s ? { formula: `IF(F${rIdx}="","",IF(H${rIdx}<=0,"Settled",IF(I${rIdx}=0,"Not Due",IF(I${rIdx}<=30,"1-30 Days",IF(I${rIdx}<=60,"31-60 Days","60+ Days")))))`, result: bal <= 0 ? "Settled" : "Not Due" } : { formula: `IF(F${rIdx}="","",IF(H${rIdx}<=0,"Settled",IF(I${rIdx}=0,"Not Due",IF(I${rIdx}<=30,"1-30 Days",IF(I${rIdx}<=60,"31-60 Days","60+ Days")))))` };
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

  // Collection History Tab
  const coll = wb.addWorksheet("Collection History");
  coll.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(coll, "Customer Payments & Collection Mode Log", "Log partial or full receipts here (select Invoice #, Customer ID, and Payment Mode).", "H");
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
    ["1. Add Customers", "Enter customer names, phones, and credit limits on Customer Directory."],
    ["2. Issue Credit Bills", "Log invoice amount and due date on Credit Ledger."],
    ["3. Log Collections & How Paid", "Record every partial or full collection on Collection History with Payment Mode (UPI, Cash, Bank Transfer, Cheque)—Customer balances and Aging Dashboard update automatically."],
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

  const dash = wb.addWorksheet("Dashboard", { properties: { tabColor: { argb: COLORS.indigo } } });
  dash.views = [{ showGridLines: false }];
  styleTitleBanner(dash, "Business Expense, Budget Control & Input GST Executive Dashboard", "Tracks spend by category, payment account, budget variance, and claimable GST input tax.", "K");

  dash.getRow(4).height = 20;
  dash.getRow(5).height = 28;
  styleKpiCard(dash, "A", "B", 4, 5, "TOTAL SPEND (INCL. TAX)", "SUM('Expense Log'!I5:I500)", totalSpend, INR_FMT, COLORS.navyMid);
  styleKpiCard(dash, "C", "D", 4, 5, "BASE TAXABLE SPEND", "SUM('Expense Log'!F5:F500)", totalBase, INR_FMT, COLORS.indigo);
  styleKpiCard(dash, "E", "F", 4, 5, "INPUT GST CLAIMABLE", "SUM('Expense Log'!H5:H500)", totalGst, INR_FMT, COLORS.teal);
  styleKpiCard(dash, "G", "H", 4, 5, "MONTHLY BUDGET CAP", "SUM(B9:B17)", budgetTotal, INR_FMT, "FFD97706");
  styleKpiCard(dash, "I", "K", 4, 5, "TOTAL ENTRIES LOGGED", "COUNTA('Expense Log'!B5:B500)", sampleExp.length, INT_FMT, "FF16A34A");

  dash.getCell("A7").value = "1. Category Budget vs. Actual Spend";
  dash.getCell("A7").font = { name: "Calibri", size: 11, bold: true, color: { argb: COLORS.navy } };
  styleTableHeader(dash.getRow(8), 1, 6, COLORS.navyMid);
  ["Expense Category", "Monthly Budget", "Actual Spend", "Variance", "% Used", "Status"].forEach(
    (h, i) => (dash.getRow(8).getCell(i + 1).value = h)
  );
  cats.forEach(([name, budget], idx) => {
    const rIdx = 9 + idx;
    const row = dash.getRow(rIdx);
    row.height = 21;
    const act = sampleExp.filter((e) => e[3] === name).reduce((a, b) => a + b[5] * (1 + b[6]), 0);
    row.getCell(1).value = name;
    row.getCell(2).value = budget;
    row.getCell(3).value = { formula: `SUMIFS('Expense Log'!$I$5:$I$500,'Expense Log'!$D$5:$D$500,A${rIdx})`, result: act };
    row.getCell(4).value = { formula: `B${rIdx}-C${rIdx}`, result: budget - act };
    row.getCell(5).value = { formula: `IFERROR(C${rIdx}/B${rIdx},0)`, result: budget > 0 ? act / budget : 0 };
    row.getCell(6).value = { formula: `IF(C${rIdx}>B${rIdx},"Over Budget",IF(C${rIdx}>0.85*B${rIdx},"Near Limit","On Track"))`, result: act > budget ? "Over Budget" : act > 0.85 * budget ? "Near Limit" : "On Track" };
    styleDataCell(row.getCell(1), { isInput: true, bold: true });
    styleDataCell(row.getCell(2), { isInput: true, numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(3), { numFmt: INR_FMT, align: "right", bold: true });
    styleDataCell(row.getCell(4), { numFmt: INR_FMT, align: "right" });
    styleDataCell(row.getCell(5), { numFmt: PCT_FMT, align: "right" });
    styleDataCell(row.getCell(6), { align: "center", bold: true });
  });

  dash.getCell("H7").value = "2. Spend by Payment Account";
  dash.getCell("H7").font = { name: "Calibri", size: 11, bold: true, color: { argb: COLORS.navy } };
  styleTableHeader(dash.getRow(8), 8, 10, COLORS.indigo);
  ["Payment Account", "Entries", "Total Outflow"].forEach((h, i) => (dash.getRow(8).getCell(8 + i).value = h));
  ["Business Bank", "UPI Wallet", "Cash Till", "Business Card"].forEach((acc, idx) => {
    const rIdx = 9 + idx;
    const row = dash.getRow(rIdx);
    const items = sampleExp.filter((e) => e[4] === acc);
    const sum = items.reduce((a, b) => a + b[5] * (1 + b[6]), 0);
    row.getCell(8).value = acc;
    row.getCell(9).value = { formula: `COUNTIF('Expense Log'!$E$5:$E$500,H${rIdx})`, result: items.length };
    row.getCell(10).value = { formula: `SUMIFS('Expense Log'!$I$5:$I$500,'Expense Log'!$E$5:$E$500,H${rIdx})`, result: sum };
    styleDataCell(row.getCell(8), { bold: true });
    styleDataCell(row.getCell(9), { numFmt: INT_FMT, align: "center" });
    styleDataCell(row.getCell(10), { numFmt: INR_FMT, align: "right", bold: true });
  });

  [24, 16, 15, 14, 11, 14, 4, 18, 11, 15, 12].forEach((w, i) => (dash.getColumn(i + 1).width = w));

  // Expense Log
  const log = wb.addWorksheet("Expense Log");
  log.views = [{ state: "frozen", ySplit: 4 }];
  styleTitleBanner(log, "Daily Business Expense & Input GST Log", "Pick Category & Account from dropdowns, enter Base Amount and GST Rate %.", "K");
  styleTableHeader(log.getRow(4), 1, 11, COLORS.indigo);
  ["Date", "Vendor", "Description", "Category", "Account (How Paid)", "Base Amount", "GST Rate %", "GST Amount", "Total Outflow", "GST Claimable", "Invoice #"].forEach(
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
    row.getCell(4).dataValidation = { type: "list", allowBlank: true, formulae: ["=Dashboard!$A$9:$A$17"] };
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
  }
  [14, 22, 26, 22, 19, 14, 12, 13, 15, 13, 14].forEach((w, i) => (log.getColumn(i + 1).width = w));

  addInstructionsSheet(wb, "Pro Business Expense & GST Tracker", [
    ["1. Customize Budgets", "Edit category names & monthly budgets in Dashboard A9:B17."],
    ["2. Log Expenses & How Paid", "Add bills in Expense Log, choosing Payment Account (Business Bank, UPI Wallet, Cash Till, Card) and GST %."],
    ["3. Share with Accountant", "Dashboard separates base taxable expenses and input GST claimable totals automatically."],
  ]);

  await wb.xlsx.writeFile(path.join(OUTPUT_DIR, "pro-business-expense-gst-tracker.xlsx"));
}

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  await buildProMultiLoanWorkbook();
  await buildProSalesInventoryWorkbook();
  await buildProCustomerCreditWorkbook();
  await buildProExpenseGstWorkbook();
  console.log("Built base Pro workbooks in", OUTPUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
