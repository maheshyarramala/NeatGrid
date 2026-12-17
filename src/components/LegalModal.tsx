import React, { useEffect } from "react";
import { X } from "lucide-react";
import { SITE_CONFIG } from "../config/siteConfig";
import { isEmailConfigured } from "../utils/whatsapp";

export type LegalDocumentType = "privacy" | "terms" | null;

interface LegalModalProps {
  docType: LegalDocumentType;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ docType, onClose }) => {
  useEffect(() => {
    if (!docType) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [docType, onClose]);

  if (!docType) return null;

  const isPrivacy = docType === "privacy";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2
              id="legal-modal-title"
              className="font-display text-2xl font-bold text-[#0F172A]"
            >
              {isPrivacy ? "Privacy Policy" : "Terms & Conditions"}
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              {SITE_CONFIG.businessName} · Effective{" "}
              {new Date().getFullYear()}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:bg-slate-50 hover:text-[#0F172A] transition-colors"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#475569]">
          {isPrivacy ? (
            <>
              <div>
                <h3 className="font-semibold text-[#0F172A]">
                  1. Local Demo &amp; Calculator Processing
                </h3>
                <p className="mt-1">
                  All numbers and sample records entered into the interactive
                  Loan &amp; EMI Prepayment Calculator, Cash-Flow Estimator,
                  Sales Dashboard Demo, Customer Credit Demo, and Inventory Demo
                  are calculated strictly inside your browser. Interactive demo
                  entries may be saved locally in your browser&apos;s{" "}
                  <code className="text-xs font-mono-tabular">localStorage</code>{" "}
                  so your test changes persist on your device until you click
                  &ldquo;Reset Demo&rdquo;. This static website has no backend
                  database and never uploads your demo data to any server.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-[#0F172A]">
                  2. Zero-PII Local Conversion Counters
                </h3>
                <p className="mt-1">
                  To help evaluate button and template usability without third-party
                  ad trackers or paid analytics subscriptions, this site stores
                  only anonymous aggregated interaction counts (such as how many
                  times a demo or download button was clicked) inside your own
                  browser&apos;s local storage. These counters never record
                  names, phone numbers, email addresses, or enquiry text, and
                  are never sent to external tracking servers.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-[#0F172A]">
                  3. Custom Enquiries &amp; WhatsApp Handover
                </h3>
                <p className="mt-1">
                  Filling out the custom enquiry form formats a pre-filled
                  message locally in your browser. Information is only shared
                  when you voluntarily open and send the message in WhatsApp
                  {isEmailConfigured()
                    ? ` or write to ${SITE_CONFIG.supportEmail}`
                    : ""}
                  . We only ask for details
                  needed to understand your workflow and scope your tool—never
                  submit passwords, bank PINs, or sensitive personal credentials.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-[#0F172A]">
                  4. Independence From External Services
                </h3>
                <p className="mt-1">
                  External tools and links referenced or linked from this
                  website—including WhatsApp, Microsoft Excel, Google Sheets,
                  Notion, external intake forms, or third-party payment
                  providers—operate independently under their own privacy
                  policies and terms of service.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-[#0F172A]">
                  5. Contact for Privacy Questions
                </h3>
                <p className="mt-1">
                  For any questions about information shared during an enquiry
                  or custom project, please{" "}
                  {isEmailConfigured()
                    ? `contact ${SITE_CONFIG.supportEmail}`
                    : "reach out through our official WhatsApp contact or custom enquiry form"}
                  .
                </p>
              </div>
            </>
          ) : (
            <>
              <div>
                <h3 className="font-semibold text-[#0F172A]">
                  1. Scope Confirmation
                </h3>
                <p className="mt-1">
                  Before work begins on any customized Google Sheet, Notion
                  dashboard, tracker, or mini-app, we review your intake details
                  and confirm the exact features, deliverables, and final price.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-[#0F172A]">
                  2. Delivery Estimates
                </h3>
                <p className="mt-1">
                  Standard customization projects are typically delivered within{" "}
                  {SITE_CONFIG.deliveryTime} after requirements and required
                  sample inputs are confirmed. Larger or custom mini-app
                  projects may require additional time, which will be agreed
                  upon upfront.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-[#0F172A]">
                  3. Revision Policy
                </h3>
                <p className="mt-1">
                  Applicable setup and custom packages include one round of
                  revisions to fine-tune formulas, layout, or fields within the
                  agreed scope. Additional features outside the original scope
                  can be quoted separately.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-[#0F172A]">
                  4. Pricing &amp; Payment
                </h3>
                <p className="mt-1">
                  Listed package ranges reflect typical project complexity.
                  One-time packages cover the initial build and included
                  revision; Monthly Care Retainers cover ongoing minor updates
                  and support on a recurring basis.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-[#0F172A]">
                  5. Third-Party Platform Limitations
                </h3>
                <p className="mt-1">
                  Tools built on Google Sheets, Notion, or third-party hosting
                  remain subject to those platforms&apos; availability, plan
                  limits, and feature updates. Where a paid platform plan is
                  needed for specific features, we inform you before starting.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-[#0F172A]">
                  6. Refund Terms
                </h3>
                <p className="mt-1">
                  Refund eligibility depends on the product type (instant
                  digital template vs. custom service) and whether customized
                  work has already started. Specific refund terms are shared
                  and agreed upon prior to payment.
                </p>
              </div>
            </>
          )}
        </div>

        <div className="mt-6 flex justify-end border-t border-[#E2E8F0] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-xl bg-[#0F172A] px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
