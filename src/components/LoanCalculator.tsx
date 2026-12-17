import React, { useState, useMemo } from "react";
import {
  RotateCcw,
  TrendingDown,
  AlertCircle,
  MessageCircle,
  Plus,
  Trash2,
  Download,
} from "lucide-react";
import { calculateLoanPrepaymentComparison } from "../utils/calculations";
import {
  formatINR,
  formatDurationFromMonths,
  parseNumericInput,
} from "../utils/formatting";
import {
  DonutBreakdownCard,
  HorizontalBreakdownCard,
} from "./charts/DashboardCharts";
import { downloadCsvFile } from "../utils/csvExport";

interface LoanCalculatorProps {
  onOpenWhatsApp: (message: string) => void;
}

type EmiPaymentType = "Regular EMI" | "Extra Prepayment";
type EmiPaymentMode =
  | "Auto-Debit (NACH)"
  | "UPI"
  | "Bank Transfer"
  | "Cash"
  | "Cheque";

interface EmiPaymentRecord {
  id: string;
  date: string;
  type: EmiPaymentType;
  mode: EmiPaymentMode;
  amount: number;
  note: string;
}

const DEFAULT_LOAN = {
  principal: "1000000",
  annualRate: "10",
  tenureYears: "20",
  extraMonthly: "3000",
};

const INITIAL_PAYMENTS: EmiPaymentRecord[] = [
  {
    id: "emi-1",
    date: "2026-09-05",
    type: "Regular EMI",
    mode: "Auto-Debit (NACH)",
    amount: 9650,
    note: "Sep monthly EMI",
  },
  {
    id: "emi-2",
    date: "2026-10-05",
    type: "Regular EMI",
    mode: "Auto-Debit (NACH)",
    amount: 9650,
    note: "Oct monthly EMI",
  },
  {
    id: "emi-3",
    date: "2026-10-18",
    type: "Extra Prepayment",
    mode: "UPI",
    amount: 25000,
    note: "Principal reduction via UPI",
  },
  {
    id: "emi-4",
    date: "2026-11-05",
    type: "Regular EMI",
    mode: "Bank Transfer",
    amount: 9650,
    note: "NEFT installment",
  },
  {
    id: "emi-5",
    date: "2026-12-05",
    type: "Regular EMI",
    mode: "Cash",
    amount: 9650,
    note: "Branch counter payment",
  },
];

const MODE_COLORS: Record<EmiPaymentMode, string> = {
  "Auto-Debit (NACH)": "#635BFF",
  UPI: "#14B8A6",
  "Bank Transfer": "#0F172A",
  Cash: "#F59E0B",
  Cheque: "#EC4899",
};

