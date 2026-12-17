import React from "react";
import { ServiceCard, type ServiceItem } from "./ServiceCard";

interface ServicesProps {
  onOpenWhatsApp: (message: string) => void;
}

const SERVICES_LIST: ServiceItem[] = [
  {
    id: "loan-tracker",
    tag: "Personal Finance",
    title: "Loan & EMI Debt Payoff Tracker",
    description:
      "Take control of your loans with a clear repayment dashboard. Track EMIs, extra payments, outstanding balances and interest savings.",
    features: [
      "EMI tracking",
      "Extra payment tracking",
      "Loan balance overview",
      "Interest-saving calculations",
      "Repayment progress dashboard",
    ],
    ctaLabel: "Customize This Tool",
    whatsappMessage: "Hi! I'm interested in a customized Loan & EMI Tracker.",
    previewType: "loan",
  },
  {
    id: "cash-flow-dashboard",
    tag: "Small Business",
    title: "Small Business Cash-Flow Dashboard",
    description:
      "Understand where your business money goes. Track daily sales, expenses, pending dues and monthly profit in one organized dashboard.",
    features: [
      "Daily sales tracking",
      "Expense management",
      "Customer credit tracking",
      "Monthly profit summary",
      "Cash-flow overview",
    ],
    ctaLabel: "Customize This Tool",
    whatsappMessage: "Hi! I need a Small Business Cash-Flow Dashboard.",
    previewType: "cashflow",
  },
  {
    id: "custom-mini-app",
    tag: "Custom Solutions",
    title: "Custom Mini-App & Shop Management Tool",
    description:
      "Replace scattered notebooks and spreadsheets with a simple digital system designed around your business.",
    features: [
      "Custom workflows",
      "Inventory tracking",
      "Sales and purchase records",
      "Customer management",
      "Business-specific dashboards",
    ],
    ctaLabel: "Discuss Your Project",
    whatsappMessage: "Hi! I want to discuss a custom mini-app for my business.",
    previewType: "miniapp",
  },
];

export const Services: React.FC<ServicesProps> = ({ onOpenWhatsApp }) => {
  return (
    <section
      id="services"
      className="border-b border-[#E2E8F0] bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-[#635BFF]">What We Build</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Tools Built for Your Everyday Work.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#64748B] sm:text-lg">
            From simple trackers to customized mini-apps, get exactly what
            your workflow needs.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES_LIST.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              onOpenWhatsApp={onOpenWhatsApp}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
