import React, { useState } from "react";
import { Download, Check, ArrowRight, Sparkles } from "lucide-react";
import type { ProProductId } from "../../config/storeConfig";
import { findStoreProductById } from "../../config/storeConfig";
import { trackConversionEvent } from "../../utils/analytics";

interface DemoUnlockBarProps {
  demoId: "sales" | "credit" | "inventory";
  statsSummary: string;
  csvLabel: string;
  proProductId: ProProductId;
  customToolOption: string;
  onExportCsv: () => void;
  onUnlockPro?: (productId: ProProductId, contextSummary: string) => void;
  onCustomizeDemo?: (toolOption: string) => void;
}

export const DemoUnlockBar: React.FC<DemoUnlockBarProps> = ({
  demoId,
  statsSummary,
  csvLabel,
  proProductId,
  customToolOption,
  onExportCsv,
  onUnlockPro,
  onCustomizeDemo,
}) => {
  const [exported, setExported] = useState(false);
  const proProduct = findStoreProductById(proProductId);

  const handleExport = () => {
    trackConversionEvent("demo_csv_exported", demoId);
    onExportCsv();
    setExported(true);
    window.setTimeout(() => setExported(false), 3000);
  };

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="space-y-0.5">
        <p className="text-xs font-semibold text-[#0F172A] font-mono-tabular">
          {statsSummary}
        </p>
        <p className="text-xs text-[#64748B]">
          Export your current test entries as CSV or turn this workflow into a
          permanent shop tracker.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#635BFF] transition-colors"
        >
          {exported ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
              <span className="text-[#16A34A]">Exported CSV</span>
            </>
          ) : (
            <>
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{csvLabel}</span>
            </>
          )}
        </button>

        {onUnlockPro && (
          <button
            type="button"
            onClick={() => {
              trackConversionEvent("demo_unlock_clicked", `${demoId}_pro`);
              onUnlockPro(proProductId, statsSummary);
            }}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#635BFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5249F5] transition-colors shadow-xs"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              Get {proProduct.shortName} (₹{proProduct.inrPrice})
            </span>
          </button>
        )}

        {onCustomizeDemo && (
          <button
            type="button"
            onClick={() => {
              trackConversionEvent("demo_unlock_clicked", `${demoId}_custom`);
              onCustomizeDemo(customToolOption);
            }}
            className="inline-flex min-h-[40px] items-center justify-center gap-1 whitespace-nowrap rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#0F172A] transition-colors"
          >
            <span>Customize for My Shop</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
};