export const LoanCalculator: React.FC<LoanCalculatorProps> = ({
  onOpenWhatsApp,
}) => {
  const [principalStr, setPrincipalStr] = useState(DEFAULT_LOAN.principal);
  const [rateStr, setRateStr] = useState(DEFAULT_LOAN.annualRate);
  const [tenureStr, setTenureStr] = useState(DEFAULT_LOAN.tenureYears);
  const [extraStr, setExtraStr] = useState(DEFAULT_LOAN.extraMonthly);

  const [payments, setPayments] =
    useState<EmiPaymentRecord[]>(INITIAL_PAYMENTS);
  const [payDate, setPayDate] = useState("2026-12-15");
  const [payType, setPayType] = useState<EmiPaymentType>("Regular EMI");
  const [payMode, setPayMode] = useState<EmiPaymentMode>("UPI");
  const [payAmount, setPayAmount] = useState("9650");
  const [payNote, setPayNote] = useState("");
  const [payError, setPayError] = useState<string | null>(null);

  const handleReset = () => {
    setPrincipalStr(DEFAULT_LOAN.principal);
    setRateStr(DEFAULT_LOAN.annualRate);
    setTenureStr(DEFAULT_LOAN.tenureYears);
    setExtraStr(DEFAULT_LOAN.extraMonthly);
    setPayments(INITIAL_PAYMENTS);
    setPayAmount("9650");
    setPayNote("");
    setPayError(null);
  };

  const result = useMemo(() => {
    const principal = parseNumericInput(principalStr);
    const annualRatePercent = parseNumericInput(rateStr);
    const tenureYears = parseNumericInput(tenureStr);
    const extraMonthlyPayment =
      extraStr.trim() === "" ? 0 : parseNumericInput(extraStr);

    if (
      principal === null ||
      annualRatePercent === null ||
      tenureYears === null ||
      extraMonthlyPayment === null
    ) {
      return {
        isValid: false,
        validationError:
          "Please fill in valid numeric values to view estimates.",
        regularMonthlyEmi: 0,
        newMonthlyPayment: 0,
        originalMonths: 0,
        newMonths: 0,
        monthsReduced: 0,
        originalTotalInterest: 0,
        newTotalInterest: 0,
        interestSaved: 0,
        originalTotalPayable: 0,
        newTotalPayable: 0,
      };
    }

    return calculateLoanPrepaymentComparison({
      principal,
      annualRatePercent,
      tenureYears,
      extraMonthlyPayment,
    });
  }, [principalStr, rateStr, tenureStr, extraStr]);

  const paymentSummary = useMemo(() => {
    const principalNum = parseNumericInput(principalStr) ?? 0;
    const rateMonthly = (parseNumericInput(rateStr) ?? 0) / 100 / 12;

    let remainingPrincipal = principalNum;
    let totalPaid = 0;
    let totalPrincipalPaid = 0;
    let totalInterestPaid = 0;

    const ordered = [...payments].sort((a, b) => a.date.localeCompare(b.date));
    for (const p of ordered) {
      totalPaid += p.amount;
      if (p.type === "Extra Prepayment") {
        const applied = Math.min(remainingPrincipal, p.amount);
        totalPrincipalPaid += applied;
        remainingPrincipal = Math.max(0, remainingPrincipal - applied);
      } else {
        const interestPortion = remainingPrincipal * rateMonthly;
        const principalPortion = Math.min(
          remainingPrincipal,
          Math.max(0, p.amount - interestPortion)
        );
        totalInterestPaid += Math.min(p.amount, interestPortion);
        totalPrincipalPaid += principalPortion;
        remainingPrincipal = Math.max(0, remainingPrincipal - principalPortion);
      }
    }

    const modeTotals = (Object.keys(MODE_COLORS) as EmiPaymentMode[])
      .map((mode) => {
        const sum = payments
          .filter((p) => p.mode === mode)
          .reduce((acc, p) => acc + p.amount, 0);
        return {
          label: mode,
          value: sum,
          color: MODE_COLORS[mode],
          formattedValue: formatINR(sum),
        };
      })
      .filter((m) => m.value > 0);

    const repaidPct =
      principalNum > 0
        ? Math.min(100, Math.round((totalPrincipalPaid / principalNum) * 100))
        : 0;

    return {
      totalPaid,
      totalPrincipalPaid: Math.round(totalPrincipalPaid),
      totalInterestPaid: Math.round(totalInterestPaid),
      remainingPrincipal: Math.round(remainingPrincipal),
      repaidPct,
      modeTotals,
    };
  }, [payments, principalStr, rateStr]);

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(payAmount);
    if (!payDate) {
      setPayError("Select a payment date.");
      return;
    }
    if (!Number.isFinite(amt) || amt <= 0) {
      setPayError("Enter a valid payment amount greater than ₹0.");
      return;
    }
    setPayError(null);
    setPayments((prev) => [
      {
        id: `emi-${Date.now()}`,
        date: payDate,
        type: payType,
        mode: payMode,
        amount: Math.round(amt),
        note: payNote.trim() || `${payType} via ${payMode}`,
      },
      ...prev,
    ]);
    setPayNote("");
  };

  const durationRatioPercent =
    result.isValid && result.originalMonths > 0
      ? Math.min(
          100,
          Math.round((result.newMonths / result.originalMonths) * 100)
        )
      : 100;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Inputs Panel */}
        <div className="lg:col-span-5 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#0F172A]">
                Loan &amp; Prepayment Inputs
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Edit values or log payments below to see live balances.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] hover:border-slate-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="loan-amount"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Loan Amount (₹)
              </label>
              <input
                id="loan-amount"
                type="number"
                min={1000}
                step={10000}
                value={principalStr}
                onChange={(e) => setPrincipalStr(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-[#0F172A] focus:border-[#635BFF] focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="loan-rate"
                  className="block text-sm font-medium text-[#0F172A] mb-1.5"
                >
                  Annual Interest Rate (%)
                </label>
                <input
                  id="loan-rate"
                  type="number"
                  min={0}
                  max={50}
                  step={0.1}
                  value={rateStr}
                  onChange={(e) => setRateStr(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-[#0F172A] focus:border-[#635BFF] focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="loan-tenure"
                  className="block text-sm font-medium text-[#0F172A] mb-1.5"
                >
                  Loan Tenure (Years)
                </label>
                <input
                  id="loan-tenure"
                  type="number"
                  min={1}
                  max={50}
                  step={1}
                  value={tenureStr}
                  onChange={(e) => setTenureStr(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-[#0F172A] focus:border-[#635BFF] focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="loan-extra"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Extra Monthly Payment (₹)
              </label>
              <input
                id="loan-extra"
                type="number"
                min={0}
                step={500}
                value={extraStr}
                onChange={(e) => setExtraStr(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-[#0F172A] focus:border-[#635BFF] focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20"
              />
              <p className="mt-1.5 text-xs text-[#64748B]">
                Applied directly toward principal each month.
              </p>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[#64748B] border-t border-[#E2E8F0] pt-4">
            Note: Calculations are estimates using a reducing-balance schedule.
            Actual lender calculations and rounding policies may differ.
          </p>
        </div>

        {/* Outputs Panel */}
        <div className="lg:col-span-7 space-y-4">
          {!result.isValid ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
            >
              <AlertCircle
                className="h-5 w-5 shrink-0 text-amber-600 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">Check your input values</p>
                <p className="mt-0.5 text-xs text-amber-800">
                  {result.validationError}
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Highlighted Potential Interest Savings Card */}
              <div className="rounded-xl border border-[#16A34A]/25 bg-[#16A34A]/[0.06] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#15803D]">
                    <TrendingDown className="h-4 w-4" aria-hidden="true" />
                    <span>Potential Interest Savings</span>
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold text-[#15803D]">
                    {result.monthsReduced > 0
                      ? `${result.monthsReduced} months faster payoff`
                      : "No extra payment applied"}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
                  <p className="font-mono-tabular text-3xl sm:text-4xl font-bold text-[#15803D]">
                    {formatINR(result.interestSaved)}
                  </p>
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-[#475569]">
                      Estimated Loan Closure Time
                    </p>
                    <p className="font-mono-tabular text-sm font-semibold text-[#0F172A]">
                      {formatDurationFromMonths(result.newMonths)} (
                      {result.newMonths} mos)
                    </p>
                  </div>
                </div>
              </div>

              {/* Key Metrics Grid */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <p className="text-[11px] text-[#64748B]">Regular EMI</p>
                  <p className="mt-1 font-mono-tabular text-base font-bold text-[#0F172A]">
                    {formatINR(result.regularMonthlyEmi)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <p className="text-[11px] text-[#64748B]">Paid So Far</p>
                  <p className="mt-1 font-mono-tabular text-base font-bold text-[#635BFF]">
                    {formatINR(paymentSummary.totalPaid)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <p className="text-[11px] text-[#64748B]">Remaining Bal</p>
                  <p className="mt-1 font-mono-tabular text-base font-bold text-[#0F172A]">
                    {formatINR(paymentSummary.remainingPrincipal)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <p className="text-[11px] text-[#64748B]">Repayment %</p>
                  <p className="mt-1 font-mono-tabular text-base font-bold text-[#16A34A]">
                    {paymentSummary.repaidPct}% Paid
                  </p>
                </div>
              </div>

              {/* Visual Loan Duration Comparison */}
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#0F172A]">
                    Loan Duration Comparison
                  </span>
                  <span className="font-mono-tabular text-[#64748B]">
                    Reduced by {result.monthsReduced} months
                  </span>
                </div>

                <div className="space-y-2.5">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#475569]">Original Tenure</span>
                      <span className="font-mono-tabular font-medium text-[#0F172A]">
                        {result.originalMonths} months (
                        {formatDurationFromMonths(result.originalMonths)})
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                      <div className="h-full w-full rounded-full bg-[#64748B]/70" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#0F172A] font-medium">
                        With Extra Prepayment
                      </span>
                      <span className="font-mono-tabular font-semibold text-[#16A34A]">
                        {result.newMonths} months (
                        {formatDurationFromMonths(result.newMonths)})
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                      <div
                        style={{ width: `${durationRatioPercent}%` }}
                        className="h-full rounded-full bg-[#16A34A] transition-all duration-200"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Executive Graphics + Payment Mode ("How We Paid") Tracker */}
      <div className="border-t border-[#E2E8F0] pt-6 space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h4 className="font-display text-base font-bold text-[#0F172A]">
              EMI Payment Log &amp; How-We-Paid Report
            </h4>
            <p className="text-xs text-[#64748B]">
              Record actual EMI payments or lump-sum prepayments and choose how
              you paid (Auto-Debit NACH, UPI, Bank Transfer, Cash, or Cheque).
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              downloadCsvFile(
                "neatgrid-emi-payments.csv",
                ["Date", "Type", "Payment Mode (How Paid)", "Amount (INR)", "Notes"],
                payments.map((p) => [p.date, p.type, p.mode, p.amount, p.note])
              )
            }
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 self-start whitespace-nowrap rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#635BFF] transition-colors"
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Export Payments CSV</span>
          </button>
        </div>

        {/* Two Executive SVG Graphics side by side */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <DonutBreakdownCard
            title="Repayment Progress (Principal vs Remaining)"
            subtitle="Updates live as you log Regular EMI & Extra Prepayments below"
            centerTop={`${paymentSummary.repaidPct}%`}
            centerBottom="Principal Paid"
            segments={[
              {
                label: "Principal Repaid",
                value: paymentSummary.totalPrincipalPaid,
                color: "#14B8A6",
                formattedValue: formatINR(paymentSummary.totalPrincipalPaid),
              },
              {
                label: "Remaining Balance",
                value: paymentSummary.remainingPrincipal,
                color: "#0F172A",
                formattedValue: formatINR(paymentSummary.remainingPrincipal),
              },
              {
                label: "Interest Paid So Far",
                value: paymentSummary.totalInterestPaid,
                color: "#F59E0B",
                formattedValue: formatINR(paymentSummary.totalInterestPaid),
              },
            ]}
          />

          <HorizontalBreakdownCard
            title="How We Paid — Payment Mode Breakdown"
            subtitle={`Across ${payments.length} logged installments & prepayments`}
            items={
              paymentSummary.modeTotals.length > 0
                ? paymentSummary.modeTotals
                : [
                    {
                      label: "No payments logged",
                      value: 0,
                      color: "#CBD5E1",
                      formattedValue: "₹0",
                    },
                  ]
            }
          />
        </div>

        {/* Record EMI Payment Form + Live Table */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddPayment}
            noValidate
            className="lg:col-span-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3"
          >
            <h5 className="text-sm font-bold text-[#0F172A]">
              Record EMI / Prepayment
            </h5>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="emi-pay-date"
                  className="block text-xs font-medium text-[#0F172A] mb-1"
                >
                  Payment Date
                </label>
                <input
                  id="emi-pay-date"
                  type="date"
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-xs text-[#0F172A]"
                />
              </div>

              <div>
                <label
                  htmlFor="emi-pay-type"
                  className="block text-xs font-medium text-[#0F172A] mb-1"
                >
                  Payment Type
                </label>
                <select
                  id="emi-pay-type"
                  value={payType}
                  onChange={(e) =>
                    setPayType(e.target.value as EmiPaymentType)
                  }
                  className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-xs text-[#0F172A]"
                >
                  <option value="Regular EMI">Regular EMI</option>
                  <option value="Extra Prepayment">Extra Prepayment</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="emi-pay-mode"
                  className="block text-xs font-medium text-[#0F172A] mb-1"
                >
                  How Paid (Mode)
                </label>
                <select
                  id="emi-pay-mode"
                  value={payMode}
                  onChange={(e) =>
                    setPayMode(e.target.value as EmiPaymentMode)
                  }
                  className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-xs text-[#0F172A]"
                >
                  <option value="Auto-Debit (NACH)">Auto-Debit (NACH)</option>
                  <option value="UPI">UPI</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                  <option value="Cheque">Cheque</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="emi-pay-amt"
                  className="block text-xs font-medium text-[#0F172A] mb-1"
                >
                  Amount (₹)
                </label>
                <input
                  id="emi-pay-amt"
                  type="number"
                  min={1}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-xs font-mono-tabular text-[#0F172A]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="emi-pay-note"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Reference / Note
              </label>
              <input
                id="emi-pay-note"
                type="text"
                value={payNote}
                onChange={(e) => setPayNote(e.target.value)}
                placeholder="e.g. UTR # or monthly installment note"
                className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]"
              />
            </div>

            {payError && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {payError}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#635BFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5249F5] transition-colors"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Log Payment</span>
            </button>
          </form>

          <div className="lg:col-span-7 rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h5 className="text-sm font-bold text-[#0F172A]">
                Logged Payment History ({payments.length})
              </h5>
              <button
                type="button"
                onClick={() =>
                  onOpenWhatsApp(
                    "Hi! I'm interested in your Pro Multi-Loan & EMI Payment Tracker with How-Paid Reports."
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#635BFF] hover:underline"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Customize This Loan Tracker</span>
              </button>
            </div>

            <div className="overflow-x-auto max-h-64 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                    <th className="py-2 pr-2 font-semibold">Date</th>
                    <th className="py-2 px-2 font-semibold">Type</th>
                    <th className="py-2 px-2 font-semibold">How Paid</th>
                    <th className="py-2 px-2 font-semibold">Note</th>
                    <th className="py-2 px-2 font-semibold text-right">Amount</th>
                    <th className="py-2 pl-2 text-right font-semibold">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-2 pr-2 font-mono-tabular whitespace-nowrap text-[#0F172A]">
                        {p.date}
                      </td>
                      <td className="py-2 px-2 whitespace-nowrap font-medium text-[#0F172A]">
                        {p.type}
                      </td>
                      <td className="py-2 px-2 whitespace-nowrap text-[#475569]">
                        {p.mode}
                      </td>
                      <td className="py-2 px-2 text-[#64748B] truncate max-w-[140px]">
                        {p.note}
                      </td>
                      <td className="py-2 px-2 font-mono-tabular font-semibold text-right whitespace-nowrap text-[#0F172A]">
                        {formatINR(p.amount)}
                      </td>
                      <td className="py-2 pl-2 text-right">
                        <button
                          type="button"
                          aria-label={`Remove payment ${p.note}`}
                          onClick={() =>
                            setPayments((prev) =>
                              prev.filter((item) => item.id !== p.id)
                            )
                          }
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#64748B] hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
