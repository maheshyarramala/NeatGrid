import React, { useState } from "react";
import { Calculator, BarChart3, Lock } from "lucide-react";
import { LoanCalculator } from "./LoanCalculator";
import { CashFlowCalculator } from "./CashFlowCalculator";

interface LiveDemoProps {
  onOpenWhatsApp: (message: string) => void;
  activeTab?: DemoTab;
  onTabChange?: (tab: DemoTab) => void;
}

type DemoTab = "loan" | "cashflow";

export const LiveDemo: React.FC<LiveDemoProps> = ({
  onOpenWhatsApp,
  activeTab: controlledTab,
  onTabChange,
}) => {
  const [internalTab, setInternalTab] = useState<DemoTab>("loan");
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = onTabChange ?? setInternalTab;

  return (
    <section
      id="live-demo"
      className="border-b border-[#E2E8F0] bg-[#F8FAFC] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-[#635BFF]">
            Interactive Live Demo
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Try Before You Buy.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#64748B] sm:text-lg">
            Explore how simple your financial tracking can become. Test our live
            demos directly on this page.
          </p>
        </div>

        {/* Interactive Tab Switcher */}
        <div className="mt-8 flex justify-center">
          <div
            role="tablist"
            aria-label="Live financial demo tools"
            className="inline-flex w-full max-w-xl flex-col gap-1.5 rounded-2xl border border-[#E2E8F0] bg-white p-1.5 shadow-xs sm:w-auto sm:flex-row"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "loan"}
              onClick={() => setActiveTab("loan")}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] ${
                activeTab === "loan"
                  ? "bg-[#635BFF] text-white shadow-xs"
                  : "text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
              }`}
            >
              <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Loan &amp; EMI Prepayment Calculator</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "cashflow"}
              onClick={() => setActiveTab("cashflow")}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] ${
                activeTab === "cashflow"
                  ? "bg-[#635BFF] text-white shadow-xs"
                  : "text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
              }`}
            >
              <BarChart3 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Small Business Cash-Flow Estimator</span>
            </button>
          </div>
        </div>

        {/* Main Calculator Card */}
        <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-8">
          {activeTab === "loan" ? (
            <LoanCalculator onOpenWhatsApp={onOpenWhatsApp} />
          ) : (
            <CashFlowCalculator onOpenWhatsApp={onOpenWhatsApp} />
          )}

          {/* Local processing privacy assurance */}
          <div className="mt-6 flex items-center justify-center gap-2 border-t border-[#E2E8F0] pt-4 text-center text-xs text-[#64748B]">
            <Lock className="h-3.5 w-3.5 shrink-0 text-[#14B8A6]" aria-hidden="true" />
            <span>
              Your demo inputs are processed locally in your browser. Nothing is
              submitted to our servers.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
