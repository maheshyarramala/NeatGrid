import type { CurrencyCode } from "./pricingConfig";

export type ProProductId =
  | "pro-business-bundle"
  | "pro-sales-inventory"
  | "pro-credit-aging"
  | "pro-emi-multi"
  | "pro-expense-gst";

export interface StoreProduct {
  id: ProProductId;
  name: string;
  shortName: string;
  category: string;
  formatLabel: string;
  badge?: string;
  isBundle?: boolean;
  inrPrice: number;
  usdPrice: number;
  inrCompareAt?: number;
  usdCompareAt?: number;
  description: string;
  deliverables: string[];
  enquiryToolOption: string;
  paymentUrlIndia?: string;
  paymentUrlInternational?: string;
}

export const CUSTOM_BRANDING_ADDON = {
  id: "done-for-you-addon",
  title: "Add Custom Shop Categories, Brand Logo & Sample Setup",
  description:
    "We tailor categories, currency, tax columns, and initial sample entries for your business within 48–72 hours.",
  inrPrice: 1500,
  usdPrice: 20,
} as const;

export const PRO_STORE_PRODUCTS: StoreProduct[] = [
  {
    id: "pro-business-bundle",
    name: "All-in-One Small Business Pro Bundle",
    shortName: "All-in-One Pro Bundle",
    category: "Complete 4-Workbook Suite",
    formatLabel: "4 Pro Workbooks (.xlsx) · Excel & Google Sheets",
    badge: "Best Value · 4 Tools Included",
    isBundle: true,
    inrPrice: 999,
    usdPrice: 19,
    inrCompareAt: 2296,
    usdCompareAt: 42,
    description:
      "Every Pro workbook in one pack: linked Sales & Inventory, Customer Credit Aging, Multi-Loan EMI Planner, and GST Expense Ledger—with editable formulas and zero subscriptions.",
    deliverables: [
      "Pro Daily Sales & Stock Control Sheet (₹599 value)",
      "Pro Customer Credit & Aging Ledger (₹499 value)",
      "Pro Multi-Loan & Prepayment Planner (₹499 value)",
      "Pro Business Expense & Tax Category Tracker (₹699 value)",
      "Step-by-step Google Sheets import & setup guide",
    ],
    enquiryToolOption: "Business Cash Flow Dashboard",
  },
  {
    id: "pro-sales-inventory",
    name: "Pro Daily Sales & Stock Control Sheet",
    shortName: "Pro Sales & Stock Sheet",
    category: "Retail & Shop Ops",
    formatLabel: "Excel (.xlsx) · Google Sheets Ready",
    inrPrice: 599,
    usdPrice: 11,
    description:
      "Connects daily Cash, UPI, and Card counter sales with SKU reorder alerts, cost-of-goods margin tracking, and 12-month profit rollups.",
    deliverables: [
      "Daily Cash / UPI / Card reconciliation tab",
      "Auto-linked SKU stock levels & low-stock alerts",
      "Monthly revenue, COGS & gross profit chart",
      "Supplier purchase & restock log",
    ],
    enquiryToolOption: "Daily Sales Tracker",
  },
  {
    id: "pro-credit-aging",
    name: "Pro Customer Credit & Aging Ledger",
    shortName: "Pro Credit & Aging Ledger",
    category: "Accounts Receivable",
    formatLabel: "Excel (.xlsx) · Google Sheets Ready",
    inrPrice: 499,
    usdPrice: 9,
    description:
      "Built for credit-selling shops and wholesalers needing 0–30 / 31–60 / 60+ day overdue buckets, credit limits, and instant statement views.",
    deliverables: [
      "Automatic 30 / 60 / 90+ day overdue aging buckets",
      "Customer credit limit breach warnings",
      "Partial payment & invoice settlement log",
      "Printable per-customer balance statement tab",
    ],
    enquiryToolOption: "Customer Credit Tracker",
  },
  {
    id: "pro-emi-multi",
    name: "Pro Multi-Loan & Prepayment Planner",
    shortName: "Pro Multi-Loan EMI Planner",
    category: "Loan & Finance",
    formatLabel: "Excel (.xlsx) · Google Sheets Ready",
    inrPrice: 499,
    usdPrice: 9,
    description:
      "Compare up to 6 active loans together, model extra lump-sum prepayments or annual EMI step-ups, and track total interest saved.",
    deliverables: [
      "Combined multi-loan monthly obligation calendar",
      "Prepayment & interest-savings scenario simulator",
      "Floating rate adjustment support",
      "Full 30-year amortization & payoff chart",
    ],
    enquiryToolOption: "Loan & EMI Tracker",
  },
  {
    id: "pro-expense-gst",
    name: "Pro Business Expense & Tax Category Tracker",
    shortName: "Pro Expense & GST Sheet",
    category: "Expense Control",
    formatLabel: "Excel (.xlsx) · Google Sheets Ready",
    inrPrice: 699,
    usdPrice: 13,
    description:
      "Organize cash, bank, and UPI outflows across business categories, track vendor payments, monitor monthly budgets, and export GST/tax-ready summaries.",
    deliverables: [
      "Multi-account Cash, Bank & UPI balance reconciliation",
      "Editable tax/GST input-claim category tags",
      "Monthly budget vs actual variance bars",
      "Vendor-wise spend & annual P&L export tab",
    ],
    enquiryToolOption: "Expense Dashboard",
  },
];

export function findStoreProductById(id: ProProductId): StoreProduct {
  return (
    PRO_STORE_PRODUCTS.find((item) => item.id === id) ?? PRO_STORE_PRODUCTS[0]
  );
}

export function formatAmountForCurrency(
  amount: number,
  currency: CurrencyCode
): string {
  if (currency === "INR") {
    return `₹${amount.toLocaleString("en-IN")}`;
  }
  return `$${amount.toLocaleString("en-US")}`;
}

export function buildProOrderWhatsAppMessage(params: {
  product: StoreProduct;
  currency: CurrencyCode;
  includeCustomAddon: boolean;
  sheetPreference: string;
  businessName?: string;
  demoContext?: string;
}): string {
  const base =
    params.currency === "INR"
      ? params.product.inrPrice
      : params.product.usdPrice;
  const addon = params.includeCustomAddon
    ? params.currency === "INR"
      ? CUSTOM_BRANDING_ADDON.inrPrice
      : CUSTOM_BRANDING_ADDON.usdPrice
    : 0;
  const total = base + addon;

  const lines = [
    `Hi NeatGrid! I'd like to order:`,
    `• Product: ${params.product.name} (${formatAmountForCurrency(base, params.currency)})`,
  ];

  if (params.includeCustomAddon) {
    lines.push(
      `• Add-on: ${CUSTOM_BRANDING_ADDON.title} (+${formatAmountForCurrency(addon, params.currency)})`
    );
  }

  lines.push(
    `• Order Total: ${formatAmountForCurrency(total, params.currency)}`,
    `• Format: ${params.sheetPreference}`
  );

  if (params.businessName?.trim()) {
    lines.push(`• Business / Shop: ${params.businessName.trim()}`);
  }

  if (params.demoContext?.trim()) {
    lines.push(`• Tested in Demo: ${params.demoContext.trim()}`);
  }

  lines.push("Please share the payment and instant file delivery details.");
  return lines.join("\n");
}
