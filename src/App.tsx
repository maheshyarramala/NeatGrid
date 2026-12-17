import React, { useState, useCallback, useEffect, Suspense, lazy } from "react";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { TrustIndicators } from "./components/TrustIndicators";
import { ProductShowcase } from "./components/ProductShowcase";
import {
  ProductDemosSection,
  type InteractiveDemoTab,
} from "./components/ProductDemosSection";
import { IndustrySolutions } from "./components/IndustrySolutions";
import { BeforeAfterComparison } from "./components/BeforeAfterComparison";
import { LiveDemo } from "./components/LiveDemo";
import { Services } from "./components/Services";
import { FreeTemplates } from "./components/FreeTemplates";
import { ProBundleStore } from "./components/ProBundleStore";
import { ProCheckoutModal } from "./components/ProCheckoutModal";
import {
  LeadEnquiryForm,
  type PreselectedEnquiryTool,
} from "./components/LeadEnquiryForm";
import { CustomSetupCTA } from "./components/CustomSetupCTA";
import { Pricing } from "./components/Pricing";
import { HowItWorks } from "./components/HowItWorks";
import { WhyChooseUs } from "./components/WhyChooseUs";
import { TrustTransparencySection } from "./components/TrustTransparencySection";
import { FAQ } from "./components/FAQ";
import { FinalCTA } from "./components/FinalCTA";
import { Footer } from "./components/Footer";
import { WhatsAppButton } from "./components/WhatsAppButton";
import { LegalModal, type LegalDocumentType } from "./components/LegalModal";
import { InquiryModal } from "./components/InquiryModal";
import { SITE_CONFIG, isIntakeFormConfigured } from "./config/siteConfig";
import type { DemoTarget } from "./config/productsConfig";
import type { CurrencyCode } from "./config/pricingConfig";
import {
  findStoreProductById,
  type ProProductId,
  type StoreProduct,
} from "./config/storeConfig";
import { getDefaultCurrency } from "./utils/currency";
import { findLandingPageByPath } from "./config/landingPagesConfig";
import { findResourceArticleBySlug } from "./config/resourcesConfig";
import { SEO_CONFIG, applyRouteSeo } from "./config/seoConfig";
import { getWhatsAppUrl } from "./utils/whatsapp";
import { trackConversionEvent } from "./utils/analytics";

const SolutionLandingPage = lazy(() =>
  import("./components/SolutionLandingPage").then((m) => ({
    default: m.SolutionLandingPage,
  }))
);

const ResourcesIndexPage = lazy(() =>
  import("./components/ResourcesIndexPage").then((m) => ({
    default: m.ResourcesIndexPage,
  }))
);

const ResourceArticlePage = lazy(() =>
  import("./components/ResourceArticlePage").then((m) => ({
    default: m.ResourceArticlePage,
  }))
);

function normalizePathname(raw: string): string {
  const cleaned = raw.replace(/\/+$/, "");
  if (!cleaned || cleaned === "/index.html") return "/";
  return cleaned;
}

function scrollToSection(sectionId: string) {
  const el = document.getElementById(sectionId);
  if (!el) return;
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({
    behavior: reducedMotion ? "auto" : "smooth",
    block: "start",
  });
}

function scrollAfterRender(sectionId: string) {
  window.setTimeout(() => scrollToSection(sectionId), 90);
}

