import React, { useState, useMemo } from "react";
import { RotateCcw, TrendingDown, AlertCircle, MessageCircle } from "lucide-react";
import { calculateLoanPrepaymentComparison } from "../utils/calculations";
import {
  formatINR,
  formatDurationFromMonths,
  parseNumericInput,
} from "../utils/formatting";

interface LoanCalculatorProps {
  onOpenWhatsApp: (message: string) => void;
}

const DEFAULT_LOAN = {
  principal: "1000000",
  annualRate: "10",
  tenureYears: "20",
  extraMonthly: "3000",
};

export const LoanCalculator: React.FC<LoanCalculatorProps> = ({
  onOpenWhatsApp,
}) => {
  const [principalStr, setPrincipalStr] = useState(DEFAULT_LOAN.principal);
  const [rateStr, setRateStr] = useState(DEFAULT_LOAN.annualRate);
  const [tenureStr, setTenureStr] = useState(DEFAULT_LOAN.tenureYears);
  const [extraStr, setExtraStr] = useState(DEFAULT_LOAN.extraMonthly);

  const handleReset = () => {
    setPrincipalStr(DEFAULT_LOAN.principal);
    setRateStr(DEFAULT_LOAN.annualRate);
    setTenureStr(DEFAULT_LOAN.tenureYears);
    setExtraStr(DEFAULT_LOAN.extraMonthly);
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
        validationError: "Please fill in valid numeric values to view estimates.",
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

  const durationRatioPercent =
    result.isValid && result.originalMonths > 0
      ? Math.min(100, Math.round((result.newMonths / result.originalMonths) * 100))
      : 100;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Inputs Panel */}
      <div className="lg:col-span-5 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#0F172A]">
              Loan &amp; Prepayment Inputs
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Edit sample values below for instant results.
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
            <AlertCircle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" aria-hidden="true" />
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
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="text-xs text-[#64748B]">Regular Monthly EMI</p>
                <p className="mt-1 font-mono-tabular text-xl font-bold text-[#0F172A]">
                  {formatINR(result.regularMonthlyEmi)}
                </p>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="text-xs text-[#64748B]">New Monthly Payment</p>
                <p className="mt-1 font-mono-tabular text-xl font-bold text-[#635BFF]">
                  {formatINR(result.newMonthlyPayment)}
                </p>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="text-xs text-[#64748B]">Original Total Interest</p>
                <p className="mt-1 font-mono-tabular text-xl font-bold text-[#0F172A]">
                  {formatINR(result.originalTotalInterest)}
                </p>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="text-xs text-[#64748B]">
                  Estimated Interest After Prepayment
                </p>
                <p className="mt-1 font-mono-tabular text-xl font-bold text-[#14B8A6]">
                  {formatINR(result.newTotalInterest)}
                </p>
              </div>
            </div>

            {/* Visual Loan Duration Comparison Chart */}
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
                  <div className="h-3 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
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
                  <div className="h-3 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                    <div
                      style={{ width: `${durationRatioPercent}%` }}
                      className="h-full rounded-full bg-[#16A34A] transition-all duration-200"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-[#64748B]">
                Need multi-loan tracking &amp; custom repayment schedules?
              </p>
              <button
                type="button"
                onClick={() =>
                  onOpenWhatsApp(
                    "Hi! I'm interested in a customized Loan & EMI Tracker."
                  )
                }
                className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#635BFF] hover:text-[#5249F5] transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Customize This Loan Tracker</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
