import React, { useState, useEffect } from "react";
import {
  X,
  Check,
  Copy,
  MessageCircle,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import {
  CUSTOM_BRANDING_ADDON,
  PRO_STORE_PRODUCTS,
  buildProOrderWhatsAppMessage,
  formatAmountForCurrency,
  type StoreProduct,
} from "../config/storeConfig";
import type { CurrencyCode } from "../config/pricingConfig";
import {
  getProductCheckoutUrl,
  getConfiguredUpiId,
  SITE_CONFIG,
} from "../config/siteConfig";
import { getWhatsAppUrl } from "../utils/whatsapp";
import { trackConversionEvent } from "../utils/analytics";

interface ProCheckoutModalProps {
  product: StoreProduct | null;
  currency: CurrencyCode;
  demoContext?: string;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onClose: () => void;
  onSwitchToCustomEnquiry: (toolOption: string) => void;
}

const SHEET_FORMATS = [
  "Both Excel (.xlsx) & Google Sheets",
  "Google Sheets Ready",
  "Microsoft Excel (.xlsx)",
] as const;

export const ProCheckoutModal: React.FC<ProCheckoutModalProps> = ({
  product,
  currency,
  demoContext,
  onCurrencyChange,
  onClose,
  onSwitchToCustomEnquiry,
}) => {
  const [selectedProductId, setSelectedProductId] = useState<string>(
    product?.id ?? PRO_STORE_PRODUCTS[0].id
  );
  const [includeAddon, setIncludeAddon] = useState(false);
  const [sheetPreference, setSheetPreference] = useState<string>(
    SHEET_FORMATS[0]
  );
  const [businessName, setBusinessName] = useState("");
  const [copiedOrder, setCopiedOrder] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedProductId(product.id);
      setIncludeAddon(false);
      setCopiedOrder(false);
      setCopiedUpi(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const activeProduct =
    PRO_STORE_PRODUCTS.find((p) => p.id === selectedProductId) ?? product;

  const basePrice =
    currency === "INR" ? activeProduct.inrPrice : activeProduct.usdPrice;
  const addonPrice = includeAddon
    ? currency === "INR"
      ? CUSTOM_BRANDING_ADDON.inrPrice
      : CUSTOM_BRANDING_ADDON.usdPrice
    : 0;
  const totalPrice = basePrice + addonPrice;

  const directCheckoutUrl = includeAddon
    ? null
    : getProductCheckoutUrl(
        currency,
        currency === "INR"
          ? activeProduct.paymentUrlIndia
          : activeProduct.paymentUrlInternational,
        activeProduct.isBundle
      );

  const upiId = currency === "INR" ? getConfiguredUpiId() : null;

  const orderMessage = buildProOrderWhatsAppMessage({
    product: activeProduct,
    currency,
    includeCustomAddon: includeAddon,
    sheetPreference,
    businessName,
    demoContext,
  });

  const whatsappUrl = getWhatsAppUrl(orderMessage);

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(orderMessage);
      setCopiedOrder(true);
      trackConversionEvent("pro_checkout_action", `copy_${activeProduct.id}`);
      window.setTimeout(() => setCopiedOrder(false), 2500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleCopyUpi = async () => {
    if (!upiId) return;
    try {
      await navigator.clipboard.writeText(upiId);
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 2500);
    } catch {
      // Ignore
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pro-checkout-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-xl flex-col rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] px-6 py-4">
          <div>
            <p className="text-xs font-semibold text-[#635BFF]">
              {SITE_CONFIG.businessName} Pro Store · Order Summary
            </p>
            <h3
              id="pro-checkout-title"
              className="mt-0.5 font-display text-lg font-bold text-[#0F172A] sm:text-xl"
            >
              {activeProduct.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order modal"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Switch between Individual & Bundle cleanly */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
            <div className="space-y-0.5">
              <label
                htmlFor="checkout-product-select"
                className="block text-[11px] font-medium text-[#64748B]"
              >
                Selected Edition
              </label>
              <select
                id="checkout-product-select"
                value={activeProduct.id}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] focus:border-[#635BFF] focus:outline-none"
              >
                {PRO_STORE_PRODUCTS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.shortName} (
                    {formatAmountForCurrency(
                      currency === "INR" ? item.inrPrice : item.usdPrice,
                      currency
                    )}
                    )
                  </option>
                ))}
              </select>
            </div>

            <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-white p-0.5">
              {(["INR", "USD"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onCurrencyChange(code)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    currency === code
                      ? "bg-[#0F172A] text-white"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  {code === "INR" ? "INR (₹)" : "USD ($)"}
                </button>
              ))}
            </div>
          </div>

          {demoContext && (
            <div className="rounded-xl border border-[#14B8A6]/30 bg-[#14B8A6]/[0.06] px-3.5 py-2.5 text-xs text-[#0F172A]">
              <span className="font-semibold text-[#0F766E]">
                Included from your live test:{" "}
              </span>
              {demoContext}
            </div>
          )}

          {/* Optional Done-For-You Branding Add-On */}
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3.5 transition-colors hover:border-[#635BFF]/50">
            <input
              type="checkbox"
              checked={includeAddon}
              onChange={(e) => setIncludeAddon(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-[#CBD5E1] text-[#635BFF] focus:ring-[#635BFF]"
            />
            <div className="flex-1 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#0F172A]">
                  {CUSTOM_BRANDING_ADDON.title}
                </span>
                <span className="font-mono-tabular font-bold text-[#635BFF] shrink-0">
                  +
                  {formatAmountForCurrency(
                    currency === "INR"
                      ? CUSTOM_BRANDING_ADDON.inrPrice
                      : CUSTOM_BRANDING_ADDON.usdPrice,
                    currency
                  )}
                </span>
              </div>
              <p className="text-[#64748B] leading-relaxed">
                {CUSTOM_BRANDING_ADDON.description}
              </p>
            </div>
          </label>

          {/* Format + Optional Business Name */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="checkout-format-select"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Preferred File Format
              </label>
              <select
                id="checkout-format-select"
                value={sheetPreference}
                onChange={(e) => setSheetPreference(e.target.value)}
                className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs text-[#0F172A] focus:border-[#635BFF] focus:outline-none"
              >
                {SHEET_FORMATS.map((fmt) => (
                  <option key={fmt} value={fmt}>
                    {fmt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="checkout-business-name"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Shop / Business Name{" "}
                <span className="text-[#64748B] font-normal">(optional)</span>
              </label>
              <input
                id="checkout-business-name"
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Sharma Traders"
                className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs text-[#0F172A] focus:border-[#635BFF] focus:outline-none"
              />
            </div>
          </div>

          {/* Itemized Total Box */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between text-[#475569]">
              <span>{activeProduct.shortName}</span>
              <span className="font-mono-tabular font-semibold text-[#0F172A]">
                {formatAmountForCurrency(basePrice, currency)}
              </span>
            </div>
            {includeAddon && (
              <div className="flex items-center justify-between text-[#475569]">
                <span>Custom Branding &amp; Category Setup</span>
                <span className="font-mono-tabular font-semibold text-[#0F172A]">
                  {formatAmountForCurrency(addonPrice, currency)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-2 text-sm font-bold text-[#0F172A]">
              <span>Total One-Time Payment</span>
              <span className="font-mono-tabular text-lg text-[#635BFF]">
                {formatAmountForCurrency(totalPrice, currency)}
              </span>
            </div>
          </div>

          {/* Optional Configured UPI Display */}
          {upiId && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-xs">
              <div>
                <span className="text-[#64748B]">Direct UPI ID: </span>
                <span className="font-mono-tabular font-semibold text-[#0F172A]">
                  {upiId}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyUpi}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] hover:border-[#635BFF]"
              >
                {copiedUpi ? (
                  <>
                    <Check className="h-3 w-3 text-[#16A34A]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy UPI</span>
                  </>
                )}
              </button>
            </div>
          )}

          <p className="flex items-start gap-2 text-[11px] leading-relaxed text-[#64748B]">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-[#14B8A6]"
              aria-hidden="true"
            />
            <span>
              Your order opens directly via{" "}
              {directCheckoutUrl
                ? "our configured payment page"
                : "WhatsApp with your itemized order summary"}
              . No card numbers or personal records are stored on this website.
            </span>
          </p>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col gap-2.5 border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4 rounded-b-2xl">
          <div className="flex flex-col gap-2.5 sm:flex-row">
            {directCheckoutUrl ? (
              <a
                href={directCheckoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackConversionEvent(
                    "pro_checkout_action",
                    `pay_${activeProduct.id}`
                  )
                }
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#635BFF] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5249F5] transition-colors"
              >
                <span>
                  Pay {formatAmountForCurrency(totalPrice, currency)} Now
                </span>
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            ) : (
              whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackConversionEvent(
                      "pro_checkout_action",
                      `whatsapp_${activeProduct.id}`
                    )
                  }
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#15803D] transition-colors"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Complete Order on WhatsApp (
                    {formatAmountForCurrency(totalPrice, currency)})
                  </span>
                </a>
              )
            )}

            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-xs font-semibold text-[#0F172A] hover:border-[#635BFF] transition-colors"
            >
              {copiedOrder ? (
                <>
                  <Check className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                  <span>Copied Order</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy Summary</span>
                </>
              )}
            </button>
          </div>

          {directCheckoutUrl && whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackConversionEvent(
                  "pro_checkout_action",
                  `whatsapp_assist_${activeProduct.id}`
                )
              }
              className="text-center text-xs font-medium text-[#64748B] hover:text-[#0F172A] transition-colors py-0.5"
            >
              Or order via WhatsApp before paying →
            </a>
          )}

          {!includeAddon && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSwitchToCustomEnquiry(activeProduct.enquiryToolOption);
              }}
              className="text-center text-[11px] font-medium text-[#635BFF] hover:underline py-0.5"
            >
              Need a full custom mini-app instead? Request scope on Custom
              Enquiry Form
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
