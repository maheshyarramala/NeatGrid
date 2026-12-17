import React, { useState, useEffect, useRef } from "react";
import {
  MessageCircle,
  AlertCircle,
  CheckCircle2,
  Lock,
  Copy,
  Check,
  Mail,
} from "lucide-react";
import {
  getWhatsAppUrl,
  isWhatsAppConfigured,
  isEmailConfigured,
} from "../utils/whatsapp";
import { SITE_CONFIG } from "../config/siteConfig";
import { trackConversionEvent } from "../utils/analytics";

const TOOL_OPTIONS = [
  "Loan & EMI Tracker",
  "Expense Dashboard",
  "Daily Sales Tracker",
  "Customer Credit Tracker",
  "Inventory & Stock Management",
  "Freelancer Income & Expense Tracker",
  "Small Business Cash Flow Dashboard",
  "Custom Mini-App",
  "Custom Business Automation",
  "Other",
] as const;

interface FormErrors {
  name?: string;
  whatsapp?: string;
  tool?: string;
  details?: string;
}

export function validateEnquiryFields(input: {
  name: string;
  whatsapp: string;
  tool: string;
  details: string;
}): FormErrors {
  const nextErrors: FormErrors = {};

  if (!input.name.trim() || input.name.trim().length < 2) {
    nextErrors.name = "Please enter your name (at least 2 characters).";
  }

  const rawPhone = input.whatsapp.trim();
  const digits = rawPhone.replace(/[^\d]/g, "");
  if (!rawPhone) {
    nextErrors.whatsapp = "Please enter your WhatsApp number.";
  } else if (!/^[+\d\s()-]+$/.test(rawPhone)) {
    nextErrors.whatsapp =
      "Use digits only (optional +, spaces, or hyphens—no letters).";
  } else if (digits.length < 8 || digits.length > 15 || /^0+$/.test(digits)) {
    nextErrors.whatsapp =
      "Enter a valid phone number (8 to 15 digits, including country code).";
  }

  if (!input.tool.trim()) {
    nextErrors.tool = "Please select a tool.";
  }

  if (!input.details.trim() || input.details.trim().length < 5) {
    nextErrors.details =
      "Briefly describe what you need (at least a few words).";
  }

  return nextErrors;
}

export interface PreselectedEnquiryTool {
  tool: string;
  version: number;
}

interface LeadEnquiryFormProps {
  preselectedTool?: PreselectedEnquiryTool | null;
}

