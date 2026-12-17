import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Check,
  ChevronDown,
  Download,
  FileSpreadsheet,
  MessageCircle,
  Play,
} from "lucide-react";
import type { SeoLandingPageData } from "../config/landingPagesConfig";
import { SEO_LANDING_PAGES } from "../config/landingPagesConfig";
import type { DemoTarget } from "../config/productsConfig";
import { PRICING_PACKAGES, type CurrencyCode } from "../config/pricingConfig";
import { FREE_TEMPLATES } from "../config/templatesConfig";
import { RESOURCE_ARTICLES } from "../config/resourcesConfig";
import { getDefaultCurrency } from "../utils/currency";
import { trackConversionEvent } from "../utils/analytics";
import { ProductPreviewIllustration } from "./ProductPreviewIllustration";
import { CurrencyToggle } from "./CurrencyToggle";
import { PricingCard } from "./PricingCard";

interface SolutionLandingPageProps {
  page: SeoLandingPageData;
  onNavigate: (path: string, hash?: string) => void;
  onExploreDemo: (target: DemoTarget) => void;
  onRequestCustomization: (toolOption: string) => void;
  onOpenWhatsApp: (message: string) => void;
}

export const SolutionLandingPage: React.FC<SolutionLandingPageProps> = ({
  page,
  onNavigate,
  onExploreDemo,
  onRequestCustomization,
  onOpenWhatsApp,
}) => {
  const [currency, setCurrency] = useState<CurrencyCode>(getDefaultCurrency);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [templateDownloaded, setTemplateDownloaded] = useState(false);

  const relatedTemplate = page.relatedTemplateId
    ? FREE_TEMPLATES.find((t) => t.id === page.relatedTemplateId)
    : undefined;

  const recommendedPackages = PRICING_PACKAGES.filter((pkg) =>
    page.recommendedPackageIds.includes(pkg.id)
  );

  const relatedArticles = RESOURCE_ARTICLES.filter(
    (art) => art.relatedSolutionPath === page.path
  );

  const otherSolutions = SEO_LANDING_PAGES.filter(
    (item) => item.path !== page.path
  ).slice(0, 4);

  const handleSpaLink = (
    event: React.MouseEvent<HTMLAnchorElement>,
    targetPath: string,
    hash?: string
  ) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    onNavigate(targetPath, hash);
  };

  return (
    <div className="bg-[#F8FAFC]">
      {/* Breadcrumb & Hero */}
      <section className="border-b border-[#E2E8F0] bg-[#F8FAFC] pt-8 pb-14 sm:pt-12 sm:pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#64748B]"
          >
            <a
              href="/"
              onClick={(e) => handleSpaLink(e, "/")}
              className="inline-flex items-center gap-1 font-medium text-[#475569] hover:text-[#635BFF] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Home</span>
            </a>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-[#0F172A]">{page.eyebrow}</span>
          </nav>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-sm font-semibold text-[#635BFF]">
                {page.eyebrow}
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.14]">
                {page.h1}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#475569] sm:text-lg">
                {page.lead}
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <button
                  type="button"
                  onClick={() => onRequestCustomization(page.enquiryToolOption)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#635BFF] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#5249F5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
                >
                  <span>Get a Custom Solution</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                {page.demoTarget && (
                  <button
                    type="button"
                    onClick={() => onExploreDemo(page.demoTarget!)}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#E2E8F0] bg-white px-5 py-3 text-sm font-semibold text-[#0F172A] hover:border-[#635BFF] transition-colors"
                  >
                    <Play
                      className="h-4 w-4 text-[#14B8A6]"
                      aria-hidden="true"
                    />
                    <span>Try Interactive Demo</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onOpenWhatsApp(page.whatsappMessage)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#E2E8F0] bg-white px-5 py-3 text-sm font-semibold text-[#0F172A] hover:border-[#14B8A6] transition-colors"
                >
                  <MessageCircle
                    className="h-4 w-4 text-[#14B8A6]"
                    aria-hidden="true"
                  />
                  <span>Discuss Your Requirement</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
                <p className="mb-3 text-xs font-semibold text-[#64748B]">
                  Illustrative Product Structure
                </p>
                <ProductPreviewIllustration type={page.previewType} />
                <p className="mt-3 text-[11px] text-[#64748B]">
                  Sample workflow preview — customized fields, formulas, and
                  labels are tailored around your business.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Problem & Practical Solution */}
      <section className="border-b border-[#E2E8F0] bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold text-[#0F172A]">
                {page.problemTitle}
              </h2>
              <ul className="mt-5 space-y-3.5">
                {page.problems.map((problem) => (
                  <li
                    key={problem}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[#475569]"
                  >
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                      aria-hidden="true"
                    />
                    <span>{problem}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#635BFF]/20 bg-[#635BFF]/[0.03] p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold text-[#0F172A]">
                {page.solutionTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
                {page.solutionSummary}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 border-t border-[#E2E8F0] pt-5">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#635BFF]">
                    Key Features
                  </h3>
                  <ul className="mt-2.5 space-y-2">
                    {page.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[#0F172A]"
                      >
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#635BFF]"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#14B8A6]">
                    Practical Benefits
                  </h3>
                  <ul className="mt-2.5 space-y-2">
                    {page.benefits.map((benefit) => (
                      <li
                        key={benefit}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[#0F172A]"
                      >
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#14B8A6]"
                          aria-hidden="true"
                        />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Related Free Starter Template Banner */}
          {relatedTemplate && (
            <div className="mt-10 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:p-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-1.5 max-w-2xl">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
                  <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                  <span>Free Starter Template Included</span>
                </p>
                <h2 className="font-display text-xl font-bold text-[#0F172A]">
                  Try the Free {relatedTemplate.title} Before Customizing
                </h2>
                <p className="text-sm text-[#475569]">
                  {relatedTemplate.problemSolved} Direct .xlsx download—no
                  signup or email needed.
                </p>
                {templateDownloaded && (
                  <p className="text-xs font-semibold text-[#15803D]">
                    Download started. When you want custom fields or alerts, use
                    &ldquo;Get a Custom Solution&rdquo; above.
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-2.5 sm:flex-row shrink-0">
                <a
                  href={relatedTemplate.filePath}
                  download={relatedTemplate.filename}
                  onClick={() => {
                    trackConversionEvent(
                      "free_template_downloaded",
                      relatedTemplate.id
                    );
                    setTemplateDownloaded(true);
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#0F172A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#635BFF] transition-colors"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download Free Template</span>
                </a>
                <a
                  href="/#free-templates"
                  onClick={(e) => handleSpaLink(e, "/", "free-templates")}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-xs font-semibold text-[#0F172A] hover:border-slate-300 transition-colors"
                >
                  View All Free Templates
                </a>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Recommended Pricing Guidance */}
      <section className="border-b border-[#E2E8F0] bg-[#F8FAFC] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold text-[#635BFF]">
                Pricing Guidance
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
                Typical Packages for This Solution
              </h2>
              <p className="mt-1.5 text-sm text-[#64748B]">
                Final pricing depends on your required categories, tabs, and
                workflow details—confirmed upfront before work begins.
              </p>
            </div>
            <CurrencyToggle currency={currency} onChange={setCurrency} />
          </div>

          <div
            className={`mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 ${
              recommendedPackages.length >= 3 ? "lg:grid-cols-3" : ""
            }`}
          >
            {recommendedPackages.map((pkg) => (
              <PricingCard
                key={pkg.id}
                pkg={pkg}
                currency={currency}
                onOpenWhatsApp={onOpenWhatsApp}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Route-Specific FAQ & Related Guides */}
      <section className="border-b border-[#E2E8F0] bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0F172A]">
              Common Questions About {page.eyebrow}
            </h2>
            <div className="mt-6 divide-y divide-[#E2E8F0] rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
              {page.faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={faq.question}
                    className={isOpen ? "bg-[#F8FAFC]/80" : "bg-white"}
                  >
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-sm sm:text-base font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform ${
                            isOpen ? "rotate-180 text-[#635BFF]" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm leading-relaxed text-[#475569]">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {relatedArticles.length > 0 && (
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6">
              <h2 className="font-display text-lg font-bold text-[#0F172A]">
                Related Practical Guides
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {relatedArticles.map((art) => (
                  <a
                    key={art.slug}
                    href={art.path}
                    onClick={(e) => handleSpaLink(e, art.path)}
                    className="flex flex-col items-start rounded-xl border border-[#E2E8F0] bg-white p-4 text-left hover:border-[#635BFF] transition-colors"
                  >
                    <span className="text-[11px] font-semibold text-[#635BFF]">
                      {art.category}
                    </span>
                    <span className="mt-1 font-display text-sm font-bold text-[#0F172A]">
                      {art.title}
                    </span>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#635BFF]">
                      Read Guide
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Internal Links to Other Solutions */}
          <div className="border-t border-[#E2E8F0] pt-8">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <h2 className="font-display text-base font-bold text-[#0F172A]">
                Explore Other Business Solutions
              </h2>
              <a
                href="/resources"
                onClick={(e) => handleSpaLink(e, "/resources")}
                className="text-xs font-semibold text-[#635BFF] hover:underline"
              >
                Browse All Guides &amp; Resources →
              </a>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {otherSolutions.map((item) => (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleSpaLink(e, item.path)}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-left hover:border-[#635BFF] hover:bg-white transition-colors"
                >
                  <span className="block text-[11px] font-medium text-[#64748B]">
                    {item.eyebrow}
                  </span>
                  <span className="mt-1 block text-xs font-bold text-[#0F172A]">
                    {item.h1}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final Conversion Strip */}
      <section className="bg-[#0F172A] py-14 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">
            Ready to Set Up Your {page.enquiryToolOption}?
          </h2>
          <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-slate-300">
            Share your current workflow or spreadsheet structure and get a
            clean, tailored setup without unnecessary complexity.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => onRequestCustomization(page.enquiryToolOption)}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#635BFF] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#5249F5] transition-colors sm:w-auto"
            >
              <span>Get a Custom Solution</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onOpenWhatsApp(page.whatsappMessage)}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-6 py-2.5 text-sm font-semibold text-white hover:border-[#14B8A6] transition-colors sm:w-auto"
            >
              <MessageCircle
                className="h-4 w-4 text-[#14B8A6]"
                aria-hidden="true"
              />
              <span>Discuss Your Requirement</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
