import React from "react";
import { ArrowRight, MessageCircle } from "lucide-react";
import { SITE_CONFIG } from "../config/siteConfig";

interface CustomSetupCTAProps {
  onStartProject: () => void;
  onOpenWhatsApp: (message: string) => void;
}

export const CustomSetupCTA: React.FC<CustomSetupCTAProps> = ({
  onStartProject,
  onOpenWhatsApp,
}) => {
  return (
    <div className="mx-auto mt-10 max-w-4xl rounded-2xl border border-[#E2E8F0] bg-[#0F172A] p-6 text-center text-white sm:p-10">
      <h3 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
        Want a Tool That Fits Your Business Perfectly?
      </h3>
      <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
        Tell us how you currently manage your business. We&apos;ll help you turn
        scattered records into a simple, organized system.
      </p>

      <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onStartProject}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#635BFF] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#5249F5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-auto"
        >
          <span>Get a Custom Solution</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onOpenWhatsApp(SITE_CONFIG.whatsappDefaultMessage)}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-6 py-3 text-sm font-semibold text-white hover:border-[#14B8A6] hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-auto"
        >
          <MessageCircle
            className="h-4 w-4 shrink-0 text-[#14B8A6]"
            aria-hidden="true"
          />
          <span>Discuss Your Requirement</span>
        </button>
      </div>
    </div>
  );
};
