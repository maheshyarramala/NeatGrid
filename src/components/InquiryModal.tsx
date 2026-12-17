import React, { useState, useEffect } from "react";
import { X, Copy, Check, Mail, MessageCircle, ExternalLink } from "lucide-react";
import { SITE_CONFIG } from "../config/siteConfig";
import { isEmailConfigured } from "../utils/whatsapp";

interface InquiryModalProps {
  isOpen: boolean;
  message: string;
  actionUrl?: string | null;
  actionLabel?: string;
  onClose: () => void;
}

/**
 * Fallback dialog displayed when WhatsApp/Intake links are blocked by a browser
 * popup blocker/iframe or when configuration values are still placeholders.
 */
export const InquiryModal: React.FC<InquiryModalProps> = ({
  isOpen,
  message,
  actionUrl,
  actionLabel = "Open WhatsApp Chat",
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setCopied(false);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const hasDirectAction = Boolean(actionUrl && /^https?:\/\//i.test(actionUrl));
  const hasRealEmail = isEmailConfigured();

  const mailtoHref = `mailto:${SITE_CONFIG.supportEmail}?subject=${encodeURIComponent(
    `Custom Business Tool Inquiry - ${SITE_CONFIG.businessName}`
  )}&body=${encodeURIComponent(message)}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="inquiry-modal-title"
              className="font-display text-xl font-bold text-[#0F172A]"
            >
              {hasDirectAction
                ? "Continue to WhatsApp"
                : "WhatsApp Not Configured Yet"}
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              {hasDirectAction
                ? "Your browser blocked automatic popup opening. Use the direct button below or copy your pre-filled message."
                : "Copy your pre-filled enquiry message below to reach us."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inquiry dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:bg-slate-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-sm text-[#0F172A]">
          {message}
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          {hasDirectAction && (
            <a
              href={actionUrl!}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#635BFF] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5249F5] transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-[#14B8A6]" aria-hidden="true" />
              <span>{actionLabel}</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
            </a>
          )}

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy Message</span>
                </>
              )}
            </button>

            {hasRealEmail && (
              <a
                href={mailtoHref}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Email Us</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
