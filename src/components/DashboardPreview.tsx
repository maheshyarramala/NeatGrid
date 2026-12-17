import React, { useState } from "react";
import { LayoutGrid, ArrowUpRight, ArrowDownRight, Wallet, Receipt } from "lucide-react";

type PreviewView = "overview" | "transactions";

const MONTHLY_SERIES = [
  { month: "Jul", revenue: 62, expenses: 34 },
  { month: "Aug", revenue: 70, expenses: 38 },
  { month: "Sep", revenue: 66, expenses: 36 },
  { month: "Oct", revenue: 82, expenses: 41 },
  { month: "Nov", revenue: 88, expenses: 44 },
  { month: "Dec", revenue: 96, expenses: 45 },
];

const SAMPLE_TRANSACTIONS = [
  {
    id: "TX-1042",
    title: "Counter & UPI Sales",
    category: "Daily Sales",
    date: "Today, 6:15 PM",
    amount: "+₹14,250",
    isPositive: true,
  },
  {
    id: "TX-1041",
    title: "Wholesale Stock Refill",
    category: "Inventory",
    date: "Today, 11:40 AM",
    amount: "-₹6,800",
    isPositive: false,
  },
  {
    id: "TX-1040",
    title: "Client Retainer Payment",
    category: "Invoice #208",
    date: "Yesterday",
    amount: "+₹22,000",
    isPositive: true,
  },
  {
    id: "TX-1039",
    title: "Utility & Delivery Charges",
    category: "Operations",
    date: "15 Dec",
    amount: "-₹2,450",
    isPositive: false,
  },
];

export const DashboardPreview: React.FC = () => {
  const [activeView, setActiveView] = useState<PreviewView>("overview");

  return (
    <div
      className="w-full rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_20px_50px_-15px_rgba(15,23,42,0.08)] overflow-hidden"
      aria-label="Sample business financial dashboard visual preview"
    >
      {/* Window chrome / top dashboard navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#635BFF]/10 text-[#635BFF]">
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#0F172A] leading-tight">
              Cash-Flow &amp; Profit Workspace
            </p>
            <p className="text-[11px] text-[#64748B]">
              Sample visual preview · Demo data
            </p>
          </div>
        </div>

        {/* Clean interactive dashboard sub-nav */}
        <div
          role="tablist"
          aria-label="Dashboard preview tabs"
          className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-white p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeView === "overview"}
            onClick={() => setActiveView("overview")}
            className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
              activeView === "overview"
                ? "bg-[#0F172A] text-white"
                : "text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeView === "transactions"}
            onClick={() => setActiveView("transactions")}
            className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
              activeView === "transactions"
                ? "bg-[#0F172A] text-white"
                : "text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            Transactions
          </button>
        </div>
      </div>

      {/* Dashboard Body */}
      <div className="p-3.5 sm:p-4 space-y-3">
        {/* 4 Key Metrics Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/70 p-3.5">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>Monthly Revenue</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
            </div>
            <p className="mt-1 font-mono-tabular text-lg sm:text-xl font-semibold text-[#0F172A]">
              ₹2,48,500
            </p>
            <p className="mt-0.5 text-[11px] text-[#16A34A]">
              Sample inflow record
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/70 p-3.5">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>Monthly Expenses</span>
              <ArrowDownRight className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
            </div>
            <p className="mt-1 font-mono-tabular text-lg sm:text-xl font-semibold text-[#0F172A]">
              ₹1,12,400
            </p>
            <p className="mt-0.5 text-[11px] text-[#64748B]">
              Stock, rent &amp; utilities
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/70 p-3.5">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>Net Profit</span>
              <Wallet className="h-3.5 w-3.5 text-[#635BFF]" aria-hidden="true" />
            </div>
            <p className="mt-1 font-mono-tabular text-lg sm:text-xl font-semibold text-[#16A34A]">
              ₹1,36,100
            </p>
            <p className="mt-0.5 text-[11px] text-[#64748B]">
              54.8% operating margin
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/70 p-3.5">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>Pending Payments</span>
              <Receipt className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
            </div>
            <p className="mt-1 font-mono-tabular text-lg sm:text-xl font-semibold text-[#0F172A]">
              ₹24,800
            </p>
            <p className="mt-0.5 text-[11px] text-amber-700">
              4 customer dues open
            </p>
          </div>
        </div>

        {/* Interactive view content */}
        {activeView === "overview" ? (
          <>
            {/* Revenue vs Expenses Mini Bar Chart */}
            <div className="rounded-xl border border-[#E2E8F0] p-3.5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-[#0F172A]">
                  6-Month Revenue vs. Expenses
                </p>
                <div className="flex items-center gap-3 text-[11px] text-[#64748B]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-xs bg-[#635BFF]" />
                    Revenue
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-xs bg-[#14B8A6]" />
                    Expenses
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-6 gap-2 items-end h-20 pt-1">
                {MONTHLY_SERIES.map((bar) => (
                  <div
                    key={bar.month}
                    className="flex flex-col items-center gap-1.5 h-full justify-end"
                  >
                    <div className="flex items-end gap-1 w-full justify-center h-16">
                      <div
                        style={{ height: `${bar.revenue}%` }}
                        className="w-2.5 sm:w-3 rounded-t-sm bg-[#635BFF]"
                        title={`${bar.month} Revenue`}
                      />
                      <div
                        style={{ height: `${bar.expenses}%` }}
                        className="w-2.5 sm:w-3 rounded-t-sm bg-[#14B8A6]"
                        title={`${bar.month} Expenses`}
                      />
                    </div>
                    <span className="text-[10px] font-medium text-[#64748B]">
                      {bar.month}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Compact Recent Transactions Preview */}
            <div className="rounded-xl border border-[#E2E8F0] overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2">
                <p className="text-xs font-semibold text-[#0F172A]">
                  Recent Transactions
                </p>
                <button
                  type="button"
                  onClick={() => setActiveView("transactions")}
                  className="text-[11px] font-medium text-[#635BFF] hover:underline"
                >
                  View all
                </button>
              </div>
              <div className="divide-y divide-[#E2E8F0]">
                {SAMPLE_TRANSACTIONS.slice(0, 3).map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#0F172A] truncate">
                        {tx.title}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {tx.category} · {tx.date}
                      </p>
                    </div>
                    <span
                      className={`font-mono-tabular font-semibold whitespace-nowrap ${
                        tx.isPositive ? "text-[#16A34A]" : "text-[#0F172A]"
                      }`}
                    >
                      {tx.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="rounded-xl border border-[#E2E8F0] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2">
              <p className="text-xs font-semibold text-[#0F172A]">
                Sample Ledger Entries
              </p>
              <span className="text-[11px] text-[#64748B]">Last 4 entries</span>
            </div>
            <div className="divide-y divide-[#E2E8F0]">
              {SAMPLE_TRANSACTIONS.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-3 text-xs hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[#0F172A] truncate">
                      {tx.title}
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      {tx.id} · {tx.category} · {tx.date}
                    </p>
                  </div>
                  <span
                    className={`font-mono-tabular font-semibold whitespace-nowrap ${
                      tx.isPositive ? "text-[#16A34A]" : "text-[#0F172A]"
                    }`}
                  >
                    {tx.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
