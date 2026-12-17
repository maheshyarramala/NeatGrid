import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    id: "what-tools-built",
    question: "What tools do you build?",
    answer:
      "We build practical Excel and Google Sheets trackers, Notion dashboards, and lightweight custom browser mini-apps for daily sales, customer credit/dues, expense tracking, loan EMI management, inventory control, freelancer workflows, and small business cash flow.",
  },
  {
    id: "how-free-templates-work",
    question: "How do free templates work?",
    answer:
      "You can download all four starter Excel (.xlsx) workbooks directly with zero signup or registration. They work offline in Microsoft Excel or can be imported into Google Sheets via File → Import → Upload. Whenever you want custom categories, extra modules, or a tailored workflow, you can request customization.",
  },
  {
    id: "customize-existing-spreadsheet",
    question: "Can you customize an existing spreadsheet?",
    answer:
      "Yes. We can review your existing messy Excel or Google Sheets workflow, fix broken references, separate raw entry tabs from automated summary dashboards, add dropdown validations, and build formulas tailored around your categories.",
  },
  {
    id: "delivery-time",
    question: "How long does delivery take?",
    answer:
      "Most standard customized spreadsheet projects are delivered within 48–72 hours after requirements, categories, and sample inputs are confirmed. Larger custom mini-apps require additional development time, which we agree upon clearly upfront.",
  },
  {
    id: "how-pricing-works",
    question: "How does pricing work?",
    answer:
      "Packages follow clear, transparent ranges depending on complexity—from Ready Templates and Done-For-You spreadsheet setups (one-time fee, no recurring software license from us) to Custom Mini-Apps and optional Monthly Care Retainers. Final scope and exact price are always confirmed before starting.",
  },
  {
    id: "data-privacy",
    question: "Is my business data kept private?",
    answer:
      "Yes. All interactive demos and calculators on this website run strictly inside your browser with local sample data—nothing is uploaded to a server. During custom builds, we work with anonymized or sample data whenever practical. Never share bank PINs, passwords, or sensitive credentials.",
  },
  {
    id: "demo-before-requesting",
    question: "Can I see a demo before requesting a tool?",
    answer:
      "Yes. You can test the interactive Small Shop Sales Dashboard, Customer Credit Manager, Inventory & Stock Tracker, Loan & EMI Prepayment Calculator, and Cash-Flow Estimator live in your browser before messaging us.",
  },
  {
    id: "custom-mini-app-vs-spreadsheet",
    question: "What happens if I need a custom mini-app instead of a spreadsheet?",
    answer:
      "If spreadsheets start causing formula breakage on mobile devices or you need strict input checks (such as blocking negative stock or accidental over-payments), we can build a lightweight browser mini-app tailored to your workflow. We discuss required screens, storage, timeline, and pricing before building.",
  },
];

export const FAQ: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="border-b border-[#E2E8F0] bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold text-[#635BFF]">Questions</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Frequently Asked Questions.
          </h2>
        </div>

        <div className="mt-10 divide-y divide-[#E2E8F0] rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-button-${item.id}`;

            return (
              <div
                key={item.id}
                className={isOpen ? "bg-[#F8FAFC]/80" : "bg-white"}
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#635BFF] sm:px-6"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-5 w-5 shrink-0 text-[#64748B] transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#635BFF]" : ""
                      }`}
                    />
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className="px-5 pb-5 text-sm leading-relaxed text-[#475569] sm:px-6"
                >
                  {item.answer}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
