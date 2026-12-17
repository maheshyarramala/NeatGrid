export type ProductPreviewType =
  | "emi"
  | "sales"
  | "credit"
  | "inventory"
  | "freelancer"
  | "cashflow"
  | "shopapp"
  | "automation";

export type DemoTarget =
  | { section: "product-demos"; tab: "sales" | "credit" | "inventory" }
  | { section: "live-demo"; tab: "loan" | "cashflow" };

export interface ProductShowcaseItem {
  id: string;
  name: string;
  category: string;
  description: string;
  features: string[];
  intendedCustomer: string;
  previewType: ProductPreviewType;
  enquiryToolOption: string;
  demoTarget?: DemoTarget;
}

export interface IndustrySolutionItem {
  id: string;
  segment: string;
  problems: string[];
  solutions: string[];
  ctaLabel: string;
  enquiryToolOption: string;
}

export interface BeforeAfterItem {
  id: string;
  title: string;
  oldWorkflow: string;
  problem: string;
  improvedWorkflow: string;
  benefit: string;
}

export const SHOWCASE_PRODUCTS: ProductShowcaseItem[] = [
  {
    id: "loan-emi-tracker",
    name: "Loan & EMI Management Tracker",
    category: "Loans & Finance",
    description:
      "Track multiple loans, scheduled EMIs, extra prepayments and reducing-balance payoff timelines in one clear dashboard.",
    features: [
      "Scheduled vs actual EMI log",
      "Extra principal prepayment simulation",
      "Remaining tenure & interest overview",
      "Clear repayment progress view",
    ],
    intendedCustomer: "Borrowers, families & small business owners",
    previewType: "emi",
    enquiryToolOption: "Loan & EMI Tracker",
    demoTarget: { section: "live-demo", tab: "loan" },
  },
  {
    id: "daily-sales-expense-dashboard",
    name: "Daily Sales & Expense Dashboard",
    category: "Retail & Shop Ops",
    description:
      "Record daily Cash, UPI and other sales separately from shop expenses to see clear daily and monthly profit.",
    features: [
      "Cash, UPI & card payment breakdown",
      "Daily expense entry separation",
      "Automatic profit & daily average calculation",
      "Date & payment-mode filtering",
    ],
    intendedCustomer: "Kirana shops, cafes & local retailers",
    previewType: "sales",
    enquiryToolOption: "Daily Sales Tracker",
    demoTarget: { section: "product-demos", tab: "sales" },
  },
  {
    id: "customer-credit-manager",
    name: "Customer Credit & Dues Manager",
    category: "Receivables & Dues",
    description:
      "Replace scattered credit notebooks with structured customer ledgers, partial payment logs and overdue status flags.",
    features: [
      "Customer-wise credit limit & ledger",
      "Partial & full collection history",
      "Automatic overdue status by due date",
      "Searchable outstanding dues summary",
    ],
    intendedCustomer: "Wholesale traders & credit-selling shops",
    previewType: "credit",
    enquiryToolOption: "Customer Credit Tracker",
    demoTarget: { section: "product-demos", tab: "credit" },
  },
  {
    id: "inventory-stock-management",
    name: "Inventory & Stock Management",
    category: "Stock & Inventory",
    description:
      "Monitor opening stock, incoming purchases and daily sales to catch low-stock items before you run out.",
    features: [
      "SKU catalog with cost & selling prices",
      "Stock-in and stock-out movement log",
      "Low-stock & out-of-stock alerts",
      "Inventory cost vs selling value view",
    ],
    intendedCustomer: "Hardware stores, distributors & boutiques",
    previewType: "inventory",
    enquiryToolOption: "Inventory & Stock Management",
    demoTarget: { section: "product-demos", tab: "inventory" },
  },
  {
    id: "freelancer-income-tracker",
    name: "Freelancer Income & Expense Tracker",
    category: "Solo Professionals",
    description:
      "Keep client invoices, pending retainers and work expenses organized across projects without complex accounting suites.",
    features: [
      "Client-wise project fee tracking",
      "Pending vs received payment status",
      "Work expense & subscription log",
      "Monthly net income overview",
    ],
    intendedCustomer: "Freelancers, consultants & independent creators",
    previewType: "freelancer",
    enquiryToolOption: "Freelancer Income & Expense Tracker",
  },
  {
    id: "small-business-cashflow",
    name: "Small Business Cash Flow Dashboard",
    category: "Cash Flow & Planning",
    description:
      "See money coming in, money going out and pending receivables side by side so you can plan upcoming obligations confidently.",
    features: [
      "Monthly inflow & outflow summary",
      "Pending dues impact on cash in hand",
      "Expense category breakdown",
      "Monthly net cash position indicator",
    ],
    intendedCustomer: "Service studios & growing small businesses",
    previewType: "cashflow",
    enquiryToolOption: "Small Business Cash Flow Dashboard",
    demoTarget: { section: "live-demo", tab: "cashflow" },
  },
  {
    id: "custom-shop-mini-app",
    name: "Custom Shop Management Mini-App",
    category: "Custom Mini-Apps",
    description:
      "Combine daily sales, stock movement, supplier purchases and customer credit inside a lightweight browser app built for your counter.",
    features: [
      "Unified sales, stock & customer tabs",
      "Fast keyboard & mobile entry forms",
      "Custom categories & payment modes",
      "Runs smoothly in browser or Google Sheets",
    ],
    intendedCustomer: "Multi-item shops replacing paper registers",
    previewType: "shopapp",
    enquiryToolOption: "Custom Mini-App",
    demoTarget: { section: "product-demos", tab: "sales" },
  },
  {
    id: "custom-business-automation",
    name: "Custom Business Automation Solutions",
    category: "Workflow Automation",
    description:
      "Turn repetitive weekly copy-pasting, manual totals and status follow-ups into structured dashboards and one-click templates.",
    features: [
      "Tailored multi-sheet summary formulas",
      "Automated status & threshold highlighting",
      "Clean data-entry templates for staff",
      "Customized workflow documentation",
    ],
    intendedCustomer: "Teams outgrowing manual spreadsheet edits",
    previewType: "automation",
    enquiryToolOption: "Custom Business Automation",
  },
];

