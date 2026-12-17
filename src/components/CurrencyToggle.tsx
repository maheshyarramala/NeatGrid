import React from "react";
import type { CurrencyCode } from "../config/pricingConfig";

interface CurrencyToggleProps {
  currency: CurrencyCode;
  onChange: (currency: CurrencyCode) => void;
}

export const CurrencyToggle: React.FC<CurrencyToggleProps> = ({
  currency,
  onChange,
}) => {
  return (
    <div
      role="group"
      aria-label="Select pricing currency"
      className="inline-flex items-center rounded-xl border border-[#E2E8F0] bg-white p-1 shadow-2xs"
    >
      <button
        type="button"
        onClick={() => onChange("INR")}
        aria-pressed={currency === "INR"}
        className={`min-h-[38px] rounded-lg px-4 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] ${
          currency === "INR"
            ? "bg-[#0F172A] text-white"
            : "text-[#64748B] hover:text-[#0F172A]"
        }`}
      >
        INR ₹
      </button>
      <button
        type="button"
        onClick={() => onChange("USD")}
        aria-pressed={currency === "USD"}
        className={`min-h-[38px] rounded-lg px-4 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] ${
          currency === "USD"
            ? "bg-[#0F172A] text-white"
            : "text-[#64748B] hover:text-[#0F172A]"
        }`}
      >
        USD $
      </button>
    </div>
  );
};
