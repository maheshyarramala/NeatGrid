import React from "react";
import { Check, MessageCircle, ExternalLink } from "lucide-react";
import type { CurrencyCode, PricingPackage } from "../config/pricingConfig";
import { getPackagePriceDisplay } from "../utils/currency";
import { getConfiguredPaymentUrl } from "../config/siteConfig";
import { trackConversionEvent } from "../utils/analytics";

interface PricingCardProps {
  pkg: PricingPackage;
  currency: CurrencyCode;
  onOpenWhatsApp: (message: string) => void;
}

export const PricingCard: React.FC<PricingCardProps> = ({
  pkg,
  currency,
  onOpenWhatsApp,
}) => {
  const priceText = getPackagePriceDisplay(pkg, currency);
  const paymentUrl = getConfiguredPaymentUrl(currency);

  return (
    <article
      className={`flex h-full flex-col rounded-2xl border bg-white p-6 transition-all duration-200 ${
        pkg.featured
          ? "border-[#635BFF] ring-1 ring-[#635BFF]/20 shadow-md"
          : "border-[#E2E8F0] hover:border-slate-300 hover:shadow-sm"
      }`}
    >
      {/* Top Kicker Row */}
      <div className="flex items-center justify-between gap-2 min-h-[20px]">
        <span className="text-xs font-medium text-[#64748B]">
          {pkg.audience}
        </span>
        {pkg.badge && (
          <span className="text-xs font-bold tracking-tight text-[#635BFF]">
            {pkg.badge}
          </span>
        )}
      </div>

      {/* Package Title */}
      <h3 className="mt-2 font-display text-xl font-bold text-[#0F172A]">
        {pkg.name}
      </h3>

      {/* Price & Billing Cadence */}
      <div className="mt-4">
        <p className="font-mono-tabular text-2xl font-bold tracking-tight text-[#0F172A]">
          {priceText}
        </p>
        <p className="mt-1 text-xs font-medium text-[#64748B]">
          {pkg.billingLabel}
        </p>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-[#475569]">
        {pkg.description}
      </p>

      {/* Feature List */}
      <ul className="mt-5 flex-1 space-y-2.5 border-t border-[#E2E8F0] pt-5">
        {pkg.features.map((feature) => (
          <li
            key={feature}
            className="flex items-start gap-2.5 text-sm text-[#475569]"
          >
            <Check
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                pkg.featured ? "text-[#635BFF]" : "text-[#14B8A6]"
              }`}
              aria-hidden="true"
            />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      {/* Action Buttons */}
      <div className="mt-6 space-y-2 pt-2">
        <button
          type="button"
          onClick={() => {
            trackConversionEvent("pricing_option_selected", pkg.id);
            onOpenWhatsApp(pkg.whatsappMessage);
          }}
          className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] ${
            pkg.featured
              ? "bg-[#635BFF] text-white hover:bg-[#5249F5] shadow-xs"
              : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-[#0F172A] hover:bg-[#0F172A] hover:text-white"
          }`}
        >
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{pkg.ctaLabel}</span>
        </button>

        {paymentUrl && (
          <a
            href={paymentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-medium text-[#475569] hover:text-[#0F172A] hover:border-slate-300 transition-colors"
          >
            <span>Proceed to Payment Link</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
};
