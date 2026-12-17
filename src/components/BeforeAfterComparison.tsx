import React from "react";
import { ArrowRight, XCircle, CheckCircle2 } from "lucide-react";
import { BEFORE_AFTER_COMPARISONS } from "../config/productsConfig";

export const BeforeAfterComparison: React.FC = () => {
  return (
    <section
      id="before-after"
      aria-labelledby="before-after-heading"
      className="border-b border-[#E2E8F0] bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-[#635BFF]">
            Workflow Comparison
          </p>
          <h2
            id="before-after-heading"
            className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl"
          >
            Replace Messy Workflows With Simple Digital Tools
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#64748B] sm:text-lg">
            See how everyday manual record-keeping translates into structured
            dashboards your team can maintain in minutes.
          </p>
          <p className="mt-2 text-xs font-medium text-[#64748B]">
            Illustrative examples — not actual customer case studies.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {BEFORE_AFTER_COMPARISONS.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6"
            >
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                {item.title}
              </h3>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Before */}
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                    <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Before · Manual Workflow</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[#0F172A]">
                    {item.oldWorkflow}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                    {item.problem}
                  </p>
                </div>

                {/* After */}
                <div className="rounded-xl border border-[#14B8A6]/40 bg-white p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>After · Structured Tool</span>
                  </div>
                  <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-[#0F172A]">
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 text-[#635BFF]"
                      aria-hidden="true"
                    />
                    <span>{item.improvedWorkflow}</span>
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                    {item.benefit}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
