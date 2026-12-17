import React from "react";
import { ShieldCheck, Clock, Sliders, Lock, MessageCircle, Layers, CheckCircle2 } from "lucide-react";

const TRANSPARENCY_POINTS = [
  {
    icon: Sliders,
    title: "Built for Real Workflows",
    detail:
      "Practical spreadsheets and lightweight mini-apps designed around shops, freelancers, and small service teams.",
  },
  {
    icon: Layers,
    title: "Clear Scope Before Starting",
    detail:
      "Features, categories, and total package range are confirmed clearly in writing before any build starts.",
  },
  {
    icon: Clock,
    title: "Fast 48–72 Hour Turnaround",
    detail:
      "Standard customized trackers are delivered in 48–72 hours after requirements and sample structures are confirmed.",
  },
  {
    icon: Lock,
    title: "Privacy-Conscious Browser Demos",
    detail:
      "Interactive demos and calculators run directly inside your browser using sample data—no server uploads.",
  },
  {
    icon: CheckCircle2,
    title: "Honest Deliverables",
    detail:
      "No exaggerated promises, inflated stats, or unnecessary recurring software fees for spreadsheet tools.",
  },
  {
    icon: MessageCircle,
    title: "Direct WhatsApp Communication",
    detail:
      "Discuss your exact workflow directly before committing, and download free starter templates with zero signup.",
  },
];

export const TrustTransparencySection: React.FC = () => {
  return (
    <section
      id="trust-transparency"
      aria-labelledby="trust-transparency-heading"
      className="border-b border-[#E2E8F0] bg-[#F8FAFC] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#635BFF]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Clear Expectations</span>
          </div>
          <h2
            id="trust-transparency-heading"
            className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl"
          >
            Built With Practical Simplicity and Transparency
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#64748B] sm:text-base">
            Know exactly what you get, how your demo entries are handled, and
            how custom setup works before sending an enquiry.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TRANSPARENCY_POINTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-2xl border border-[#E2E8F0] bg-white p-5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#635BFF]/[0.08] text-[#635BFF]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#0F172A]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569] sm:text-sm">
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
