import React from "react";
import { ClipboardList, Settings, CheckCircle2, ArrowRight } from "lucide-react";

interface HowItWorksProps {
  onStartProject: () => void;
}

const STEPS = [
  {
    stepNumber: "01",
    icon: ClipboardList,
    title: "Choose Your Package",
    description:
      "Pick a ready template, customized setup or custom mini-app. Fill out our short 2-minute intake form explaining what you need.",
  },
  {
    stepNumber: "02",
    icon: Settings,
    title: "We Build Your Tool",
    description:
      "We organize your workflow, build your dashboard and configure your tracking system. Standard projects are delivered within 48–72 hours.",
  },
  {
    stepNumber: "03",
    icon: CheckCircle2,
    title: "Review & Start Using",
    description:
      "Receive your completed tool, review the setup and request one included revision.",
  },
];

export const HowItWorks: React.FC<HowItWorksProps> = ({ onStartProject }) => {
  return (
    <section
      id="how-it-works"
      className="border-b border-[#E2E8F0] bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-[#635BFF]">Simple Process</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            From Messy Workflow to Simple System.
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.stepNumber}
                className="flex flex-col rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#635BFF]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono-tabular text-sm font-semibold text-[#64748B]">
                    {step.stepNumber}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-lg font-bold text-[#0F172A]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={onStartProject}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#635BFF] px-7 py-3 text-base font-semibold text-white shadow-sm hover:bg-[#5249F5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] focus-visible:ring-offset-2"
          >
            <span>Start Your Project</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};
