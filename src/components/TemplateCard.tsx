import React, { useState } from "react";
import { Download, Check, FileSpreadsheet, ArrowRight, CheckCircle2 } from "lucide-react";
import type { FreeTemplateItem } from "../config/templatesConfig";
import { trackConversionEvent } from "../utils/analytics";

interface TemplateCardProps {
  template: FreeTemplateItem;
  onNavigate?: (path: string) => void;
  onRequestCustomization?: (toolOption: string) => void;
}

const TemplateDashboardPreview: React.FC<{
  type: FreeTemplateItem["previewType"];
}> = ({ type }) => {
  if (type === "emi") {
    return (
      <div
        aria-hidden="true"
        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2.5"
      >
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#0F172A]">Loan Progress</span>
          <span className="font-mono-tabular font-semibold text-[#16A34A]">
            58% Paid
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
          <div className="h-full w-[58%] rounded-full bg-[#635BFF]" />
        </div>
        <div className="grid grid-cols-2 gap-2 text-[10px]">
          <div className="rounded-lg border border-[#E2E8F0] bg-white px-2 py-1.5">
            <span className="block text-[#64748B]">Balance</span>
            <span className="font-mono-tabular font-semibold text-[#0F172A]">
              ₹10,50,000
            </span>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-white px-2 py-1.5">
            <span className="block text-[#64748B]">Saved</span>
            <span className="font-mono-tabular font-semibold text-[#16A34A]">
              ₹2,15,000
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (type === "expense") {
    return (
      <div
        aria-hidden="true"
        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2.5"
      >
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#0F172A]">Monthly Spend</span>
          <span className="font-mono-tabular font-semibold text-[#0F172A]">
            ₹21,769
          </span>
        </div>
        <div className="space-y-1.5">
          {[
            { label: "Rent & Bills", pct: 65, color: "bg-[#635BFF]" },
            { label: "Groceries", pct: 32, color: "bg-[#14B8A6]" },
            { label: "Transport", pct: 18, color: "bg-amber-500" },
          ].map((row) => (
            <div key={row.label} className="space-y-0.5">
              <div className="flex justify-between text-[10px] text-[#64748B]">
                <span>{row.label}</span>
                <span className="font-mono-tabular">{row.pct}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                <div
                  style={{ width: `${row.pct}%` }}
                  className={`h-full rounded-full ${row.color}`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === "sales") {
    return (
      <div
        aria-hidden="true"
        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2.5"
      >
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#0F172A]">Shop Sales</span>
          <span className="font-mono-tabular font-semibold text-[#16A34A]">
            +₹49,250
          </span>
        </div>
        <div className="flex items-end gap-1.5 h-10 pt-1">
          <div className="flex-1 rounded-t-xs bg-[#14B8A6] h-[55%]" />
          <div className="flex-1 rounded-t-xs bg-[#635BFF] h-[70%]" />
          <div className="flex-1 rounded-t-xs bg-[#14B8A6] h-[48%]" />
          <div className="flex-1 rounded-t-xs bg-[#635BFF] h-[85%]" />
          <div className="flex-1 rounded-t-xs bg-[#16A34A] h-full" />
          <div className="flex-1 rounded-t-xs bg-[#635BFF] h-[75%]" />
        </div>
        <div className="flex items-center justify-between text-[10px] text-[#64748B] border-t border-[#E2E8F0] pt-1.5">
          <span>UPI &amp; Cash Mix</span>
          <span className="font-mono-tabular font-medium text-[#0F172A]">
            58% UPI · 34% Cash
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2.5"
    >
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-semibold text-[#0F172A]">Receivables</span>
        <span className="font-mono-tabular font-semibold text-amber-700">
          ₹38,700 Due
        </span>
      </div>
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
        <div className="w-[51%] bg-[#16A34A]" />
        <div className="w-[24%] bg-[#635BFF]" />
        <div className="w-[25%] bg-amber-500" />
      </div>
      <div className="grid grid-cols-3 gap-1.5 text-[10px]">
        <div className="rounded-md bg-white border border-[#E2E8F0] px-1.5 py-1 text-center">
          <span className="block text-[#16A34A] font-semibold">Paid</span>
          <span className="font-mono-tabular text-[#0F172A]">51%</span>
        </div>
        <div className="rounded-md bg-white border border-[#E2E8F0] px-1.5 py-1 text-center">
          <span className="block text-[#635BFF] font-semibold">Partial</span>
          <span className="font-mono-tabular text-[#0F172A]">24%</span>
        </div>
        <div className="rounded-md bg-white border border-[#E2E8F0] px-1.5 py-1 text-center">
          <span className="block text-amber-700 font-semibold">Overdue</span>
          <span className="font-mono-tabular text-[#0F172A]">25%</span>
        </div>
      </div>
    </div>
  );
};

export const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  onNavigate,
  onRequestCustomization,
}) => {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownloadClick = () => {
    trackConversionEvent("free_template_downloaded", template.id);
    setDownloaded(true);
  };

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      {/* Unboxed Category + Free Indicator */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-[#64748B]">
          {template.category}
        </span>
        <span className="font-semibold text-[#16A34A]">Free</span>
      </div>

      {/* Template Title */}
      <h3 className="mt-2 font-display text-lg font-bold text-[#0F172A]">
        {template.title}
      </h3>

      <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
        {template.description}
      </p>

      {/* Matching Dashboard Illustration */}
      <div className="mt-4">
        <TemplateDashboardPreview type={template.previewType} />
      </div>

      {/* Problem Solved & Target User */}
      <div className="mt-4 space-y-1.5 rounded-xl bg-[#F8FAFC] p-3 text-xs leading-relaxed text-[#475569]">
        <p>
          <span className="font-semibold text-[#0F172A]">Problem solved: </span>
          {template.problemSolved}
        </p>
        <p>
          <span className="font-semibold text-[#0F172A]">Ideal for: </span>
          {template.idealFor}
        </p>
      </div>

      {/* Key Features */}
      <ul className="mt-4 flex-1 space-y-2 border-t border-[#E2E8F0] pt-4">
        {template.features.map((feature) => (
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

      {/* File Format & Direct Download CTA */}
      <div className="mt-5 border-t border-[#E2E8F0] pt-4 space-y-3">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B]">
          <FileSpreadsheet
            className="h-3.5 w-3.5 shrink-0 text-[#635BFF]"
            aria-hidden="true"
          />
          <span>{template.fileType}</span>
        </div>

        <a
          href={template.filePath}
          download={template.filename}
          onClick={handleDownloadClick}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#635BFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{template.ctaLabel}</span>
        </a>

        {downloaded ? (
          <div
            role="status"
            className="rounded-xl border border-[#16A34A]/25 bg-[#16A34A]/[0.06] p-3 text-xs leading-relaxed text-[#0F172A] space-y-2"
          >
            <p className="flex items-start gap-1.5 font-medium text-[#15803D]">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>Template download started. {template.postDownloadPrompt}</span>
            </p>
            {onRequestCustomization ? (
              <button
                type="button"
                onClick={() =>
                  onRequestCustomization(template.enquiryToolOption)
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#635BFF] hover:underline"
              >
                <span>Get a Custom Solution</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <a
                href="#custom-enquiry"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#635BFF] hover:underline"
              >
                <span>Get a Custom Solution</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        ) : (
          <a
            href={template.relatedSolutionPath}
            onClick={(event) => {
              if (
                onNavigate &&
                !event.metaKey &&
                !event.ctrlKey &&
                !event.shiftKey &&
                !event.altKey &&
                event.button === 0
              ) {
                event.preventDefault();
                onNavigate(template.relatedSolutionPath);
              }
            }}
            className="inline-flex w-full items-center justify-center gap-1 text-[11px] font-medium text-[#64748B] hover:text-[#635BFF] transition-colors py-1"
          >
            <span>{template.relatedSolutionLabel}</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
};
