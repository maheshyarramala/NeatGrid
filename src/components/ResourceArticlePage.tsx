import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Download,
  FileSpreadsheet,
  MessageCircle,
  Play,
  Calculator,
} from "lucide-react";
import {
  RESOURCE_ARTICLES,
  estimateReadingMinutes,
  type ResourceArticle,
} from "../config/resourcesConfig";
import { FREE_TEMPLATES } from "../config/templatesConfig";
import type { DemoTarget } from "../config/productsConfig";
import { trackConversionEvent } from "../utils/analytics";

interface ResourceArticlePageProps {
  article: ResourceArticle;
  onNavigate: (path: string, hash?: string) => void;
  onExploreDemo: (target: DemoTarget) => void;
  onRequestCustomization: (toolOption: string) => void;
  onOpenWhatsApp: (message: string) => void;
}

export const ResourceArticlePage: React.FC<ResourceArticlePageProps> = ({
  article,
  onNavigate,
  onExploreDemo,
  onRequestCustomization,
  onOpenWhatsApp,
}) => {
  const [downloaded, setDownloaded] = useState(false);
  const readingMinutes = estimateReadingMinutes(article);
  const relatedTemplate = article.relatedTemplateId
    ? FREE_TEMPLATES.find((t) => t.id === article.relatedTemplateId)
    : undefined;

  const otherArticles = RESOURCE_ARTICLES.filter(
    (item) => item.slug !== article.slug
  ).slice(0, 3);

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
    <div className="bg-[#F8FAFC] py-8 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#64748B]"
        >
          <a
            href="/"
            onClick={(e) => handleSpaLink(e, "/")}
            className="inline-flex items-center gap-1 font-medium text-[#475569] hover:text-[#635BFF]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Home</span>
          </a>
          <span aria-hidden="true">/</span>
          <a
            href="/resources"
            onClick={(e) => handleSpaLink(e, "/resources")}
            className="font-medium text-[#475569] hover:text-[#635BFF]"
          >
            Resources
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-[#0F172A]">{article.category}</span>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Article Body */}
          <article className="lg:col-span-8 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <span className="font-semibold text-[#635BFF]">
                {article.category}
              </span>
              <span className="inline-flex items-center gap-1 text-[#64748B]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {readingMinutes} min read
              </span>
            </div>

            <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-4xl sm:leading-tight">
              {article.title}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-[#475569] sm:text-lg">
              {article.summary}
            </p>

            {/* Sections */}
            <div className="mt-8 space-y-8 border-t border-[#E2E8F0] pt-8">
              {article.sections.map((section) => (
                <section key={section.heading} className="space-y-3">
                  <h2 className="font-display text-xl font-bold text-[#0F172A] sm:text-2xl">
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="text-sm leading-relaxed text-[#475569] sm:text-base"
                    >
                      {paragraph}
                    </p>
                  ))}
                  {section.bullets && (
                    <ul className="mt-3 space-y-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                      {section.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-start gap-2 text-sm leading-relaxed text-[#0F172A]"
                        >
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#635BFF]"
                            aria-hidden="true"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}

              {/* Practical Worked Example */}
              <section className="rounded-2xl border border-[#635BFF]/25 bg-[#635BFF]/[0.04] p-5 sm:p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#635BFF]">
                  <Calculator className="h-4 w-4" aria-hidden="true" />
                  <span>Practical Worked Example</span>
                </div>
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  {article.workedExample.title}
                </h2>
                <p className="text-sm text-[#475569]">
                  {article.workedExample.scenario}
                </p>
                <div className="space-y-1.5 rounded-xl border border-[#E2E8F0] bg-white p-4 font-mono-tabular text-xs leading-relaxed text-[#0F172A] sm:text-sm">
                  {article.workedExample.lines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
                <p className="text-sm font-medium text-[#0F172A]">
                  {article.workedExample.takeaway}
                </p>
              </section>
            </div>
          </article>

          {/* Sticky Right Conversion & Links Sidebar */}
          <aside className="lg:col-span-4 space-y-5">
            {relatedTemplate && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
                  <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                  <span>Free Starter Template</span>
                </p>
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  {relatedTemplate.title}
                </h2>
                <p className="text-xs leading-relaxed text-[#475569]">
                  {relatedTemplate.problemSolved}
                </p>
                <a
                  href={relatedTemplate.filePath}
                  download={relatedTemplate.filename}
                  onClick={() => {
                    trackConversionEvent(
                      "free_template_downloaded",
                      relatedTemplate.id
                    );
                    setDownloaded(true);
                  }}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#635BFF] transition-colors"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download Free Template</span>
                </a>
                {downloaded && (
                  <p className="text-xs font-medium text-[#15803D]">
                    Download started. Need this tailored to your workflow? Use
                    &ldquo;Get a Custom Solution&rdquo; below.
                  </p>
                )}
              </div>
            )}

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3.5">
              <p className="text-xs font-semibold text-[#635BFF]">
                Next Step
              </p>
              <h2 className="font-display text-lg font-bold text-[#0F172A]">
                Want This Customized for Your Business?
              </h2>
              <p className="text-xs leading-relaxed text-[#475569]">
                We can set up custom categories, dashboards, or a lightweight
                mini-app tailored around your daily numbers.
              </p>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onRequestCustomization(article.enquiryToolOption)
                  }
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#635BFF] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#5249F5] transition-colors"
                >
                  <span>Get a Custom Solution</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                {article.demoTarget && (
                  <button
                    type="button"
                    onClick={() => onExploreDemo(article.demoTarget!)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-xs font-semibold text-[#0F172A] hover:border-[#635BFF] transition-colors"
                  >
                    <Play
                      className="h-3.5 w-3.5 text-[#14B8A6]"
                      aria-hidden="true"
                    />
                    <span>Try Interactive Demo</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onOpenWhatsApp(article.whatsappMessage)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-xs font-semibold text-[#0F172A] hover:border-[#14B8A6] transition-colors"
                >
                  <MessageCircle
                    className="h-3.5 w-3.5 text-[#14B8A6]"
                    aria-hidden="true"
                  />
                  <span>Discuss Your Requirement</span>
                </button>
              </div>

              <div className="border-t border-[#E2E8F0] pt-3">
                <a
                  href={article.relatedSolutionPath}
                  onClick={(e) => handleSpaLink(e, article.relatedSolutionPath)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#635BFF] hover:underline"
                >
                  <span>{article.relatedSolutionLabel}</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </aside>
        </div>

        {/* More Guides */}
        <section className="mt-12 border-t border-[#E2E8F0] pt-10">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-bold text-[#0F172A]">
              More Practical Guides
            </h2>
            <a
              href="/resources"
              onClick={(e) => handleSpaLink(e, "/resources")}
              className="text-xs font-semibold text-[#635BFF] hover:underline"
            >
              All 8 Guides →
            </a>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {otherArticles.map((item) => (
              <a
                key={item.slug}
                href={item.path}
                onClick={(e) => handleSpaLink(e, item.path)}
                className="flex flex-col items-start rounded-xl border border-[#E2E8F0] bg-white p-4 text-left hover:border-[#635BFF] transition-colors"
              >
                <span className="text-[11px] font-semibold text-[#635BFF]">
                  {item.category}
                </span>
                <span className="mt-1 font-display text-sm font-bold text-[#0F172A]">
                  {item.title}
                </span>
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#635BFF]">
                  Read Guide
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
