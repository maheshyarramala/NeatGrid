import React, { useState, useMemo } from "react";
import { RotateCcw, AlertTriangle, AlertCircle, CheckCircle2, MessageCircle } from "lucide-react";
import { calculateCashFlowEstimate } from "../utils/calculations";
import { formatINR, parseNumericInput } from "../utils/formatting";
import { DonutBreakdownCard } from "./charts/DashboardCharts";

interface CashFlowCalculatorProps {
  onOpenWhatsApp: (message: string) => void;
}

const DEFAULT_CASHFLOW = {
  dailySales: "5000",
  dailyExpenses: "2500",
  pendingDues: "15000",
  daysInMonth: "30",
};

export const CashFlowCalculator: React.FC<CashFlowCalculatorProps> = ({
  onOpenWhatsApp,
}) => {
  const [dailySalesStr, setDailySalesStr] = useState(DEFAULT_CASHFLOW.dailySales);
  const [dailyExpensesStr, setDailyExpensesStr] = useState(
    DEFAULT_CASHFLOW.dailyExpenses
  );
  const [pendingDuesStr, setPendingDuesStr] = useState(
    DEFAULT_CASHFLOW.pendingDues
  );
  const [daysStr, setDaysStr] = useState(DEFAULT_CASHFLOW.daysInMonth);

  const handleReset = () => {
    setDailySalesStr(DEFAULT_CASHFLOW.dailySales);
    setDailyExpensesStr(DEFAULT_CASHFLOW.dailyExpenses);
    setPendingDuesStr(DEFAULT_CASHFLOW.pendingDues);
    setDaysStr(DEFAULT_CASHFLOW.daysInMonth);
  };

  const result = useMemo(() => {
    const dailySales = parseNumericInput(dailySalesStr);
    const dailyExpenses = parseNumericInput(dailyExpensesStr);
    const pendingDues =
      pendingDuesStr.trim() === "" ? 0 : parseNumericInput(pendingDuesStr);
    const daysInMonth = parseNumericInput(daysStr);

    if (
      dailySales === null ||
      dailyExpenses === null ||
      pendingDues === null ||
      daysInMonth === null
    ) {
      return {
        isValid: false,
        validationError: "Please enter valid numeric values to estimate cash flow.",
        monthlySales: 0,
        monthlyExpenses: 0,
        operatingProfit: 0,
        pendingDues: 0,
        estimatedCashInHand: 0,
        isCashNegative: false,
        isOperatingLoss: false,
      };
    }

    return calculateCashFlowEstimate({
      dailySales,
      dailyExpenses,
      pendingDues,
      daysInMonth,
    });
  }, [dailySalesStr, dailyExpensesStr, pendingDuesStr, daysStr]);

  // Visual breakdown bar percentages relative to Monthly Sales (or max total outflow)
  const breakdownBase = Math.max(
    result.monthlySales,
    result.monthlyExpenses + result.pendingDues,
    1
  );
  const expensesPct = Math.min(
    100,
    Math.round((result.monthlyExpenses / breakdownBase) * 100)
  );
  const duesPct = Math.min(
    100 - expensesPct,
    Math.round((result.pendingDues / breakdownBase) * 100)
  );
  const cashPct = result.isCashNegative
    ? 0
    : Math.max(0, 100 - expensesPct - duesPct);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Inputs Panel */}
      <div className="lg:col-span-5 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#0F172A]">
              Daily Business Inputs
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Estimate your monthly revenue, profit, and cash on hand.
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
              htmlFor="cf-daily-sales"
              className="block text-sm font-medium text-[#0F172A] mb-1.5"
            >
              Average Daily Sales (₹)
            </label>
            <input
              id="cf-daily-sales"
              type="number"
              min={0}
              step={250}
              value={dailySalesStr}
              onChange={(e) => setDailySalesStr(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-[#0F172A] focus:border-[#635BFF] focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20"
            />
          </div>

          <div>
            <label
              htmlFor="cf-daily-expenses"
              className="block text-sm font-medium text-[#0F172A] mb-1.5"
            >
              Average Daily Expenses (₹)
            </label>
            <input
              id="cf-daily-expenses"
              type="number"
              min={0}
              step={250}
              value={dailyExpensesStr}
              onChange={(e) => setDailyExpensesStr(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-[#0F172A] focus:border-[#635BFF] focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cf-pending-dues"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Pending Customer Dues (₹)
              </label>
              <input
                id="cf-pending-dues"
                type="number"
                min={0}
                step={500}
                value={pendingDuesStr}
                onChange={(e) => setPendingDuesStr(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-[#0F172A] focus:border-[#635BFF] focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20"
              />
            </div>

            <div>
              <label
                htmlFor="cf-days"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Days in Month
              </label>
              <input
                id="cf-days"
                type="number"
                min={1}
                max={31}
                step={1}
                value={daysStr}
                onChange={(e) => setDaysStr(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-[#0F172A] focus:border-[#635BFF] focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20"
              />
            </div>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-[#64748B] border-t border-[#E2E8F0] pt-4">
          Note: This is a simplified estimator for quick planning, not a complete
          accounting or formal cash-flow statement.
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
            {/* Estimated Cash in Hand Banner (Warning if negative, Success if positive) */}
            {result.isCashNegative ? (
              <div
                role="status"
                className="rounded-xl border border-red-200 bg-red-50 p-5"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-red-800">
                  <AlertTriangle className="h-4 w-4 text-red-600" aria-hidden="true" />
                  <span>Cash Deficit Warning — Negative Cash in Hand</span>
                </div>
                <p className="mt-2 font-mono-tabular text-3xl sm:text-4xl font-bold text-red-700">
                  {formatINR(result.estimatedCashInHand)}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-red-800">
                  Your combined monthly expenses and pending customer dues exceed
                  your estimated monthly sales. Collecting pending dues or
                  trimming daily expenses can restore positive cash flow.
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-[#16A34A]/25 bg-[#16A34A]/[0.06] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#15803D]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Estimated Cash in Hand</span>
                  </div>
                  <span className="text-xs font-medium text-[#475569]">
                    After expenses &amp; pending dues
                  </span>
                </div>
                <p className="mt-2 font-mono-tabular text-3xl sm:text-4xl font-bold text-[#15803D]">
                  {formatINR(result.estimatedCashInHand)}
                </p>
              </div>
            )}

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="text-xs text-[#64748B]">
                  Estimated Monthly Sales (Revenue)
                </p>
                <p className="mt-1 font-mono-tabular text-xl font-bold text-[#0F172A]">
                  {formatINR(result.monthlySales)}
                </p>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="text-xs text-[#64748B]">
                  Estimated Monthly Expenses
                </p>
                <p className="mt-1 font-mono-tabular text-xl font-bold text-[#0F172A]">
                  {formatINR(result.monthlyExpenses)}
                </p>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="text-xs text-[#64748B]">
                  Estimated Monthly Operating Profit
                </p>
                <p
                  className={`mt-1 font-mono-tabular text-xl font-bold ${
                    result.isOperatingLoss ? "text-red-700" : "text-[#635BFF]"
                  }`}
                >
                  {formatINR(result.operatingProfit)}
                </p>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="text-xs text-[#64748B]">Pending Customer Dues</p>
                <p className="mt-1 font-mono-tabular text-xl font-bold text-amber-700">
                  {formatINR(result.pendingDues)}
                </p>
              </div>
            </div>

            {/* Clean Visual Breakdown Bar + Allocation Donut */}
            <DonutBreakdownCard
              title="Monthly Cash Flow & Allocation Breakdown"
              subtitle={`Out of ${formatINR(result.monthlySales)} estimated monthly sales`}
              centerTop={formatINR(Math.max(0, result.estimatedCashInHand))}
              centerBottom="Cash in Hand"
              segments={[
                {
                  label: "Monthly Expenses",
                  value: result.monthlyExpenses,
                  color: "#64748B",
                  formattedValue: formatINR(result.monthlyExpenses),
                },
                {
                  label: "Pending Dues",
                  value: result.pendingDues,
                  color: "#F59E0B",
                  formattedValue: formatINR(result.pendingDues),
                },
                {
                  label: result.isCashNegative ? "Deficit" : "Net Cash in Hand",
                  value: Math.max(0, result.estimatedCashInHand),
                  color: "#16A34A",
                  formattedValue: formatINR(result.estimatedCashInHand),
                },
              ]}
            />

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0F172A]">
                  Revenue Share Strip
                </span>
                <span className="font-mono-tabular text-[#64748B]">
                  Sales: {formatINR(result.monthlySales)}
                </span>
              </div>

              <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                {expensesPct > 0 && (
                  <div
                    style={{ width: `${expensesPct}%` }}
                    className="bg-[#64748B]"
                    title={`Expenses: ${formatINR(result.monthlyExpenses)}`}
                  />
                )}
                {duesPct > 0 && (
                  <div
                    style={{ width: `${duesPct}%` }}
                    className="bg-amber-500"
                    title={`Pending Dues: ${formatINR(result.pendingDues)}`}
                  />
                )}
                {cashPct > 0 && (
                  <div
                    style={{ width: `${cashPct}%` }}
                    className="bg-[#16A34A]"
                    title={`Cash in Hand: ${formatINR(
                      result.estimatedCashInHand
                    )}`}
                  />
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-[#64748B]">
                Want daily sales, vendor bills &amp; customer credit in one sheet?
              </p>
              <button
                type="button"
                onClick={() =>
                  onOpenWhatsApp(
                    "Hi! I need a Small Business Cash-Flow Dashboard."
                  )
                }
                className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#635BFF] hover:text-[#5249F5] transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Get This Cash-Flow Dashboard</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
