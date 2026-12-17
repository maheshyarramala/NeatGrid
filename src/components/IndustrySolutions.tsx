import React from "react";
import { ArrowRight, Check, AlertCircle } from "lucide-react";
import { INDUSTRY_SOLUTIONS } from "../config/productsConfig";

interface IndustrySolutionsProps {
  onSelectIndustrySolution: (toolOption: string) => void;
}

export const IndustrySolutions: React.FC<IndustrySolutionsProps> = ({
  onSelectIndustrySolution,
}) => {
  return (
    <section
      id="solutions"
      aria-labelledby="solutions-heading"
      className="border-b border-[#E2E8F0] bg-[#F8FAFC] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-[#14B8A6]">
            Industry Solutions
          </p>
          <h2
            id="solutions-heading"
            className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl"
          >
            Solutions Built Around Your Business
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#64748B] sm:text-lg">
            Choose a setup matched to how your team works every day, then
            customize it to fit your exact routine.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {INDUSTRY_SOLUTIONS.map((item) => (
            <article
              key={item.id}
              className="flex h-full flex-col rounded-2xl border border-[#E2E8F0] bg-white p-6 transition-colors hover:border-slate-300"
            >
              <h3 className="font-display text-xl font-bold text-[#0F172A]">
                {item.segment}
              </h3>

              <div className="mt-5 grid grid-cols-1 gap-5 border-t border-[#E2E8F0] pt-5 sm:grid-cols-2 flex-1">
                <div>
                  <p className="text-xs font-semibold text-[#64748B]">
                    Common Friction
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {item.problems.map((problem) => (
                      <li
                        key={problem}
                        className="flex items-start gap-2 text-sm text-[#475569]"
                      >
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                          aria-hidden="true"
                        />
                        <span>{problem}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#635BFF]">
                    Recommended Tools
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {item.solutions.map((solution) => (
                      <li
                        key={solution}
                        className="flex items-start gap-2 text-sm text-[#0F172A] font-medium"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#14B8A6]"
                          aria-hidden="true"
                        />
                        <span>{solution}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 border-t border-[#E2E8F0] pt-4">
                <button
                  type="button"
                  onClick={() => onSelectIndustrySolution(item.enquiryToolOption)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:border-[#635BFF] hover:bg-[#635BFF] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] sm:w-auto"
                >
                  <span>{item.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
