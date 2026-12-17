import React from "react";
import { Mail, MessageCircle } from "lucide-react";
import { SITE_CONFIG } from "../config/siteConfig";
import { isEmailConfigured } from "../utils/whatsapp";
import type { LegalDocumentType } from "./LegalModal";

interface FooterProps {
  onNavigate: (path: string, hash?: string) => void;
  onOpenWhatsApp: (message: string) => void;
  onOpenLegal: (docType: LegalDocumentType) => void;
}

const SOLUTION_FOOTER_LINKS = [
  { label: "Shop Management Tools", path: "/solutions/shop-management" },
  { label: "Freelancer Trackers", path: "/solutions/freelancer-trackers" },
  { label: "Small Business Finance", path: "/solutions/small-business-finance" },
  { label: "Customer Credit Tracker", path: "/solutions/customer-credit-tracker" },
  { label: "Inventory Management", path: "/solutions/inventory-management" },
  { label: "Custom Excel Trackers", path: "/services/custom-excel-trackers" },
  { label: "Custom Mini-Apps", path: "/services/custom-mini-app-development" },
];

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenWhatsApp,
  onOpenLegal,
}) => {
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    { label: "Instagram", url: SITE_CONFIG.instagramUrl.trim() },
    { label: "Facebook", url: SITE_CONFIG.facebookUrl.trim() },
    { label: "LinkedIn", url: SITE_CONFIG.linkedinUrl.trim() },
  ].filter((link) => /^https?:\/\//i.test(link.url));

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
    onNavigate(path, hash);
  };

  return (
    <footer className="bg-white border-t border-[#E2E8F0] pt-12 pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-3">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, "/")}
              className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] rounded-lg"
            >
              <span
                aria-hidden="true"
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#635BFF] text-white"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect
                    x="3"
                    y="4"
                    width="8"
                    height="7"
                    rx="1.5"
                    fill="currentColor"
                  />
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
              <span className="font-display text-base font-bold text-[#0F172A]">
                {SITE_CONFIG.businessName}
              </span>
            </a>

            <p className="max-w-sm text-sm leading-relaxed text-[#64748B]">
              {SITE_CONFIG.tagline} Custom Google Sheets, Notion dashboards,
              trackers, and lightweight mini-apps built around your everyday
              workflow.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold tracking-wide text-[#0F172A]">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#64748B]">
              <li>
                <a
                  href="/#products"
                  onClick={(e) => handleLinkClick(e, "/", "products")}
                  className="hover:text-[#0F172A] transition-colors"
                >
                  Products
                </a>
              </li>
              <li>
                <a
                  href="/#product-demos"
                  onClick={(e) => handleLinkClick(e, "/", "product-demos")}
                  className="hover:text-[#0F172A] transition-colors"
                >
                  Live Demos
                </a>
              </li>
              {SITE_CONFIG.freeTemplatesEnabled && (
                <li>
                  <a
                    href="/#free-templates"
                    onClick={(e) => handleLinkClick(e, "/", "free-templates")}
                    className="hover:text-[#0F172A] transition-colors"
                  >
                    Free Templates
                  </a>
                </li>
              )}
              <li>
                <a
                  href="/resources"
                  onClick={(e) => handleLinkClick(e, "/resources")}
                  className="hover:text-[#0F172A] transition-colors"
                >
                  Resources &amp; Guides
                </a>
              </li>
              <li>
                <a
                  href="/#pricing"
                  onClick={(e) => handleLinkClick(e, "/", "pricing")}
                  className="hover:text-[#0F172A] transition-colors"
                >
                  Pricing
                </a>
              </li>
              <li>
                <a
                  href="/#faq"
                  onClick={(e) => handleLinkClick(e, "/", "faq")}
                  className="hover:text-[#0F172A] transition-colors"
                >
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Dedicated Solutions & Services Links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#0F172A]">
              Solutions &amp; Services
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#64748B]">
              {SOLUTION_FOOTER_LINKS.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    onClick={(e) => handleLinkClick(e, item.path)}
                    className="hover:text-[#0F172A] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Legal */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#0F172A]">
              Contact
            </h3>
            <div className="space-y-2.5 text-sm text-[#64748B]">
              {isEmailConfigured() && (
                <div>
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="inline-flex items-center gap-2 hover:text-[#0F172A] transition-colors break-all"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#635BFF]" aria-hidden="true" />
                    <span>{SITE_CONFIG.email}</span>
                  </a>
                </div>
              )}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenWhatsApp(SITE_CONFIG.whatsappDefaultMessage)
                  }
                  className="inline-flex items-center gap-2 hover:text-[#0F172A] transition-colors"
                >
                  <MessageCircle
                    className="h-4 w-4 shrink-0 text-[#14B8A6]"
                    aria-hidden="true"
                  />
                  <span>Discuss Your Requirement</span>
                </button>
              </div>
              <div>
                <a
                  href="/#custom-enquiry"
                  onClick={(e) => handleLinkClick(e, "/", "custom-enquiry")}
                  className="text-xs font-semibold text-[#635BFF] hover:underline"
                >
                  Get a Custom Solution →
                </a>
              </div>
            </div>

            {socialLinks.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-3 text-xs font-medium text-[#64748B]">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0F172A] transition-colors"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Copyright & Policies Bar */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#E2E8F0] pt-6 text-xs text-[#64748B] sm:flex-row sm:items-center">
          <p>
            © {currentYear} {SITE_CONFIG.businessName}. All rights reserved.
          </p>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => onOpenLegal("privacy")}
              className="hover:text-[#0F172A] transition-colors py-1"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal("terms")}
              className="hover:text-[#0F172A] transition-colors py-1"
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

