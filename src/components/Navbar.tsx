import React, { useState, useEffect } from "react";
import { Menu, X, MessageCircle } from "lucide-react";
import { SITE_CONFIG } from "../config/siteConfig";

interface NavbarProps {
  currentPath?: string;
  onNavigate: (path: string, hash?: string) => void;
  onOpenWhatsApp: (message: string) => void;
  onStartProject: () => void;
}

const NAV_ITEMS: Array<{ label: string; path: string; hash?: string }> = [
  { label: "Products", path: "/", hash: "products" },
  { label: "Live Demos", path: "/", hash: "product-demos" },
  { label: "Solutions", path: "/", hash: "solutions" },
  { label: "Resources", path: "/resources" },
  ...(SITE_CONFIG.freeTemplatesEnabled
    ? [{ label: "Free Templates", path: "/", hash: "free-templates" }]
    : []),
  { label: "Pricing", path: "/", hash: "pricing" },
  { label: "Contact", path: "/", hash: "custom-enquiry" },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentPath = "/",
  onNavigate,
  onOpenWhatsApp,
  onStartProject,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    path: string,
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
    setMobileMenuOpen(false);
    onNavigate(path, hash);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
          : "bg-[#F8FAFC]/95 backdrop-blur-sm border-b border-[#E2E8F0]/70"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 xl:gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand mark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, "/")}
          className="flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] rounded-lg py-1"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#635BFF] text-white shadow-xs"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="3" y="4" width="8" height="7" rx="1.5" fill="currentColor" />
              <rect
                x="13"
                y="4"
                width="8"
                height="16"
                rx="1.5"
                fill="#14B8A6"
              />
              <rect
                x="3"
                y="13"
                width="8"
                height="7"
                rx="1.5"
                fill="currentColor"
                fillOpacity="0.65"
              />
            </svg>
          </span>
          <span className="font-display text-base xl:text-lg font-bold tracking-tight text-[#0F172A]">
            {SITE_CONFIG.businessName}
          </span>
        </a>

        {/* Zone 2: Navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-3 xl:gap-5"
        >
          {NAV_ITEMS.map((item) => {
            const href = item.hash ? `/#${item.hash}` : item.path;
            const isResourcesActive =
              item.path === "/resources" &&
              currentPath.startsWith("/resources");
            return (
              <a
                key={item.label}
                href={href}
                onClick={(e) => handleLinkClick(e, item.path, item.hash)}
                className={`whitespace-nowrap shrink-0 text-[13px] xl:text-sm font-medium transition-colors py-1.5 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] rounded-xs ${
                  isResourcesActive
                    ? "text-[#635BFF] border-[#635BFF]"
                    : "text-[#64748B] border-transparent hover:text-[#0F172A] hover:border-[#635BFF]/40"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Actions */}
        <div className="hidden lg:flex items-center gap-2.5 xl:gap-3 shrink-0">
          <button
            type="button"
            onClick={() =>
              onOpenWhatsApp(
                "Hi! I would like to discuss my requirement for a custom business tool."
              )
            }
            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E8F0] bg-white px-3 xl:px-3.5 py-2 text-[13px] xl:text-sm font-medium text-[#0F172A] hover:border-[#14B8A6] hover:text-[#0F172A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
          >
            <MessageCircle className="h-4 w-4 text-[#14B8A6]" aria-hidden="true" />
            <span>Discuss Requirement</span>
          </button>

          <button
            type="button"
            onClick={onStartProject}
            className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap shrink-0 rounded-lg bg-[#635BFF] px-3.5 xl:px-4 py-2 text-[13px] xl:text-sm font-semibold text-white hover:bg-[#5249F5] transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] focus-visible:ring-offset-2"
          >
            Get a Custom Solution
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-menu"
          className="lg:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 shadow-lg"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const href = item.hash ? `/#${item.hash}` : item.path;
              return (
                <a
                  key={item.label}
                  href={href}
                  onClick={(e) => handleLinkClick(e, item.path, item.hash)}
                  className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-[#E2E8F0] pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenWhatsApp(
                  "Hi! I would like to discuss my requirement for a custom business tool."
                );
              }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-[#14B8A6]" aria-hidden="true" />
              <span>Discuss Your Requirement</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onStartProject();
              }}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#635BFF] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5249F5] transition-colors"
            >
              Get a Custom Solution
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

