import React from "react";
import { Check, ArrowUpRight } from "lucide-react";

export interface ServiceItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  features: string[];
  ctaLabel: string;
  whatsappMessage: string;
  previewType: "loan" | "cashflow" | "miniapp";
}

interface ServiceCardProps {
  service: ServiceItem;
  onOpenWhatsApp: (message: string) => void;
}

const ServiceMiniPreview: React.FC<{ type: ServiceItem["previewType"] }> = ({
  type,
}) => {
  if (type === "loan") {
    return (
      <div
        aria-hidden="true"
        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
      >
        <div className="flex items-center justify-between text-[11px] text-[#64748B]">
          <span>Payoff Progress</span>
          <span className="font-mono-tabular font-semibold text-[#16A34A]">
            42% Paid
          </span>
        </div>
        <div className="mt-2 h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
          <div className="h-full w-[42%] rounded-full bg-[#635BFF]" />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
          <div className="rounded-lg bg-white border border-[#E2E8F0] px-2.5 py-2">
            <span className="text-[#64748B] block">Monthly EMI</span>
            <span className="font-mono-tabular font-semibold text-[#0F172A]">
              ₹9,650
            </span>
          </div>
          <div className="rounded-lg bg-white border border-[#E2E8F0] px-2.5 py-2">
            <span className="text-[#64748B] block">Interest Saved</span>
            <span className="font-mono-tabular font-semibold text-[#16A34A]">
              ₹4,82,100
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (type === "cashflow") {
    return (
      <div
        aria-hidden="true"
        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
      >
        <div className="flex items-center justify-between text-[11px] text-[#64748B]">
          <span>Monthly Snapshot</span>
          <span className="font-mono-tabular font-semibold text-[#0F172A]">
            Net +₹75,000
          </span>
        </div>
        <div className="mt-2.5 flex items-end gap-1.5 h-10">
          <div className="flex-1 rounded-t-sm bg-[#635BFF] h-full" />
          <div className="flex-1 rounded-t-sm bg-[#635BFF]/75 h-[72%]" />
          <div className="flex-1 rounded-t-sm bg-[#14B8A6] h-[54%]" />
          <div className="flex-1 rounded-t-sm bg-[#635BFF] h-[88%]" />
          <div className="flex-1 rounded-t-sm bg-[#14B8A6] h-[48%]" />
          <div className="flex-1 rounded-t-sm bg-[#16A34A] h-[92%]" />
        </div>
        <div className="mt-2.5 flex items-center justify-between text-[11px] border-t border-[#E2E8F0] pt-2 text-[#475569]">
          <span>Pending Dues</span>
          <span className="font-mono-tabular font-semibold text-amber-700">
            ₹15,000
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
    >
      <div className="flex items-center justify-between text-[11px] text-[#64748B]">
        <span>Shop Stock &amp; Sales</span>
        <span className="font-mono-tabular font-semibold text-[#635BFF]">
          32 Items
        </span>
      </div>
      <div className="mt-2.5 space-y-1.5">
        <div className="flex items-center justify-between rounded-lg bg-white border border-[#E2E8F0] px-2.5 py-1.5 text-[11px]">
          <span className="font-medium text-[#0F172A]">Daily Bill #108</span>
          <span className="font-mono-tabular text-[#16A34A] font-semibold">
            +₹3,450
          </span>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-white border border-[#E2E8F0] px-2.5 py-1.5 text-[11px]">
          <span className="font-medium text-[#0F172A]">Low Stock Alert</span>
          <span className="font-mono-tabular text-amber-700 font-semibold">
            4 units left
          </span>
        </div>
      </div>
    </div>
  );
};

export const ServiceCard: React.FC<ServiceCardProps> = ({
  service,
  onOpenWhatsApp,
}) => {
  return (
    <article className="group flex h-full flex-col rounded-2xl border border-[#E2E8F0] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      {/* Unboxed category kicker */}
      <p className="text-xs font-semibold tracking-tight text-[#635BFF]">
        {service.tag}
      </p>

      <h3 className="mt-2 font-display text-xl font-bold text-[#0F172A]">
        {service.title}
      </h3>

      <p className="mt-2.5 text-sm leading-relaxed text-[#64748B]">
        {service.description}
      </p>

      {/* Original CSS Dashboard Illustration */}
      <div className="mt-5">
        <ServiceMiniPreview type={service.previewType} />
      </div>

      {/* Feature List */}
      <ul className="mt-5 flex-1 space-y-2.5 border-t border-[#E2E8F0] pt-5">
        {service.features.map((feature) => (
          <li
            key={feature}
            className="flex items-start gap-2.5 text-sm text-[#475569]"
          >
            <Check
              className="mt-0.5 h-4 w-4 shrink-0 text-[#14B8A6]"
              aria-hidden="true"
            />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      {/* Card CTA */}
      <div className="mt-6 pt-2">
        <button
          type="button"
          onClick={() => onOpenWhatsApp(service.whatsappMessage)}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:border-[#635BFF] hover:bg-[#635BFF] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
        >
          <span>{service.ctaLabel}</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};
