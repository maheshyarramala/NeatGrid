import React, { useState, useEffect, useMemo } from "react";
import { Plus, Pencil, Trash2, RotateCcw, Check, X } from "lucide-react";
import {
  INITIAL_SALES_TRANSACTIONS,
  calculateSalesSummary,
  filterSalesTransactions,
  type ShopTransaction,
  type TransactionType,
  type PaymentMethod,
} from "../../utils/demoCalculations";
import { formatINR } from "../../utils/formatting";
import { trackConversionEvent } from "../../utils/analytics";
import { downloadCsvFile } from "../../utils/csvExport";
import type { ProProductId } from "../../config/storeConfig";
import { DemoUnlockBar } from "./DemoUnlockBar";
import { DonutBreakdownCard } from "../charts/DashboardCharts";

interface SalesDashboardDemoProps {
  onUnlockPro?: (productId: ProProductId, contextSummary: string) => void;
  onCustomizeDemo?: (toolOption: string) => void;
}

const STORAGE_KEY = "simpletools_demo_sales_v1";

function loadInitialTransactions(): ShopTransaction[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_SALES_TRANSACTIONS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (tx): tx is ShopTransaction =>
          Boolean(tx) &&
          typeof tx.id === "string" &&
          typeof tx.date === "string" &&
          (tx.type === "Sale" || tx.type === "Expense") &&
          typeof tx.amount === "number" &&
          Number.isFinite(tx.amount) &&
          (tx.paymentMethod === "Cash" ||
            tx.paymentMethod === "UPI" ||
            tx.paymentMethod === "Other") &&
          typeof tx.description === "string"
      );
    }
  } catch {
    // Fallback to initial sample data
  }
  return INITIAL_SALES_TRANSACTIONS;
}

