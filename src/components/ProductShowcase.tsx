import React from "react";
import { Check, ArrowRight, Play } from "lucide-react";
import {
  SHOWCASE_PRODUCTS,
  type DemoTarget,
} from "../config/productsConfig";
import { ProductPreviewIllustration } from "./ProductPreviewIllustration";

interface ProductShowcaseProps {
  onExploreDemo: (target: DemoTarget) => void;
  onRequestCustomization: (toolOption: string) => void;
}

export const ProductShowcase: React.FC<ProductShowcaseProps> = ({
  onExploreDemo,
  onRequestCustomization,
}) => {
  return (
    <section
      id="products"
      aria-labelledby="products-heading"
      className="border-b border-[#E2E8F0] bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-[#635BFF]">
            Product Catalog
          </p>
          <h2
            id="products-heading"
            className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl"
          >
            Practical Digital Tools for Everyday Business
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#64748B] sm:text-lg">
            From simple spreadsheets to custom mini-apps, get practical tools
            designed around the way your business works.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {SHOWCASE_PRODUCTS.map((product) => (
            <article
              key={product.id}
              className="group flex h-full flex-col rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
            >
              {/* Unboxed category metadata */}
              <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
                <span className="font-semibold text-[#635BFF]">
                  {product.category}
                </span>
              </div>

              <h3 className="mt-2 font-display text-lg font-bold text-[#0F172A]">
                {product.name}
              </h3>

              <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                {product.description}
              </p>

              {/* Original Product Preview */}
              <div className="mt-4">
                <ProductPreviewIllustration type={product.previewType} />
                <p className="mt-1.5 text-[10px] text-[#64748B]">
                  Illustrative preview layout — sample data
                </p>
              </div>

              {/* Intended Customer */}
              <p className="mt-3 text-xs text-[#475569]">
                <span className="font-semibold text-[#0F172A]">Best for: </span>
                {product.intendedCustomer}
              </p>

              {/* Key Features */}
              <ul className="mt-4 flex-1 space-y-2 border-t border-[#E2E8F0] pt-4">
                {product.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2 text-xs leading-relaxed text-[#475569]"
                  >
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#14B8A6]"
                      aria-hidden="true"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTAs */}
              <div className="mt-5 space-y-2 border-t border-[#E2E8F0] pt-4">
                {product.demoTarget && (
                  <button
                    type="button"
                    onClick={() => onExploreDemo(product.demoTarget!)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#14B8A6] hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
                  >
                    <Play
                      className="h-3.5 w-3.5 shrink-0 text-[#14B8A6]"
                      aria-hidden="true"
                    />
                    <span>Try Interactive Demo</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onRequestCustomization(product.enquiryToolOption)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#635BFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
                >
                  <span>Get a Custom Solution</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
