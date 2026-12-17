import React from "react";
import { FileSpreadsheet, Layers, Smartphone, RefreshCw } from "lucide-react";

const TRUST_POINTS = [
  {
    icon: FileSpreadsheet,
    title: "Google Sheets & Notion Ready",
    detail: "Works on free plans with zero complex installation.",
  },
  {
    icon: Layers,
    title: "Built for Everyday Workflows",
    detail: "Designed for shop owners, freelancers, creators & agencies.",
  },
  {
    icon: Smartphone,
    title: "Desktop & Mobile Friendly",
    detail: "Clean layouts readable at your desk or on your phone.",
  },
  {
    icon: RefreshCw,
    title: "One Revision Round Included",
    detail: "Review your delivered setup and request adjustments.",
  },
];

export const TrustIndicators: React.FC = () => {
  return (
    <section
      aria-label="Key product guarantees"
      className="border-b border-[#E2E8F0] bg-white py-8 sm:py-10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_POINTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#635BFF]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-sm font-semibold text-[#0F172A]">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                    {item.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
