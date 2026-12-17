import React from "react";
import { FREE_TEMPLATES } from "../config/templatesConfig";
import { TemplateCard } from "./TemplateCard";

interface FreeTemplatesProps {
  onNavigate?: (path: string) => void;
  onRequestCustomization?: (toolOption: string) => void;
}

export const FreeTemplates: React.FC<FreeTemplatesProps> = ({
  onNavigate,
  onRequestCustomization,
}) => {
  return (
    <section
      id="free-templates"
      aria-labelledby="free-templates-heading"
      className="border-b border-[#E2E8F0] bg-[#F8FAFC] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-[#14B8A6]">
            Free Starter Library
          </p>
          <h2
            id="free-templates-heading"
            className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl"
          >
            Free Business Tools &amp; Templates
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#64748B] sm:text-lg">
            Start with free business templates. Upgrade to a customized solution
            when you need more.
          </p>
        </div>

        {/* 4-column desktop, 2-column tablet, 1-column mobile grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {FREE_TEMPLATES.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onNavigate={onNavigate}
              onRequestCustomization={onRequestCustomization}
            />
          ))}
        </div>

        <div className="mt-8 space-y-2 text-center">
          <p className="text-xs font-medium text-[#64748B]">
            Free templates. No registration or email gate required. Download and
            start using them immediately.
          </p>
          <p className="mx-auto max-w-2xl text-xs leading-relaxed text-[#64748B]">
            Download the Excel file. To use it in Google Sheets, open Google
            Sheets, select{" "}
            <span className="font-semibold text-[#0F172A]">
              File → Import → Upload
            </span>
            , and upload the downloaded XLSX file.{" "}
            <a
              href="#pro-store"
              className="font-semibold text-[#635BFF] hover:underline whitespace-nowrap"
            >
              Need multi-loan, GST, or aging Pro editions? View Pro Store →
            </a>
          </p>
        </div>
      </div>
    </section>
  );
};

