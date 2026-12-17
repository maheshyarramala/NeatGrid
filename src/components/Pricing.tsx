import React, { useState } from "react";
import { PRICING_PACKAGES, type CurrencyCode } from "../config/pricingConfig";
import { getDefaultCurrency } from "../utils/currency";
import { CurrencyToggle } from "./CurrencyToggle";
import { PricingCard } from "./PricingCard";

interface PricingProps {
  currency?: CurrencyCode;
  onCurrencyChange?: (currency: CurrencyCode) => void;
  onOpenWhatsApp: (message: string) => void;
}

export const Pricing: React.FC<PricingProps> = ({
  currency: controlledCurrency,
  onCurrencyChange,
  onOpenWhatsApp,
}) => {
  const [localCurrency, setLocalCurrency] = useState<CurrencyCode>(getDefaultCurrency);
  const currency = controlledCurrency ?? localCurrency;
  const setCurrency = onCurrencyChange ?? setLocalCurrency;

  return (
    <section
      id="pricing"
      className="border-b border-[#E2E8F0] bg-[#F8FAFC] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-[#635BFF]">
            Transparent Packages
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Simple Pricing. No Surprise Costs.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#64748B] sm:text-lg">
            Start small or get a fully customized solution. Pay once for the
            setup unless you choose ongoing support.
          </p>

          <div className="mt-6 flex justify-center">
            <CurrencyToggle currency={currency} onChange={setCurrency} />
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {PRICING_PACKAGES.map((pkg) => (
            <PricingCard
              key={pkg.id}
              pkg={pkg}
              currency={currency}
              onOpenWhatsApp={onOpenWhatsApp}
            />
          ))}
        </div>

        <p className="mt-8 text-center text-xs leading-relaxed text-[#64748B]">
          Final pricing depends on the features and customization required. We
          confirm the scope and price before starting.{" "}
          <a
            href="#pro-store"
            className="font-semibold text-[#635BFF] hover:underline whitespace-nowrap"
          >
            Browse Ready Pro Workbooks &amp; All-in-One Bundle →
          </a>
        </p>
      </div>
    </section>
  );
};
