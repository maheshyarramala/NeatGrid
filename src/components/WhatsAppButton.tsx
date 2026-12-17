import React from "react";
import { MessageCircle } from "lucide-react";

interface WhatsAppButtonProps {
  onClick: () => void;
}

export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({ onClick }) => {
  return (
    <div className="fixed bottom-4 right-4 z-30 sm:bottom-6 sm:right-6">
      <button
        type="button"
        onClick={onClick}
        aria-label="Chat with us on WhatsApp"
        className="group inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#0F172A] px-4 py-3 text-sm font-semibold text-white shadow-lg ring-1 ring-white/15 hover:bg-[#1E293B] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] focus-visible:ring-offset-2"
      >
        <MessageCircle
          className="h-5 w-5 text-[#14B8A6] transition-transform duration-150 group-hover:scale-105"
          aria-hidden="true"
        />
        <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
      </button>
    </div>
  );
};
