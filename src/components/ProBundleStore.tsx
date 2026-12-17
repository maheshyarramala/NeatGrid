import React from "react";
import { Check, Layers, ArrowRight, FileSpreadsheet } from "lucide-react";
import {
  PRO_STORE_PRODUCTS,
  formatAmountForCurrency,
  type StoreProduct,
} from "../config/storeConfig";
import type { CurrencyCode } from "../config/pricingConfig";
import { CurrencyToggle } from "./CurrencyToggle";
import { trackConversionEvent } from "../utils/analytics";

interface ProBundleStoreProps {
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onSelectProduct: (product: StoreProduct, currency: CurrencyCode) => void;
  onRequestCustomization: (toolOption: string) => void;
}

export const ProBundleStore: React.FC<ProBundleStoreProps> = ({
  currency,
  onCurrencyChange,
  onSelectProduct,
  onRequestCustomization,
}) => {
  const bundleProduct = PRO_STORE_PRODUCTS.find((p) => p.isBundle);
  const individualProducts = PRO_STORE_PRODUCTS.filter((p) => !p.isBundle);

  const handleBuyClick = (product: StoreProduct) => {
    trackConversionEvent("pro_product_selected", product.id);
    onSelectProduct(product, currency);
  };

  return (
    <section
      id="pro-store"
      aria-labelledby="pro-store-heading"
      className="border-b border-[#E2E8F0] bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-[#635BFF]">
            Self-Serve Pro Store · One-Time Purchase
          </p>
          <h2
            id="pro-store-heading"
            className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl"
          >
            Pro Edition Workbooks &amp; All-in-One Bundle
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#64748B] sm:text-lg">
            Outgrown the free starters? Get expanded multi-loan, GST, aging
            credit, and linked stock workbooks ready for Excel and Google Sheets
            with no monthly subscription.
          </p>

          <div className="mt-6 flex justify-center">
            <CurrencyToggle currency={currency} onChange={onCurrencyChange} />
          </div>
        </div>

        {/* Flagship Bundle Card */}
        {bundleProduct && (
          <div className="mt-12 rounded-2xl border border-[#635BFF]/40 bg-[#F8FAFC] p-6 sm:p-8 shadow-sm">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="text-[#635BFF]">{bundleProduct.category}</span>
                  <span aria-hidden="true" className="text-[#CBD5E1]">
                    ·
                  </span>
                  <span className="text-[#16A34A]">{bundleProduct.badge}</span>
                </div>

                <h3 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                  {bundleProduct.name}
                </h3>

                <p className="text-sm leading-relaxed text-[#475569] sm:text-base">
                  {bundleProduct.description}
                </p>

                <ul className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-2">
                  {bundleProduct.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs leading-relaxed text-[#0F172A] sm:text-sm"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#14B8A6]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-5">
                <div className="flex items-baseline justify-between gap-4 border-b border-[#E2E8F0] pb-4">
                  <div>
                    <p className="text-xs font-medium text-[#64748B]">
                      Complete 4-Workbook License
                    </p>
                    <div className="mt-1 flex items-baseline gap-2.5">
                      <span className="font-mono-tabular text-3xl font-bold text-[#0F172A]">
                        {formatAmountForCurrency(
                          currency === "INR"
                            ? bundleProduct.inrPrice
                            : bundleProduct.usdPrice,
                          currency
                        )}
                      </span>
                      {bundleProduct.inrCompareAt && bundleProduct.usdCompareAt && (
                        <span className="font-mono-tabular text-sm text-[#64748B] line-through">
                          {formatAmountForCurrency(
                            currency === "INR"
                              ? bundleProduct.inrCompareAt
                              : bundleProduct.usdCompareAt,
                            currency
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right text-xs font-semibold text-[#16A34A] font-mono-tabular">
                    One-time pay
                    <span className="block text-[11px] font-normal text-[#64748B]">
                      All 4 Pro sheets
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#475569]">
                  <FileSpreadsheet
                    className="h-4 w-4 shrink-0 text-[#635BFF]"
                    aria-hidden="true"
                  />
                  <span>{bundleProduct.formatLabel}</span>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => handleBuyClick(bundleProduct)}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#635BFF] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5249F5] transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
                  >
                    <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Get All-in-One Pro Bundle</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onRequestCustomization(bundleProduct.enquiryToolOption)
                    }
                    className="inline-flex w-full items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-[#64748B] hover:text-[#635BFF] transition-colors"
                  >
                    <span>Need it customized with your shop branding first?</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Individual Pro Templates Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {individualProducts.map((product) => {
            const price =
              currency === "INR" ? product.inrPrice : product.usdPrice;
            return (
              <article
                key={product.id}
                className="flex h-full flex-col rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:shadow-sm"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#64748B]">
                    {product.category}
                  </span>
                  <span className="font-semibold text-[#635BFF]">Pro Sheet</span>
                </div>

                <h3 className="mt-2 font-display text-lg font-bold text-[#0F172A]">
                  {product.name}
                </h3>

                <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                  {product.description}
                </p>

                <ul className="mt-4 flex-1 space-y-2 border-t border-[#E2E8F0] pt-4">
                  {product.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs leading-relaxed text-[#475569]"
                    >
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#14B8A6]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 border-t border-[#E2E8F0] pt-4 space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono-tabular text-2xl font-bold text-[#0F172A]">
                      {formatAmountForCurrency(price, currency)}
                    </span>
                    <span className="text-[11px] font-medium text-[#64748B]">
                      One-time · Editable
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBuyClick(product)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#635BFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
                  >
                    <span>Buy / Order Pro</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Concise Free vs Pro transparency row */}
        <div className="mt-10 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-5 py-4 text-center text-xs leading-relaxed text-[#475569]">
          <span className="font-semibold text-[#0F172A]">
            Free vs. Pro Editions:
          </span>{" "}
          Free starter templates stay permanently unlocked above for single-sheet
          needs. Pro Editions add multi-loan comparison, linked stock &amp; sales,
          aging overdue buckets, and GST/tax-ready category rollups—delivered as
          editable Excel &amp; Google Sheets files.
        </div>
      </div>
    </section>
  );
};
