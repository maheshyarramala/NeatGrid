import React, { Suspense, lazy } from "react";
import { Store, Users, Package, Lock } from "lucide-react";
import { trackConversionEvent } from "../utils/analytics";
import type { ProProductId } from "../config/storeConfig";

const SalesDashboardDemo = lazy(() =>
  import("./demos/SalesDashboardDemo").then((m) => ({
    default: m.SalesDashboardDemo,
  }))
);

const CustomerCreditDemo = lazy(() =>
  import("./demos/CustomerCreditDemo").then((m) => ({
    default: m.CustomerCreditDemo,
  }))
);

const InventoryTrackerDemo = lazy(() =>
  import("./demos/InventoryTrackerDemo").then((m) => ({
    default: m.InventoryTrackerDemo,
  }))
);

export type InteractiveDemoTab = "sales" | "credit" | "inventory";

interface ProductDemosSectionProps {
  activeTab: InteractiveDemoTab;
  onTabChange: (tab: InteractiveDemoTab) => void;
  onUnlockPro?: (productId: ProProductId, contextSummary: string) => void;
  onCustomizeDemo?: (toolOption: string) => void;
}

const DEMO_TABS: Array<{
  id: InteractiveDemoTab;
  label: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}> = [
  { id: "sales", label: "Small Shop Sales Dashboard", icon: Store },
  { id: "credit", label: "Customer Credit Manager", icon: Users },
  { id: "inventory", label: "Inventory & Stock Tracker", icon: Package },
];

export const ProductDemosSection: React.FC<ProductDemosSectionProps> = ({
  activeTab,
  onTabChange,
  onUnlockPro,
  onCustomizeDemo,
}) => {
  return (
    <section
      id="product-demos"
      aria-labelledby="product-demos-heading"
      className="border-b border-[#E2E8F0] bg-[#F8FAFC] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-[#635BFF]">
            Interactive Demo — Sample Data Only
          </p>
          <h2
            id="product-demos-heading"
            className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl"
          >
            Try Our Tools Before You Buy
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#64748B] sm:text-lg">
            Test realistic small-business workflows directly in your browser.
            Add entries, update balances, inspect summaries, or reset anytime.
          </p>
        </div>

        {/* Segmented Tab Controls */}
        <div className="mt-8 flex justify-center">
          <div
            role="tablist"
            aria-label="Interactive business tool demos"
            className="inline-flex w-full max-w-3xl flex-col gap-1.5 rounded-2xl border border-[#E2E8F0] bg-white p-1.5 shadow-xs sm:w-auto sm:flex-row"
          >
            {DEMO_TABS.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    trackConversionEvent("product_demo_opened", tab.id);
                    onTabChange(tab.id);
                  }}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] ${
                    isSelected
                      ? "bg-[#635BFF] text-white shadow-xs"
                      : "text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden={true} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Demo Workspace */}
        <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm sm:p-8">
          <Suspense
            fallback={
              <div className="space-y-4 py-8" aria-busy="true">
                <div className="h-6 w-56 rounded bg-slate-100" />
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="h-16 rounded-xl bg-slate-100" />
                  <div className="h-16 rounded-xl bg-slate-100" />
                  <div className="h-16 rounded-xl bg-slate-100" />
                  <div className="h-16 rounded-xl bg-slate-100" />
                </div>
                <div className="h-48 rounded-xl bg-slate-100" />
              </div>
            }
          >
            {activeTab === "sales" && (
              <SalesDashboardDemo
                onUnlockPro={onUnlockPro}
                onCustomizeDemo={onCustomizeDemo}
              />
            )}
            {activeTab === "credit" && (
              <CustomerCreditDemo
                onUnlockPro={onUnlockPro}
                onCustomizeDemo={onCustomizeDemo}
              />
            )}
            {activeTab === "inventory" && (
              <InventoryTrackerDemo
                onUnlockPro={onUnlockPro}
                onCustomizeDemo={onCustomizeDemo}
              />
            )}
          </Suspense>

          <div className="mt-6 flex items-center justify-center gap-2 border-t border-[#E2E8F0] pt-4 text-center text-xs text-[#64748B]">
            <Lock
              className="h-3.5 w-3.5 shrink-0 text-[#14B8A6]"
              aria-hidden="true"
            />
            <span>
              Interactive Demo — Sample Data Only. Your demo entries remain
              strictly in your browser and are never sent to any external server.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