export const INDUSTRY_SOLUTIONS: IndustrySolutionItem[] = [
  {
    id: "small-shop-owners",
    segment: "Small Shop Owners",
    problems: [
      "Manual daily sales records",
      "Customer dues not tracked properly",
      "Stock confusion",
      "Difficulty calculating daily profit",
    ],
    solutions: [
      "Daily sales tracker",
      "Customer credit manager",
      "Inventory tracker",
      "Shop management mini-app",
    ],
    ctaLabel: "Explore Shop Solutions",
    enquiryToolOption: "Daily Sales Tracker",
  },
  {
    id: "freelancers",
    segment: "Freelancers",
    problems: [
      "Unorganized income and expenses",
      "Pending client payments",
      "Difficult monthly financial tracking",
    ],
    solutions: [
      "Freelancer income tracker",
      "Expense dashboard",
      "Client payment tracker",
      "Cash-flow dashboard",
    ],
    ctaLabel: "Explore Freelancer Solutions",
    enquiryToolOption: "Freelancer Income & Expense Tracker",
  },
  {
    id: "small-service-businesses",
    segment: "Small Service Businesses",
    problems: [
      "Scattered customer information",
      "Payment follow-ups",
      "Expense tracking",
      "Manual reporting",
    ],
    solutions: [
      "Customer tracker",
      "Payment follow-up tracker",
      "Expense dashboard",
      "Custom mini-app",
    ],
    ctaLabel: "Explore Service Business Solutions",
    enquiryToolOption: "Small Business Cash Flow Dashboard",
  },
  {
    id: "content-creators",
    segment: "Content Creators",
    problems: [
      "Content planning",
      "Sponsorship payment tracking",
      "Income and expense records",
      "Publishing schedules",
    ],
    solutions: [
      "Content calendar",
      "Sponsorship tracker",
      "Creator income dashboard",
      "Custom workflow tracker",
    ],
    ctaLabel: "Explore Creator Solutions",
    enquiryToolOption: "Custom Business Automation",
  },
];

export const BEFORE_AFTER_COMPARISONS: BeforeAfterItem[] = [
  {
    id: "sales-notebook",
    title: "Daily Sales & Profit Tracking",
    oldWorkflow: "Paper-based sales notebook",
    problem:
      "Cash and UPI totals get mixed together, and expenses scribbled on loose slips make end-of-day profit guesswork.",
    improvedWorkflow: "Organized sales dashboard",
    benefit:
      "Separate Sale and Expense entries automatically calculate Cash vs UPI split, total expenses and daily net profit.",
  },
  {
    id: "customer-dues",
    title: "Customer Credit & Collections",
    oldWorkflow: "Manually tracked customer dues",
    problem:
      "Credit entries spread across pages make it easy to miss partial repayments or forget which invoices passed their due date.",
    improvedWorkflow: "Customer credit manager",
    benefit:
      "Every credit note and partial payment updates customer balances automatically and flags overdue accounts immediately.",
  },
  {
    id: "stock-counting",
    title: "Inventory & Reorder Control",
    oldWorkflow: "Manual stock counting",
    problem:
      "Counting shelves only after items run out leads to missed sales, duplicate purchases and unclear stock valuation.",
    improvedWorkflow: "Inventory tracker",
    benefit:
      "Logging stock received and stock sold keeps current quantities updated, warns on low stock and prevents negative counts.",
  },
  {
    id: "expense-records",
    title: "Monthly Expense Visibility",
    oldWorkflow: "Scattered expense records",
    problem:
      "Bills stored across chats, receipts and bank alerts hide how much is spent per category until month-end.",
    improvedWorkflow: "Expense dashboard",
    benefit:
      "Categorized entries roll up into clean monthly totals and category breakdowns so spending stays transparent.",
  },
];
