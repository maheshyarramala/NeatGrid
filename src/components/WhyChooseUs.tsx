import React from "react";
import { Wallet, Workflow, Sparkles, GitBranch } from "lucide-react";

const BENEFITS = [
  {
    icon: Wallet,
    title: "Affordable by Design",
    description:
      "Get practical business tools without the cost of enterprise software or expensive custom development.",
  },
  {
    icon: Workflow,
    title: "Built Around Your Workflow",
    description:
      "We adapt the tool to your business rather than forcing you into a complicated generic system.",
  },
  {
    icon: Sparkles,
    title: "Easy to Use",
    description:
      "Simple dashboards, understandable inputs and organized information.",
  },
  {
    icon: GitBranch,
    title: "Flexible & Practical",
    description:
      "Start with a spreadsheet or template and move toward a lightweight mini-app when your needs grow.",
  },
];

export const WhyChooseUs: React.FC = () => {
  return (
    <section
      id="why-choose-us"
      className="border-b border-[#E2E8F0] bg-[#F8FAFC] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-[#14B8A6]">
            Practical Approach
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Why Pay for Expensive Software You Don&apos;t Need?
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <div
                key={benefit.title}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#635BFF]/10 text-[#635BFF]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-[#0F172A]">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