export const SalesDashboardDemo: React.FC<SalesDashboardDemoProps> = ({
  onUnlockPro,
  onCustomizeDemo,
}) => {
  const [transactions, setTransactions] = useState<ShopTransaction[]>(
    loadInitialTransactions
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Transaction Form state
  const [date, setDate] = useState("2026-12-14");
  const [type, setType] = useState<TransactionType>("Sale");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  // Filter state
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [filterMethod, setFilterMethod] = useState<"All" | PaymentMethod>("All");
  const [filterType, setFilterType] = useState<"All" | TransactionType>("All");

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch {
      // Ignore storage quota errors
    }
  }, [transactions]);

  const filteredTransactions = useMemo(
    () =>
      filterSalesTransactions(transactions, {
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        paymentMethod: filterMethod,
        type: filterType,
      }).sort((a, b) => b.date.localeCompare(a.date)),
    [transactions, startDate, endDate, filterMethod, filterType]
  );

  const summary = useMemo(
    () => calculateSalesSummary(filteredTransactions),
    [filteredTransactions]
  );

  const maxChartVal = useMemo(() => {
    const vals = summary.trendByDate.flatMap((d) => [d.sales, d.expenses]);
    return Math.max(100, ...vals);
  }, [summary.trendByDate]);

  const resetForm = () => {
    setEditingId(null);
    setDate("2026-12-14");
    setType("Sale");
    setAmount("");
    setPaymentMethod("UPI");
    setDescription("");
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!date) {
      setFormError("Please select a transaction date.");
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormError("Enter a valid amount greater than ₹0.");
      return;
    }
    if (!description.trim()) {
      setFormError("Enter a short description for this entry.");
      return;
    }

    setFormError(null);
    if (editingId) {
      setTransactions((prev) =>
        prev.map((tx) =>
          tx.id === editingId
            ? {
                ...tx,
                date,
                type,
                amount: Math.round(numericAmount * 100) / 100,
                paymentMethod,
                description: description.trim(),
              }
            : tx
        )
      );
      resetForm();
    } else {
      const nextTx: ShopTransaction = {
        id: `tx-${Date.now()}`,
        date,
        type,
        amount: Math.round(numericAmount * 100) / 100,
        paymentMethod,
        description: description.trim(),
      };
      setTransactions((prev) => [nextTx, ...prev]);
      setAmount("");
      setDescription("");
    }
  };

  const startEdit = (tx: ShopTransaction) => {
    setEditingId(tx.id);
    setDate(tx.date);
    setType(tx.type);
    setAmount(String(tx.amount));
    setPaymentMethod(tx.paymentMethod);
    setDescription(tx.description);
    setFormError(null);
    setConfirmDeleteId(null);
  };

  const handleResetDemo = () => {
    trackConversionEvent("demo_reset", "sales");
    setTransactions(INITIAL_SALES_TRANSACTIONS);
    setStartDate("");
    setEndDate("");
    setFilterMethod("All");
    setFilterType("All");
    setConfirmDeleteId(null);
    resetForm();
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#E2E8F0] pb-4">
        <div>
          <h3 className="font-display text-xl font-bold text-[#0F172A]">
            Small Shop Sales &amp; Expense Dashboard
          </h3>
          <p className="text-xs text-[#64748B]">
            Add Cash, UPI, or Other sales alongside shop expenses. Expenses never
            count as sales.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetDemo}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 self-start whitespace-nowrap rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#635BFF] transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Reset Demo</span>
        </button>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-[11px] font-medium text-[#64748B]">Total Sales</p>
          <p className="mt-1 font-mono-tabular text-base font-bold text-[#0F172A]">
            {formatINR(summary.totalSales)}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-[11px] font-medium text-[#64748B]">Cash Sales</p>
          <p className="mt-1 font-mono-tabular text-base font-bold text-[#0F172A]">
            {formatINR(summary.cashSales)}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-[11px] font-medium text-[#64748B]">UPI Sales</p>
          <p className="mt-1 font-mono-tabular text-base font-bold text-[#635BFF]">
            {formatINR(summary.upiSales)}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-[11px] font-medium text-[#64748B]">Other Sales</p>
          <p className="mt-1 font-mono-tabular text-base font-bold text-[#0F172A]">
            {formatINR(summary.otherSales)}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-[11px] font-medium text-[#64748B]">Total Expenses</p>
          <p className="mt-1 font-mono-tabular text-base font-bold text-amber-700">
            {formatINR(summary.totalExpenses)}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-[11px] font-medium text-[#64748B]">Est. Profit</p>
          <p
            className={`mt-1 font-mono-tabular text-base font-bold ${
              summary.estimatedProfit >= 0 ? "text-[#16A34A]" : "text-red-700"
            }`}
          >
            {formatINR(summary.estimatedProfit)}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-[11px] font-medium text-[#64748B]">Avg Daily Sale</p>
          <p className="mt-1 font-mono-tabular text-base font-bold text-[#0F172A]">
            {formatINR(summary.averageDailySales)}
          </p>
        </div>
      </div>

      {/* Main Split: Transaction Form + Trend Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Add / Edit Transaction Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-[#0F172A]">
              {editingId ? "Edit Transaction" : "Add Transaction"}
            </h4>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-medium text-[#64748B] hover:text-[#0F172A]"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="demo-sales-date"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Date
              </label>
              <input
                id="demo-sales-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[42px] rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#635BFF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="demo-sales-type"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Transaction Type
              </label>
              <select
                id="demo-sales-type"
                value={type}
                onChange={(e) => setType(e.target.value as TransactionType)}
                className="w-full min-h-[42px] rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#635BFF] focus:outline-none"
              >
                <option value="Sale">Sale</option>
                <option value="Expense">Expense</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="demo-sales-amount"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Amount (₹)
              </label>
              <input
                id="demo-sales-amount"
                type="number"
                min="1"
                step="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 2500"
                className="w-full min-h-[42px] rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm font-mono-tabular text-[#0F172A] focus:border-[#635BFF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="demo-sales-method"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Payment Method
              </label>
              <select
                id="demo-sales-method"
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as PaymentMethod)
                }
                className="w-full min-h-[42px] rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#635BFF] focus:outline-none"
              >
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="demo-sales-desc"
              className="block text-xs font-medium text-[#0F172A] mb-1"
            >
              Description
            </label>
            <input
              id="demo-sales-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Evening counter sales or stock purchase"
              className="w-full min-h-[42px] rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#635BFF] focus:outline-none"
            />
          </div>

          {formError && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#635BFF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5249F5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{editingId ? "Save Changes" : "Add Transaction"}</span>
          </button>
        </form>

        {/* Sales vs Expense Trend Chart */}
        <div className="lg:col-span-7 rounded-xl border border-[#E2E8F0] bg-white p-4 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-[#0F172A]">
                Daily Sales vs Expense Trend
              </h4>
              <p className="text-xs text-[#64748B]">
                Updates automatically as you add, edit, or filter transactions.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#635BFF]" />
                Sales
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" />
                Expenses
              </span>
            </div>
          </div>

          {summary.trendByDate.length === 0 ? (
            <div className="flex flex-1 items-center justify-center py-12 text-center text-xs text-[#64748B]">
              {startDate && endDate && startDate > endDate
                ? "Your 'From Date' is after your 'To Date'. Adjust the date filters to view matching transactions."
                : "No matching transactions in the selected filter range."}
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {summary.trendByDate.map((day) => {
                const salesPct = Math.round((day.sales / maxChartVal) * 100);
                const expPct = Math.round((day.expenses / maxChartVal) * 100);
                return (
                  <div key={day.date} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tabular font-medium text-[#0F172A]">
                        {day.date}
                      </span>
                      <span className="font-mono-tabular text-[#64748B]">
                        Sales {formatINR(day.sales)} · Exp{" "}
                        {formatINR(day.expenses)}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-2 w-full rounded-full bg-[#F8FAFC] overflow-hidden">
                        <div
                          style={{ width: `${salesPct}%` }}
                          className="h-full rounded-full bg-[#635BFF] transition-all duration-200"
                        />
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#F8FAFC] overflow-hidden">
                        <div
                          style={{ width: `${expPct}%` }}
                          className="h-full rounded-full bg-amber-500 transition-all duration-200"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Executive Visual Breakdown: Income vs Expense & Payment Modes */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DonutBreakdownCard
          title="Revenue vs. Operating Expenses"
          subtitle="Net profit margin across filtered counter entries"
          centerTop={formatINR(summary.estimatedProfit)}
          centerBottom="Est. Profit"
          segments={[
            {
              label: "Total Sales Revenue",
              value: summary.totalSales,
              color: "#635BFF",
              formattedValue: formatINR(summary.totalSales),
            },
            {
              label: "Shop Expenses",
              value: summary.totalExpenses,
              color: "#F59E0B",
              formattedValue: formatINR(summary.totalExpenses),
            },
          ]}
        />

        <DonutBreakdownCard
          title="Sales Payment Mode Share"
          subtitle="How customers paid (UPI vs Cash vs Other)"
          centerTop={formatINR(summary.totalSales)}
          centerBottom="Gross Sales"
          segments={[
            {
              label: "UPI Collections",
              value: summary.upiSales,
              color: "#14B8A6",
              formattedValue: formatINR(summary.upiSales),
            },
            {
              label: "Cash Counter",
              value: summary.cashSales,
              color: "#0F172A",
              formattedValue: formatINR(summary.cashSales),
            },
            {
              label: "Other / Card",
              value: summary.otherSales,
              color: "#635BFF",
              formattedValue: formatINR(summary.otherSales),
            },
          ]}
        />
      </div>

      {/* Filters & Recent Transactions Table */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h4 className="text-sm font-bold text-[#0F172A]">
              Transaction History ({filteredTransactions.length})
            </h4>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            <div>
              <label
                htmlFor="filter-start-date"
                className="block text-[11px] font-medium text-[#64748B] mb-1"
              >
                From Date
              </label>
              <input
                id="filter-start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full min-h-[38px] rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs text-[#0F172A]"
              />
            </div>

            <div>
              <label
                htmlFor="filter-end-date"
                className="block text-[11px] font-medium text-[#64748B] mb-1"
              >
                To Date
              </label>
              <input
                id="filter-end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full min-h-[38px] rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs text-[#0F172A]"
              />
            </div>

            <div>
              <label
                htmlFor="filter-payment-method"
                className="block text-[11px] font-medium text-[#64748B] mb-1"
              >
                Method
              </label>
              <select
                id="filter-payment-method"
                value={filterMethod}
                onChange={(e) =>
                  setFilterMethod(e.target.value as "All" | PaymentMethod)
                }
                className="w-full min-h-[38px] rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs text-[#0F172A]"
              >
                <option value="All">All Methods</option>
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-tx-type"
                className="block text-[11px] font-medium text-[#64748B] mb-1"
              >
                Type
              </label>
              <select
                id="filter-tx-type"
                value={filterType}
                onChange={(e) =>
                  setFilterType(e.target.value as "All" | TransactionType)
                }
                className="w-full min-h-[38px] rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs text-[#0F172A]"
              >
                <option value="All">All Types</option>
                <option value="Sale">Sale Only</option>
                <option value="Expense">Expense Only</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setStartDate("");
                setEndDate("");
                setFilterMethod("All");
                setFilterType("All");
              }}
              className="col-span-2 sm:col-span-1 min-h-[38px] rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#64748B] hover:text-[#0F172A] transition-colors"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                <th className="py-2.5 pr-3 font-semibold">Date</th>
                <th className="py-2.5 px-3 font-semibold">Type</th>
                <th className="py-2.5 px-3 font-semibold">Description</th>
                <th className="py-2.5 px-3 font-semibold">Method</th>
                <th className="py-2.5 px-3 font-semibold text-right">Amount</th>
                <th className="py-2.5 pl-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-xs text-[#64748B]"
                  >
                    No transactions match the current filters.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-2.5 pr-3 font-mono-tabular whitespace-nowrap text-[#0F172A]">
                      {tx.date}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span
                        className={`font-semibold ${
                          tx.type === "Sale"
                            ? "text-[#16A34A]"
                            : "text-amber-700"
                        }`}
                      >
                        {tx.type}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-[#475569] max-w-xs">
                      {tx.description}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-[#0F172A]">
                      {tx.paymentMethod}
                    </td>
                    <td className="py-2.5 px-3 font-mono-tabular font-semibold text-right whitespace-nowrap text-[#0F172A]">
                      {tx.type === "Expense" ? "-" : ""}
                      {formatINR(tx.amount)}
                    </td>
                    <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                      {confirmDeleteId === tx.id ? (
                        <span className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setTransactions((prev) =>
                                prev.filter((item) => item.id !== tx.id)
                              );
                              if (editingId === tx.id) resetForm();
                              setConfirmDeleteId(null);
                            }}
                            aria-label={`Confirm delete ${tx.description}`}
                            className="inline-flex items-center gap-1 rounded-md bg-red-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-red-700"
                          >
                            <Check className="h-3 w-3" />
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            aria-label="Cancel delete"
                            className="inline-flex items-center rounded-md border border-[#E2E8F0] bg-white p-1 text-[#64748B] hover:text-[#0F172A]"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(tx)}
                            aria-label={`Edit ${tx.description}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(tx.id)}
                            aria-label={`Delete ${tx.description}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <DemoUnlockBar
        demoId="sales"
        statsSummary={`${filteredTransactions.length} entries · Sales ${formatINR(summary.totalSales)} · Est. Profit ${formatINR(summary.estimatedProfit)}`}
        csvLabel="Export Sales CSV"
        proProductId="pro-sales-inventory"
        customToolOption="Daily Sales Tracker"
        onExportCsv={() =>
          downloadCsvFile(
            "neatgrid-daily-sales-export.csv",
            ["Date", "Type", "Description", "Payment Method", "Amount (INR)"],
            filteredTransactions.map((tx) => [
              tx.date,
              tx.type,
              tx.description,
              tx.paymentMethod,
              tx.type === "Expense" ? -tx.amount : tx.amount,
            ])
          )
        }
        onUnlockPro={onUnlockPro}
        onCustomizeDemo={onCustomizeDemo}
      />
    </div>
  );
};
