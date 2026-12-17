import React from "react";
import { ArrowRight, MessageCircle } from "lucide-react";

interface FinalCTAProps {
  onStartProject: () => void;
  onOpenWhatsApp: (message: string) => void;
}

export const FinalCTA: React.FC<FinalCTAProps> = ({
  onStartProject,
  onOpenWhatsApp,
}) => {
  return (
    <section
      aria-label="Start your project"
      className="bg-[#0F172A] py-16 text-white sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Your Business Deserves Better Tools.
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
          Tell us what&apos;s slowing you down. We&apos;ll help you turn it into
          a simple, organized system.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onStartProject}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#635BFF] px-7 py-3 text-base font-semibold text-white shadow-sm hover:bg-[#5249F5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-auto"
          >
            <span>Get a Custom Solution</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() =>
              onOpenWhatsApp(
                "Hi! I'd like to discuss my requirement for a custom business tool."
              )
            }
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-7 py-3 text-base font-semibold text-white hover:border-[#14B8A6] hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-auto"
          >
            <MessageCircle className="h-4 w-4 text-[#14B8A6]" aria-hidden="true" />
            <span>Discuss Your Requirement</span>
          </button>
        </div>

        <p className="mt-6 text-xs text-slate-400">
          No complicated software. No unnecessary features. Just tools that
          make everyday work easier.
        </p>
      </div>
    </section>
  );
};
