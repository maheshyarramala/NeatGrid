import React, { useState, useMemo } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Clock, Search } from "lucide-react";
import {
  RESOURCE_ARTICLES,
  estimateReadingMinutes,
} from "../config/resourcesConfig";
import { SEO_LANDING_PAGES } from "../config/landingPagesConfig";

interface ResourcesIndexPageProps {
  onNavigate: (path: string, hash?: string) => void;
  onRequestCustomization: (toolOption: string) => void;
}

export const ResourcesIndexPage: React.FC<ResourcesIndexPageProps> = ({
  onNavigate,
  onRequestCustomization,
}) => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => {
    const unique = new Set(RESOURCE_ARTICLES.map((a) => a.category));
    return ["All", ...Array.from(unique)];
  }, []);

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RESOURCE_ARTICLES.filter((article) => {
      if (
        selectedCategory !== "All" &&
        article.category !== selectedCategory
      ) {
        return false;
      }
      if (
        q &&
        !article.title.toLowerCase().includes(q) &&
        !article.summary.toLowerCase().includes(q) &&
        !article.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [selectedCategory, query]);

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
    <div className="bg-[#F8FAFC] py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-2 text-xs text-[#64748B]"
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
          <span className="font-medium text-[#0F172A]">Resources &amp; Guides</span>
        </nav>

        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#635BFF]">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Practical Guides</span>
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Small Business &amp; Spreadsheet Guides
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#64748B] sm:text-lg">
            Step-by-step articles with real worked numbers for tracking daily
            shop sales, customer credit, expenses, inventory, freelancer income,
            and monthly cash flow.
          </p>
        </div>

        {/* Search & Category Controls */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-[#635BFF] bg-[#635BFF] text-white"
                      : "border-[#E2E8F0] bg-white text-[#475569] hover:border-slate-300 hover:text-[#0F172A]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#64748B]"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search guides"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topic or workflow..."
              className="min-h-[42px] w-full rounded-xl border border-[#E2E8F0] bg-white pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#635BFF] focus:outline-none"
            />
          </div>
        </div>

        {/* Articles Grid */}
        {filteredArticles.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center">
            <p className="text-sm font-medium text-[#475569]">
              No guides match &ldquo;{query}&rdquo;. Clear search filters to view
              all {RESOURCE_ARTICLES.length} guides.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setQuery("");
              }}
              className="mt-4 rounded-xl bg-[#635BFF] px-4 py-2 text-xs font-semibold text-white"
            >
              Show All Guides
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((article) => {
              const minutes = estimateReadingMinutes(article);
              return (
                <article
                  key={article.slug}
                  className="flex h-full flex-col rounded-2xl border border-[#E2E8F0] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#635BFF]">
                      {article.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#64748B]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {minutes} min read
                    </span>
                  </div>

                  <h2 className="mt-2.5 font-display text-lg font-bold leading-snug text-[#0F172A]">
                    <a
                      href={article.path}
                      onClick={(e) => handleSpaLink(e, article.path)}
                      className="block text-left hover:text-[#635BFF] transition-colors"
                    >
                      {article.title}
                    </a>
                  </h2>

                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#475569]">
                    {article.summary}
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
                    <a
                      href={article.path}
                      onClick={(e) => handleSpaLink(e, article.path)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#635BFF] hover:underline"
                    >
                      <span>Read Practical Guide</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        onRequestCustomization(article.enquiryToolOption)
                      }
                      className="text-[11px] font-medium text-[#64748B] hover:text-[#0F172A]"
                    >
                      Request Setup
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Dedicated Solution Pages Directory */}
        <section className="mt-14 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0F172A]">
                Explore Solutions &amp; Custom Services
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Jump directly to dedicated workflow pages, free Excel templates,
                and interactive demos.
              </p>
            </div>
            <a
              href="/#free-templates"
              onClick={(e) => handleSpaLink(e, "/", "free-templates")}
              className="text-xs font-semibold text-[#635BFF] hover:underline self-start sm:self-auto"
            >
              Download Free Starter Templates →
            </a>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SEO_LANDING_PAGES.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleSpaLink(e, item.path)}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-left hover:border-[#635BFF] hover:bg-white transition-colors"
              >
                <span className="block text-[11px] font-semibold text-[#635BFF]">
                  {item.eyebrow}
                </span>
                <span className="mt-1 block text-xs font-bold text-[#0F172A]">
                  {item.h1}
                </span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
