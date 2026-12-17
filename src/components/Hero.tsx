import React from "react";
import { ArrowRight, MessageCircle, Clock, ShieldCheck, Sliders, Play } from "lucide-react";
import { DashboardPreview } from "./DashboardPreview";
import { trackConversionEvent } from "../utils/analytics";

interface HeroProps {
  onOpenWhatsApp: (message: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenWhatsApp }) => {
  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-[#E2E8F0] bg-[#F8FAFC] pt-6 pb-10 sm:pt-7 sm:pb-12 lg:pt-8 lg:pb-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Copy Column */}
          <div className="lg:col-span-6">
            <p className="text-sm font-semibold tracking-tight text-[#635BFF]">
              Simple tools without expensive software
            </p>

            <h1 className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl lg:text-[3rem] lg:leading-[1.12]">
              Stop Managing Your Business With Messy Spreadsheets.
            </h1>

            <p className="mt-3.5 text-base leading-relaxed text-[#475569] sm:text-lg max-w-xl">
              Custom Google Sheets, Notion dashboards, trackers and lightweight
              mini-apps for small businesses, freelancers and creators.
              Affordable, easy to use, and delivered in 48–72 hours.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#custom-enquiry"
                onClick={() =>
                  trackConversionEvent("hero_cta_clicked", "custom_solution")
                }
                className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#635BFF] px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-[#5249F5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] focus-visible:ring-offset-2"
              >
                <span>Get a Custom Solution</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="#product-demos"
                onClick={() =>
                  trackConversionEvent("hero_cta_clicked", "interactive_demo")
                }
                className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#E2E8F0] bg-white px-6 py-3 text-base font-semibold text-[#0F172A] hover:border-[#635BFF] hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
              >
                <Play className="h-4 w-4 text-[#14B8A6]" aria-hidden="true" />
                <span>Try Interactive Demo</span>
              </a>
            </div>

            <div className="mt-3">
              <button
                type="button"
                onClick={() => {
                  trackConversionEvent("hero_cta_clicked", "whatsapp");
                  onOpenWhatsApp(
                    "Hi! I would like to discuss my requirement for a custom business tool."
                  );
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-[#14B8A6]" aria-hidden="true" />
                <span>Discuss Your Requirement on WhatsApp</span>
              </button>
            </div>

            {/* Three compact trust indicators below CTA */}
            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#E2E8F0] pt-5 sm:grid-cols-3">
              <div className="flex items-center gap-2 text-sm text-[#475569]">
                <Clock className="h-4 w-4 shrink-0 text-[#635BFF]" aria-hidden="true" />
                <span>Delivery in 48–72 Hours</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-[#475569]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
                <span>Affordable One-Time Pricing</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-[#475569]">
                <Sliders className="h-4 w-4 shrink-0 text-[#14B8A6]" aria-hidden="true" />
                <span>Customized for Your Workflow</span>
              </div>
            </div>
          </div>

          {/* Right Dashboard Mockup Column */}
          <div className="lg:col-span-6">
            <DashboardPreview />
          </div>
        </div>
      </div>
    </section>
  );
};
