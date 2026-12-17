import React from "react";
import type { ProductPreviewType } from "../config/productsConfig";

export const ProductPreviewIllustration: React.FC<{
  type: ProductPreviewType;
}> = ({ type }) => {
  if (type === "emi") {
    return (
      <div
        aria-hidden="true"
        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2.5"
      >
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#0F172A]">EMI Payoff Overview</span>
          <span className="font-mono-tabular font-semibold text-[#16A34A]">
            58% Paid
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
          <div className="h-full w-[58%] rounded-full bg-[#635BFF]" />
        </div>
        <div className="grid grid-cols-2 gap-2 text-[10px]">
          <div className="rounded-lg border border-[#E2E8F0] bg-white px-2 py-1.5">
            <span className="block text-[#64748B]">Monthly EMI</span>
            <span className="font-mono-tabular font-semibold text-[#0F172A]">
              ₹9,650
            </span>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-white px-2 py-1.5">
            <span className="block text-[#64748B]">Outstanding</span>
            <span className="font-mono-tabular font-semibold text-[#0F172A]">
              ₹6,42,000
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (type === "sales") {
    return (
      <div
        aria-hidden="true"
        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2.5"
      >
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#0F172A]">Daily Sales Mix</span>
          <span className="font-mono-tabular font-semibold text-[#16A34A]">
            Profit ₹20,850
          </span>
        </div>
        <div className="flex items-end gap-1.5 h-10 pt-1">
          <div className="flex-1 rounded-t-xs bg-[#14B8A6] h-[60%]" />
          <div className="flex-1 rounded-t-xs bg-[#635BFF] h-[82%]" />
          <div className="flex-1 rounded-t-xs bg-[#14B8A6] h-[52%]" />
          <div className="flex-1 rounded-t-xs bg-[#635BFF] h-[94%]" />
          <div className="flex-1 rounded-t-xs bg-[#16A34A] h-full" />
        </div>
        <div className="flex items-center justify-between text-[10px] text-[#64748B] border-t border-[#E2E8F0] pt-1.5">
          <span>UPI 66% · Cash 29%</span>
          <span className="font-mono-tabular font-semibold text-[#0F172A]">
            ₹23,600
          </span>
        </div>
      </div>
    );
  }

  if (type === "credit") {
    return (
      <div
        aria-hidden="true"
        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2"
      >
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#0F172A]">Customer Dues Ledger</span>
          <span className="font-mono-tabular font-semibold text-amber-700">
            ₹24,800 Due
          </span>
        </div>
        <div className="space-y-1.5 text-[10px]">
          <div className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-white px-2 py-1">
            <span className="font-medium text-[#0F172A]">Ramesh Kirana</span>
            <span className="font-mono-tabular font-semibold text-red-700">
              Overdue · ₹7,000
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-white px-2 py-1">
            <span className="font-medium text-[#0F172A]">Patel Dairy</span>
            <span className="font-mono-tabular font-semibold text-[#16A34A]">
              Settled · ₹0
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (type === "inventory") {
    return (
      <div
        aria-hidden="true"
        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2"
      >
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#0F172A]">Stock &amp; Alerts</span>
          <span className="font-mono-tabular font-semibold text-amber-700">
            2 Low Stock
          </span>
        </div>
        <div className="space-y-1.5 text-[10px]">
          <div className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-white px-2 py-1">
            <span className="font-medium text-[#0F172A]">Basmati 5kg</span>
            <span className="font-mono-tabular font-semibold text-[#16A34A]">
              18 in stock
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-white px-2 py-1">
            <span className="font-medium text-[#0F172A]">Thermal Flask</span>
            <span className="font-mono-tabular font-semibold text-red-700">
              0 Out of Stock
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (type === "freelancer") {
    return (
      <div
        aria-hidden="true"
        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2"
      >
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#0F172A]">Monthly Freelance Ledger</span>
          <span className="font-mono-tabular font-semibold text-[#635BFF]">
            Net ₹68,400
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-[10px]">
          <div className="rounded-lg border border-[#E2E8F0] bg-white px-1.5 py-1.5 text-center">
            <span className="block text-[#64748B]">Billed</span>
            <span className="font-mono-tabular font-semibold text-[#0F172A]">
              ₹82k
            </span>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-white px-1.5 py-1.5 text-center">
            <span className="block text-[#64748B]">Pending</span>
            <span className="font-mono-tabular font-semibold text-amber-700">
              ₹18k
            </span>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-white px-1.5 py-1.5 text-center">
            <span className="block text-[#64748B]">Costs</span>
            <span className="font-mono-tabular font-semibold text-[#0F172A]">
              ₹13.6k
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (type === "cashflow") {
    return (
      <div
        aria-hidden="true"
        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2"
      >
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#0F172A]">Cash In vs Out</span>
          <span className="font-mono-tabular font-semibold text-[#16A34A]">
            +₹45,000 Net
          </span>
        </div>
        <div className="space-y-1.5 text-[10px]">
          <div className="space-y-0.5">
            <div className="flex justify-between text-[#64748B]">
              <span>Inflow</span>
              <span className="font-mono-tabular font-semibold text-[#0F172A]">
                ₹1,50,000
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
              <div className="h-full w-[85%] rounded-full bg-[#14B8A6]" />
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="flex justify-between text-[#64748B]">
              <span>Outflow</span>
              <span className="font-mono-tabular font-semibold text-[#0F172A]">
                ₹90,000
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
              <div className="h-full w-[52%] rounded-full bg-[#635BFF]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === "shopapp") {
    return (
      <div
        aria-hidden="true"
        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2"
      >
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-1.5 text-[10px] font-semibold">
          <span className="text-[#635BFF]">Sales</span>
          <span className="text-[#64748B]">Stock</span>
          <span className="text-[#64748B]">Purchases</span>
          <span className="text-[#64748B]">Dues</span>
        </div>
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-2 space-y-1 text-[10px]">
          <div className="flex justify-between">
            <span className="text-[#64748B]">Quick Entry Form</span>
            <span className="font-mono-tabular font-semibold text-[#16A34A]">
              UPI · ₹1,450
            </span>
          </div>
          <div className="h-1.5 w-2/3 rounded bg-[#E2E8F0]" />
        </div>
      </div>
    );
  }

  // automation
  return (
    <div
      aria-hidden="true"
      className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2"
    >
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-semibold text-[#0F172A]">Automated Workflow</span>
        <span className="font-mono-tabular font-semibold text-[#14B8A6]">
          Zero Re-typing
        </span>
      </div>
      <div className="grid grid-cols-3 items-center gap-1.5 text-[10px] text-center pt-1">
        <div className="rounded-lg border border-[#E2E8F0] bg-white px-1.5 py-2 font-medium text-[#0F172A]">
          1. Log Entry
        </div>
        <div className="rounded-lg border border-[#635BFF]/30 bg-[#635BFF]/10 px-1.5 py-2 font-semibold text-[#635BFF]">
          2. Auto-Calc
        </div>
        <div className="rounded-lg border border-[#14B8A6]/40 bg-white px-1.5 py-2 font-medium text-[#0F172A]">
          3. Summary
        </div>
      </div>
    </div>
  );
};