export const LeadEnquiryForm: React.FC<LeadEnquiryFormProps> = ({
  preselectedTool,
}) => {
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [tool, setTool] = useState<string>("");
  const [details, setDetails] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const formStartedRef = useRef(false);

  const markFormStarted = () => {
    if (!formStartedRef.current) {
      formStartedRef.current = true;
      trackConversionEvent("enquiry_form_started", tool || "direct");
    }
  };

  useEffect(() => {
    if (preselectedTool?.tool) {
      setTool(preselectedTool.tool);
      setErrors((prev) => ({ ...prev, tool: undefined }));
    }
  }, [preselectedTool]);
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "opened" | "config_missing";
    text: string;
    previewMessage?: string;
    waHref?: string;
  } | null>(null);

  const handleCopyPreview = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setStatusMessage(null);
    setCopied(false);

    const validationErrors = validateEnquiryFields({
      name,
      whatsapp,
      tool,
      details,
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      trackConversionEvent(
        "enquiry_validation_failed",
        Object.keys(validationErrors).join(",")
      );
      return;
    }

    const composedMessage = [
      `Hi ${SITE_CONFIG.businessName}! I'd like a customized tool.`,
      `Name: ${name.trim()}`,
      `WhatsApp: ${whatsapp.trim()}`,
      `Interested In: ${tool}`,
      `Requirements: ${details.trim()}`,
    ].join("\n");

    const waUrl = getWhatsAppUrl(composedMessage);

    if (!isWhatsAppConfigured() || !waUrl) {
      setStatusMessage({
        type: "config_missing",
        text: `WhatsApp number is not configured yet in src/config/siteConfig.ts (replace "${SITE_CONFIG.whatsappNumber}" with your active number). Your enquiry has not been sent automatically—copy your message below or send it via email.`,
        previewMessage: composedMessage,
      });
      return;
    }

    trackConversionEvent("whatsapp_cta_clicked", "enquiry_form");
    const openedWindow = window.open(waUrl, "_blank", "noopener,noreferrer");
    setStatusMessage({
      type: "opened",
      text: openedWindow
        ? "WhatsApp opened with your pre-filled enquiry. Send the message inside WhatsApp to complete your request."
        : "Your enquiry message is ready. Click the link below to open WhatsApp and send your message.",
      waHref: waUrl,
    });
  };

  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:p-8">
      <div className="text-center">
        <p className="text-sm font-semibold text-[#635BFF]">
          Custom Tool Enquiry
        </p>
        <h2
          id="custom-enquiry-heading"
          className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl"
        >
          Need Something Customized?
        </h2>
        <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-[#64748B] sm:text-base">
          These free templates are a starting point. We can customize the
          categories, calculations, dashboards and workflow around your
          business.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="enquiry-name"
              className="block text-sm font-medium text-[#0F172A] mb-1.5"
            >
              Name <span className="text-red-600">*</span>
            </label>
            <input
              id="enquiry-name"
              type="text"
              value={name}
              onChange={(e) => {
                markFormStarted();
                setName(e.target.value);
                if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
              }}
              placeholder="Your full name"
              aria-invalid={Boolean(errors.name)}
              className="w-full min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#635BFF] focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600">{errors.name}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="enquiry-whatsapp"
              className="block text-sm font-medium text-[#0F172A] mb-1.5"
            >
              WhatsApp Number <span className="text-red-600">*</span>
            </label>
            <input
              id="enquiry-whatsapp"
              type="tel"
              value={whatsapp}
              onChange={(e) => {
                markFormStarted();
                setWhatsapp(e.target.value);
                if (errors.whatsapp)
                  setErrors((p) => ({ ...p, whatsapp: undefined }));
              }}
              placeholder="e.g. +91 98765 43210"
              aria-invalid={Boolean(errors.whatsapp)}
              className="w-full min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#635BFF] focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20"
            />
            {errors.whatsapp && (
              <p className="mt-1 text-xs text-red-600">{errors.whatsapp}</p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="enquiry-tool"
            className="block text-sm font-medium text-[#0F172A] mb-1.5"
          >
            What tool are you interested in?{" "}
            <span className="text-red-600">*</span>
          </label>
          <select
            id="enquiry-tool"
            value={tool}
            onChange={(e) => {
              markFormStarted();
              setTool(e.target.value);
              if (errors.tool) setErrors((p) => ({ ...p, tool: undefined }));
            }}
            aria-invalid={Boolean(errors.tool)}
            className="w-full min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#635BFF] focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20"
          >
            <option value="">Select a tool...</option>
            {TOOL_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errors.tool && (
            <p className="mt-1 text-xs text-red-600">{errors.tool}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="enquiry-details"
            className="block text-sm font-medium text-[#0F172A] mb-1.5"
          >
            Tell us what you need <span className="text-red-600">*</span>
          </label>
          <textarea
            id="enquiry-details"
            rows={3}
            value={details}
            onChange={(e) => {
              markFormStarted();
              setDetails(e.target.value);
              if (errors.details)
                setErrors((p) => ({ ...p, details: undefined }));
            }}
            placeholder="Share your workflow, categories, or features you'd like customized..."
            aria-invalid={Boolean(errors.details)}
            className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#635BFF] focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20"
          />
          {errors.details && (
            <p className="mt-1 text-xs text-red-600">{errors.details}</p>
          )}
        </div>

        {statusMessage && (
          <div
            role="status"
            className={`rounded-xl border p-4 text-xs leading-relaxed ${
              statusMessage.type === "config_missing"
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "border-[#16A34A]/25 bg-[#16A34A]/[0.06] text-[#15803D]"
            }`}
          >
            <div className="flex items-start gap-2.5">
              {statusMessage.type === "config_missing" ? (
                <AlertCircle
                  className="h-4 w-4 shrink-0 text-amber-600 mt-0.5"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#16A34A] mt-0.5"
                  aria-hidden="true"
                />
              )}
              <div className="w-full space-y-2.5">
                <p className="font-medium">{statusMessage.text}</p>
                {statusMessage.type === "config_missing" &&
                  statusMessage.previewMessage && (
                    <>
                      <pre className="whitespace-pre-wrap rounded-lg border border-amber-200 bg-white p-2.5 font-sans text-[11px] text-[#0F172A]">
                        {statusMessage.previewMessage}
                      </pre>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyPreview(statusMessage.previewMessage!)
                          }
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-amber-100/50 transition-colors"
                        >
                          {copied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy Message</span>
                            </>
                          )}
                        </button>
                        {isEmailConfigured() && (
                          <a
                            href={`mailto:${SITE_CONFIG.supportEmail}?subject=${encodeURIComponent(
                              `Custom Tool Enquiry - ${tool}`
                            )}&body=${encodeURIComponent(
                              statusMessage.previewMessage
                            )}`}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            <span>Send by Email</span>
                          </a>
                        )}
                      </div>
                    </>
                  )}
                {statusMessage.type === "opened" && statusMessage.waHref && (
                  <a
                    href={statusMessage.waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block font-semibold underline"
                  >
                    Open WhatsApp Message
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#635BFF] px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-[#5249F5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] focus-visible:ring-offset-2"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Send Enquiry on WhatsApp</span>
          </button>
        </div>

        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-[#64748B] pt-1">
          <Lock className="h-3.5 w-3.5 shrink-0 text-[#14B8A6]" aria-hidden="true" />
          <span>
            Your information is shared only when you choose to open and send the
            WhatsApp message.
          </span>
        </p>
      </form>
    </div>
  );
};