const PageLoadFallback: React.FC = () => (
  <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8" aria-busy="true">
    <div className="h-6 w-48 rounded bg-slate-200" />
    <div className="mt-4 h-10 w-3/4 rounded bg-slate-200" />
    <div className="mt-6 h-48 rounded-2xl bg-slate-100" />
  </div>
);

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== "undefined"
      ? normalizePathname(window.location.pathname)
      : "/"
  );
  const [legalDoc, setLegalDoc] = useState<LegalDocumentType>(null);
  const [activeProductDemo, setActiveProductDemo] =
    useState<InteractiveDemoTab>("sales");
  const [activeCalculatorTab, setActiveCalculatorTab] = useState<
    "loan" | "cashflow"
  >("loan");
  const [preselectedTool, setPreselectedTool] =
    useState<PreselectedEnquiryTool | null>(null);
  const [storeCurrency, setStoreCurrency] =
    useState<CurrencyCode>(getDefaultCurrency);
  const [checkoutState, setCheckoutState] = useState<{
    product: StoreProduct | null;
    demoContext?: string;
  }>({ product: null });

  const [inquiryModalState, setInquiryModalState] = useState<{
    isOpen: boolean;
    message: string;
    actionUrl?: string | null;
    actionLabel?: string;
  }>({
    isOpen: false,
    message: SITE_CONFIG.whatsappDefaultMessage,
    actionUrl: null,
  });

  // Sync browser back/forward history
  useEffect(() => {
    const onPopState = () => {
      setPathname(normalizePathname(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const landingPage = findLandingPageByPath(pathname);
  const isResourcesIndex = pathname === "/resources";
  const resourceArticle = pathname.startsWith("/resources/")
    ? findResourceArticleBySlug(pathname.replace("/resources/", ""))
    : undefined;

  const isHomeRoute = pathname === "/";
  const isUnknownRoute =
    !isHomeRoute && !landingPage && !isResourcesIndex && !resourceArticle;

  // Apply dynamic per-route <title>, <meta description>, OG, Twitter & canonical
  useEffect(() => {
    if (landingPage) {
      applyRouteSeo({
        path: landingPage.path,
        title: landingPage.seoTitle,
        description: landingPage.seoDescription,
        ogType: "website",
      });
      trackConversionEvent("landing_page_viewed", landingPage.slug);
    } else if (isResourcesIndex) {
      applyRouteSeo({
        path: "/resources",
        title: "Small Business Guides, Trackers & Tutorials | NeatGrid",
        description:
          "Practical step-by-step guides with real worked numbers for shop daily sales, customer credit, expenses, inventory, freelancer finances, and cash flow.",
        ogType: "website",
      });
    } else if (resourceArticle) {
      applyRouteSeo({
        path: resourceArticle.path,
        title: resourceArticle.seoTitle,
        description: resourceArticle.seoDescription,
        ogType: "article",
      });
      trackConversionEvent("resource_article_viewed", resourceArticle.slug);
    } else if (isUnknownRoute) {
      applyRouteSeo({
        path: "/",
        title: `Page Not Found | ${SEO_CONFIG.siteName}`,
        description: SEO_CONFIG.defaultDescription,
        ogType: "website",
      });
    } else {
      applyRouteSeo({
        path: "/",
        title: SEO_CONFIG.defaultTitle,
        description: SEO_CONFIG.defaultDescription,
        ogType: "website",
      });
    }
  }, [landingPage, isResourcesIndex, resourceArticle, isUnknownRoute, pathname]);

  const navigate = useCallback(
    (targetPath: string, hash?: string) => {
      const normalized = normalizePathname(targetPath);
      const nextUrl = hash ? `${normalized}#${hash}` : normalized;
      if (normalized !== pathname) {
        window.history.pushState({}, "", nextUrl);
        setPathname(normalized);
      } else if (hash) {
        window.history.replaceState({}, "", nextUrl);
      }

      if (hash) {
        scrollAfterRender(hash);
      } else {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    },
    [pathname]
  );

  const handleOpenWhatsApp = useCallback((message: string) => {
    trackConversionEvent("whatsapp_cta_clicked", "direct");
    const waUrl = getWhatsAppUrl(message);
    if (waUrl) {
      const opened = window.open(waUrl, "_blank", "noopener,noreferrer");
      if (!opened) {
        setInquiryModalState({
          isOpen: true,
          message,
          actionUrl: waUrl,
          actionLabel: "Open WhatsApp Chat",
        });
      }
    } else {
      setInquiryModalState({
        isOpen: true,
        message,
        actionUrl: null,
      });
    }
  }, []);

  const handleStartProject = useCallback(
    (fallbackMessage?: string) => {
      if (isIntakeFormConfigured()) {
        const opened = window.open(
          SITE_CONFIG.intakeFormUrl,
          "_blank",
          "noopener,noreferrer"
        );
        if (!opened) {
          setInquiryModalState({
            isOpen: true,
            message:
              fallbackMessage ??
              "Open our project intake form below to share your workflow requirements.",
            actionUrl: SITE_CONFIG.intakeFormUrl,
            actionLabel: "Open Project Intake Form",
          });
        }
      } else {
        handleOpenWhatsApp(
          fallbackMessage ??
            "Hi! I'd like to get a custom business tool built. Please share the next steps."
        );
      }
    },
    [handleOpenWhatsApp]
  );

  const handleExploreDemo = useCallback(
    (target: DemoTarget) => {
      const tab = target.tab;
      if (target.section === "product-demos") {
        setActiveProductDemo(target.tab);
        trackConversionEvent("product_demo_opened", target.tab);
      } else {
        setActiveCalculatorTab(target.tab);
        trackConversionEvent("product_demo_opened", tab);
      }

      if (pathname !== "/") {
        window.history.pushState({}, "", `/#${target.section}`);
        setPathname("/");
        scrollAfterRender(target.section);
      } else {
        scrollToSection(target.section);
      }
    },
    [pathname]
  );

  const handleRequestCustomization = useCallback(
    (toolOption: string) => {
      setPreselectedTool((prev) => ({
        tool: toolOption,
        version: (prev?.version ?? 0) + 1,
      }));
      if (pathname !== "/") {
        window.history.pushState({}, "", "/#custom-enquiry");
        setPathname("/");
        scrollAfterRender("custom-enquiry");
      } else {
        scrollToSection("custom-enquiry");
      }
    },
    [pathname]
  );

  const handleOpenProCheckout = useCallback(
    (product: StoreProduct, currencyOverride?: CurrencyCode, demoContext?: string) => {
      if (currencyOverride) {
        setStoreCurrency(currencyOverride);
      }
      trackConversionEvent("pro_store_checkout_opened", product.id);
      setCheckoutState({ product, demoContext });
    },
    []
  );

  const handleUnlockProFromDemo = useCallback(
    (productId: ProProductId, contextSummary: string) => {
      const product = findStoreProductById(productId);
      handleOpenProCheckout(product, undefined, contextSummary);
    },
    [handleOpenProCheckout]
  );

  const renderMainContent = () => {
    if (landingPage) {
      return (
        <Suspense fallback={<PageLoadFallback />}>
          <SolutionLandingPage
            page={landingPage}
            onNavigate={navigate}
            onExploreDemo={handleExploreDemo}
            onRequestCustomization={handleRequestCustomization}
            onOpenWhatsApp={handleOpenWhatsApp}
          />
        </Suspense>
      );
    }

    if (isResourcesIndex) {
      return (
        <Suspense fallback={<PageLoadFallback />}>
          <ResourcesIndexPage
            onNavigate={navigate}
            onRequestCustomization={handleRequestCustomization}
          />
        </Suspense>
      );
    }

    if (resourceArticle) {
      return (
        <Suspense fallback={<PageLoadFallback />}>
          <ResourceArticlePage
            article={resourceArticle}
            onNavigate={navigate}
            onExploreDemo={handleExploreDemo}
            onRequestCustomization={handleRequestCustomization}
            onOpenWhatsApp={handleOpenWhatsApp}
          />
        </Suspense>
      );
    }

    if (isUnknownRoute) {
      return (
        <section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-[#635BFF]">404 · Page Not Found</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A]">
            We couldn&apos;t find that page.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#64748B] sm:text-base">
            The link you followed may have moved or been typed incorrectly. Jump
            back to our homepage, free Excel templates, or practical guides.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#635BFF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5249F5] transition-colors"
            >
              Back to Home
            </button>
            <button
              type="button"
              onClick={() => navigate("/", "free-templates")}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#E2E8F0] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] hover:border-[#635BFF] transition-colors"
            >
              Free Templates
            </button>
            <button
              type="button"
              onClick={() => navigate("/resources")}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#E2E8F0] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] hover:border-[#635BFF] transition-colors"
            >
              Resources &amp; Guides
            </button>
          </div>
        </section>
      );
    }

    return (
      <>
        <Hero onOpenWhatsApp={handleOpenWhatsApp} />
        <TrustIndicators />

        {/* Batch B: Product Showcase */}
        <ProductShowcase
          onExploreDemo={handleExploreDemo}
          onRequestCustomization={handleRequestCustomization}
        />

        {/* Batch B: Interactive Business Demos */}
        <ProductDemosSection
          activeTab={activeProductDemo}
          onTabChange={setActiveProductDemo}
          onUnlockPro={handleUnlockProFromDemo}
          onCustomizeDemo={handleRequestCustomization}
        />

        {/* Batch B: Industry-Specific Solutions */}
        <IndustrySolutions
          onSelectIndustrySolution={handleRequestCustomization}
        />

        {/* Batch B: Before & After Comparison */}
        <BeforeAfterComparison />

        {/* Existing Batch A Live Calculators */}
        <LiveDemo
          onOpenWhatsApp={handleOpenWhatsApp}
          activeTab={activeCalculatorTab}
          onTabChange={setActiveCalculatorTab}
        />
        <Services onOpenWhatsApp={handleOpenWhatsApp} />

        {SITE_CONFIG.freeTemplatesEnabled && (
          <FreeTemplates
            onNavigate={navigate}
            onRequestCustomization={handleRequestCustomization}
          />
        )}

        <ProBundleStore
          currency={storeCurrency}
          onCurrencyChange={setStoreCurrency}
          onSelectProduct={(product, curr) =>
            handleOpenProCheckout(product, curr)
          }
          onRequestCustomization={handleRequestCustomization}
        />

        <section
          id="custom-enquiry"
          aria-labelledby="custom-enquiry-heading"
          className="border-b border-[#E2E8F0] bg-white py-16 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <LeadEnquiryForm preselectedTool={preselectedTool} />
            <CustomSetupCTA
              onStartProject={() =>
                handleStartProject(
                  "Hi! I'd like to get a custom solution for my business tool. Please share the next steps."
                )
              }
              onOpenWhatsApp={handleOpenWhatsApp}
            />
          </div>
        </section>

        <Pricing
          currency={storeCurrency}
          onCurrencyChange={setStoreCurrency}
          onOpenWhatsApp={handleOpenWhatsApp}
        />
        <HowItWorks onStartProject={() => handleStartProject()} />
        <WhyChooseUs />
        <TrustTransparencySection />
        <FAQ />
        <FinalCTA
          onStartProject={() => handleStartProject()}
          onOpenWhatsApp={handleOpenWhatsApp}
        />
      </>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar
        currentPath={pathname}
        onNavigate={navigate}
        onOpenWhatsApp={handleOpenWhatsApp}
        onStartProject={() => handleStartProject()}
      />

      <main className="flex-1">{renderMainContent()}</main>

      <Footer
        onNavigate={navigate}
        onOpenWhatsApp={handleOpenWhatsApp}
        onOpenLegal={setLegalDoc}
      />

      <WhatsAppButton
        onClick={() => handleOpenWhatsApp(SITE_CONFIG.whatsappDefaultMessage)}
      />

      <LegalModal docType={legalDoc} onClose={() => setLegalDoc(null)} />

      <InquiryModal
        isOpen={inquiryModalState.isOpen}
        message={inquiryModalState.message}
        actionUrl={inquiryModalState.actionUrl}
        actionLabel={inquiryModalState.actionLabel}
        onClose={() =>
          setInquiryModalState((prev) => ({ ...prev, isOpen: false }))
        }
      />

      <ProCheckoutModal
        product={checkoutState.product}
        currency={storeCurrency}
        demoContext={checkoutState.demoContext}
        onCurrencyChange={setStoreCurrency}
        onClose={() => setCheckoutState({ product: null })}
        onSwitchToCustomEnquiry={handleRequestCustomization}
      />
    </div>
  );
}
