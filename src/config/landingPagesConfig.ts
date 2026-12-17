import type { DemoTarget, ProductPreviewType } from "./productsConfig";

export interface LandingFaqItem {
  question: string;
  answer: string;
}

export interface SeoLandingPageData {
  path: string;
  slug: string;
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  h1: string;
  lead: string;
  problemTitle: string;
  problems: string[];
  solutionTitle: string;
  solutionSummary: string;
  features: string[];
  benefits: string[];
  previewType: ProductPreviewType;
  demoTarget?: DemoTarget;
  relatedTemplateId?: string;
  enquiryToolOption: string;
  whatsappMessage: string;
  recommendedPackageIds: string[];
  faqs: LandingFaqItem[];
}

export const SEO_LANDING_PAGES: SeoLandingPageData[] = [
  {
    path: "/solutions/shop-management",
    slug: "shop-management",
    seoTitle:
      "Small Shop Management Tools & Daily Sales Trackers | NeatGrid",
    seoDescription:
      "Practical shop management tools for local retailers. Track daily Cash and UPI sales, expenses, stock levels, and customer dues without complicated billing software.",
    eyebrow: "Retail & Local Shop Solutions",
    h1: "Simple Shop Management Tools Built Around Your Counter",
    lead: "Keep daily sales, Cash vs UPI collections, shop expenses, stock counts, and customer credit organized without paying for bloated software.",
    problemTitle: "Why Paper Registers and Generic Apps Slow Shops Down",
    problems: [
      "Cash and UPI collections get written in different places, making daily closing reconciliation slow.",
      "Shop expenses taken directly from the cash drawer are missed when calculating actual daily profit.",
      "Staff struggle with complex accounting menus built for large enterprises instead of quick counter entry.",
    ],
    solutionTitle: "A Practical Daily System Tailored to How Your Shop Runs",
    solutionSummary:
      "We configure clean Excel/Google Sheets trackers or a lightweight browser mini-app where Cash, UPI, expenses, and dues flow into one daily summary screen.",
    features: [
      "Separate Cash, UPI, and card/other sales entry",
      "Expense deduction for clear daily profit estimates",
      "Monthly sales & expense summaries",
      "Optional customer credit and stock modules",
    ],
    benefits: [
      "Check daily totals and profit in seconds at closing time",
      "Share clean sheets with partners or accountants anytime",
      "Start from our free Excel starter or request custom fields",
    ],
    previewType: "shopapp",
    demoTarget: { section: "product-demos", tab: "sales" },
    relatedTemplateId: "free-daily-sales-tracker",
    enquiryToolOption: "Daily Sales Tracker",
    whatsappMessage:
      "Hi! I checked your Small Shop Management page and want to discuss a custom shop tracker or mini-app.",
    recommendedPackageIds: ["ready-template", "done-for-you", "custom-mini-app"],
    faqs: [
      {
        question: "Do I need an internet connection to run a shop spreadsheet?",
        answer:
          "Excel templates work offline on any Windows/Mac computer or Excel mobile app. Google Sheets requires internet for cloud syncing, while browser mini-apps can store local workspace data once loaded.",
      },
      {
        question: "Can you separate morning and evening shifts or multiple counters?",
        answer:
          "Yes. During customization, we can add shift fields, staff names, or counter tabs so each counter's collections roll into one total.",
      },
      {
        question: "Can I start with the free sales template first?",
        answer:
          "Yes. Download the free Small Shop Daily Sales Tracker directly with zero signup, and upgrade whenever you need custom categories or combined stock and credit tracking.",
      },
    ],
  },
  {
    path: "/solutions/freelancer-trackers",
    slug: "freelancer-trackers",
    seoTitle:
      "Freelancer Income & Expense Tracker Templates & Custom Tools | NeatGrid",
    seoDescription:
      "Track client invoices, pending retainers, work expenses, and monthly cash flow with practical freelancer income and expense trackers built for solo professionals.",
    eyebrow: "Freelancers & Independent Consultants",
    h1: "Freelancer Income & Expense Trackers Without Accounting Bloat",
    lead: "Monitor project retainers, pending client invoices, software subscriptions, and net monthly earnings in one straightforward dashboard.",
    problemTitle: "Where Solo Professionals Lose Track of Project Finances",
    problems: [
      "Pending milestone payments get buried across email threads and chat messages.",
      "Recurring tool subscriptions and contractor payouts eat into margins unnoticed.",
      "Quarterly tax preparation becomes stressful when income and receipts live in separate folders.",
    ],
    solutionTitle: "One Organized Hub for Clients, Invoices & Monthly Net Cash",
    solutionSummary:
      "Get a clean freelancer income and expense spreadsheet or custom dashboard categorized around your clients, billing currencies, and tax categories.",
    features: [
      "Client & project fee ledger with Pending/Paid status",
      "Work expense & subscription categorization",
      "Multi-currency INR/USD support when customized",
      "Monthly net income and cash-flow summary",
    ],
    benefits: [
      "See every unpaid invoice and due date on a single screen",
      "Separate personal spending from work expenses cleanly",
      "Export organized summaries whenever you need them",
    ],
    previewType: "freelancer",
    demoTarget: { section: "live-demo", tab: "cashflow" },
    relatedTemplateId: "free-expense-tracker",
    enquiryToolOption: "Freelancer Income & Expense Tracker",
    whatsappMessage:
      "Hi! I'm interested in a customized Freelancer Income & Expense Tracker.",
    recommendedPackageIds: ["ready-template", "done-for-you"],
    faqs: [
      {
        question: "Can it track both INR domestic and USD international clients?",
        answer:
          "Yes. We can configure separate currency columns and exchange-rate fields inside a customized Done-For-You spreadsheet.",
      },
      {
        question: "Do I have to pay monthly software fees?",
        answer:
          "No. Delivered Excel, Google Sheets, and Notion setups have no recurring subscription fee from us.",
      },
      {
        question: "Is the Cash-Flow Estimator connected to any server?",
        answer:
          "No. All interactive calculators and demos run strictly inside your browser without uploading your financial numbers.",
      },
    ],
  },
  {
    path: "/solutions/small-business-finance",
    slug: "small-business-finance",
    seoTitle:
      "Small Business Expense & Cash Flow Management Tools | NeatGrid",
    seoDescription:
      "Practical business expense trackers and monthly cash-flow dashboards for small teams. Understand inflows, outflows, budgets, and loan EMIs clearly.",
    eyebrow: "Small Business Finance",
    h1: "Business Expense & Cash Flow Tools for Clear Monthly Decisions",
    lead: "Bring scattered receipts, vendor bills, loan EMIs, and monthly cash inflows into a single structured overview.",
    problemTitle: "Why Profit on Paper Still Leaves Cash Tight",
    problems: [
      "Unpaid customer credit and lumpy vendor bills create cash crunches even during busy sales months.",
      "Unbudgeted category spending goes unnoticed without monthly budget-vs-actual variance views.",
      "Existing loans and extra principal repayments aren't factored into monthly cash planning.",
    ],
    solutionTitle: "Clear Visibility Across Cash In, Expenses, and Loan Commitments",
    solutionSummary:
      "Combine our Daily Expense Tracker, Cash-Flow Estimator logic, and EMI reduction planning into a clean dashboard tuned to your operating categories.",
    features: [
      "Category-wise budget vs actual expense variance",
      "Monthly cash inflow, outflow & receivables view",
      "Loan EMI and extra prepayment tracking",
      "Compatible with Microsoft Excel & Google Sheets",
    ],
    benefits: [
      "Spot rising expense categories early each month",
      "Plan loan prepayments and fixed commitments calmly",
      "Custom-tailored to your exact chart of expenses",
    ],
    previewType: "cashflow",
    demoTarget: { section: "live-demo", tab: "cashflow" },
    relatedTemplateId: "free-expense-tracker",
    enquiryToolOption: "Small Business Cash Flow Dashboard",
    whatsappMessage:
      "Hi! I want to customize a Small Business Expense & Cash Flow Dashboard.",
    recommendedPackageIds: ["done-for-you", "custom-mini-app", "monthly-care"],
    faqs: [
      {
        question: "Can you customize categories around my GST or vendor heads?",
        answer:
          "Yes. In Done-For-You Setup, we build your dropdown categories, payment modes, and monthly summary tabs to match how you categorize bills.",
      },
      {
        question: "Can I combine Expense and EMI tracking in one workbook?",
        answer:
          "Yes. We frequently merge cash flow, expenses, and debt schedules into one unified management dashboard.",
      },
    ],
  },
  {
    path: "/solutions/customer-credit-tracker",
    slug: "customer-credit-tracker",
    seoTitle:
      "Customer Credit & Dues Tracker for Small Businesses | NeatGrid",
    seoDescription:
      "Manage customer credit, partial collections, overdue alerts, and accounts receivable easily with our interactive demo, free Excel template, or custom AR mini-app.",
    eyebrow: "Receivables & Udhaar Tracking",
    h1: "Customer Credit & Dues Management Without Forgotten Balances",
    lead: "Replace messy credit notebooks with clean customer balances, partial payment histories, and automatic overdue flags.",
    problemTitle: "The Cost of Unorganized Customer Credit Records",
    problems: [
      "Flipping through paper notebooks makes it hard to know exactly who owes how much right now.",
      "Partial installments aren't clearly matched against older credit entries.",
      "Overdue accounts slip through without a quick status view based on invoice due dates.",
    ],
    solutionTitle: "Structured Customer Ledgers With Live Overdue Visibility",
    solutionSummary:
      "Track each customer's credit limit, credit invoices, and partial collections in one place—available as a free Excel template, interactive demo, or custom web mini-app.",
    features: [
      "Customer directory with credit limits",
      "Multiple credit entries & partial payment matching",
      "Automatic Overdue, Active Due & Settled status",
      "Customer-wise balance & overdue summary",
    ],
    benefits: [
      "Answer customer balance questions in seconds",
      "Spot overdue receivables immediately for polite follow-up",
      "Prevent accidental over-payments without confirmation",
    ],
    previewType: "credit",
    demoTarget: { section: "product-demos", tab: "credit" },
    relatedTemplateId: "free-customer-credit-tracker",
    enquiryToolOption: "Customer Credit Tracker",
    whatsappMessage:
      "Hi! I'd like a customized Customer Credit & Dues Tracker for my business.",
    recommendedPackageIds: ["ready-template", "done-for-you", "custom-mini-app"],
    faqs: [
      {
        question: "How does overdue status get calculated?",
        answer:
          "Any credit entry with an unpaid balance whose due date is earlier than today is automatically flagged as Overdue.",
      },
      {
        question: "Does it handle partial payments across multiple bills?",
        answer:
          "Yes. Payments reduce outstanding customer balances accurately, and our interactive demo and Excel tracker support partial and multiple installments.",
      },
    ],
  },
  {
    path: "/solutions/inventory-management",
    slug: "inventory-management",
    seoTitle:
      "Inventory & Stock Management Spreadsheets and Mini-Apps | NeatGrid",
    seoDescription:
      "Track opening stock, purchases, sales deductions, low-stock alerts, and cost vs selling inventory value using simple spreadsheets or custom stock mini-apps.",
    eyebrow: "Stock & SKU Control",
    h1: "Inventory & Stock Management That Prevents Unexpected Stockouts",
    lead: "Monitor SKUs, stock received, items sold, low-stock thresholds, and total stock valuation without complex ERP software.",
    problemTitle: "Why Guesswork Stock Counting Hurts Cash and Sales",
    problems: [
      "Fast-moving items run out unexpectedly while slow stock ties up working capital.",
      "Manual logs allow negative or mismatched quantities when sales aren't checked against stock on hand.",
      "Store owners rarely see total cost value versus potential selling value at a glance.",
    ],
    solutionTitle: "Clear Stock-In / Stock-Out Tracking With Automated Alerts",
    solutionSummary:
      "Record stock received and sold cleanly with automatic threshold alerts and built-in checks so stock counts never dip below zero.",
    features: [
      "SKU catalog with cost price, selling price & reorder level",
      "Received vs Sold movement history log",
      "Automatic Low Stock and Out of Stock warnings",
      "Cost value and estimated selling value summaries",
    ],
    benefits: [
      "Spot items to reorder before shelves go empty",
      "Prevent negative stock discrepancies during sales logging",
      "Keep stock valuations ready for monthly reviews",
    ],
    previewType: "inventory",
    demoTarget: { section: "product-demos", tab: "inventory" },
    enquiryToolOption: "Inventory & Stock Management",
    whatsappMessage:
      "Hi! I want a customized Inventory & Stock Management tool for my business.",
    recommendedPackageIds: ["done-for-you", "custom-mini-app"],
    faqs: [
      {
        question: "Can you track batch numbers, sizes, or supplier names?",
        answer:
          "Yes. We customize product fields for variants (size/color), supplier names, or warehouse locations based on your catalog.",
      },
      {
        question: "Can Inventory connect directly to my Daily Sales tracker?",
        answer:
          "Yes. In a Custom Mini-App or integrated Google Sheet setup, recording a sale can update both revenue totals and item stock levels.",
      },
    ],
  },
  {
    path: "/services/custom-excel-trackers",
    slug: "custom-excel-trackers",
    seoTitle:
      "Custom Excel & Google Sheets Tracker Development | NeatGrid",
    seoDescription:
      "Hire us to clean up messy spreadsheets or build custom Excel and Google Sheets trackers with dashboards, dropdowns, and formulas delivered in 48–72 hours.",
    eyebrow: "Custom Spreadsheet Engineering",
    h1: "Custom Excel Tracker Development Tailored to Your Exact Sheet",
    lead: "Turn fragile copy-pasted files into clean, error-checked Microsoft Excel and Google Sheets workbooks anyone on your team can use.",
    problemTitle: "When DIY Spreadsheets Break Under Real Daily Work",
    problems: [
      "Accidental edits overwrite formulas, producing #REF! or #VALUE! errors.",
      "Every month starts with duplicating files and losing historical trends.",
      "Managers spend hours manually summarizing tabs instead of seeing one clean dashboard.",
    ],
    solutionTitle: "Clean Workbook Architecture With Standard, Reliable Formulas",
    solutionSummary:
      "We separate raw input tabs from automated summary sheets, add dropdown validations and conditional highlights, and verify compatibility across Excel and Google Sheets.",
    features: [
      "Clean Input vs Dashboard tab separation",
      "Standard SUMIFS/INDEX/MATCH formulas (no fragile macros required)",
      "Data validation dropdowns & visual status rules",
      "Clear written Instructions tab for staff onboarding",
    ],
    benefits: [
      "Easy handoff to staff with color-coded editable cells",
      "Works in both Microsoft Excel and Google Sheets",
      "Standard customizations typically ready in 48–72 hours",
    ],
    previewType: "emi",
    demoTarget: { section: "live-demo", tab: "loan" },
    relatedTemplateId: "free-emi-tracker",
    enquiryToolOption: "Custom Business Automation",
    whatsappMessage:
      "Hi! I need Custom Excel / Google Sheets tracker development for my workflow.",
    recommendedPackageIds: ["done-for-you", "monthly-care"],
    faqs: [
      {
        question: "Can you fix an existing messy Excel file I already use?",
        answer:
          "Yes. Send us an anonymized or sample-data version of your sheet structure, and we can rebuild it with clean formulas, dropdowns, and a dashboard.",
      },
      {
        question: "Will the delivered Excel file work if we upload it to Google Sheets?",
        answer:
          "Yes. We build workbooks with cross-compatible formulas and avoid Excel-only functions or VBA macros unless explicitly requested.",
      },
    ],
  },
  {
    path: "/services/custom-mini-app-development",
    slug: "custom-mini-app-development",
    seoTitle:
      "Custom Mini-App Development for Small Businesses | NeatGrid",
    seoDescription:
      "Upgrade from spreadsheets to a fast, lightweight custom web mini-app built around your exact sales, inventory, customer dues, or workflow requirements.",
    eyebrow: "Lightweight Web Mini-Apps",
    h1: "Custom Mini-App Development When Spreadsheets Hit Their Limit",
    lead: "Get a dedicated, mobile-friendly browser application designed solely around your team's workflow—without enterprise software bloat.",
    problemTitle: "Signs Your Team Has Outgrown Spreadsheets",
    problems: [
      "Staff on mobile phones accidentally scroll into wrong rows or delete formulas in sheets.",
      "Validation rules like preventing negative stock or over-payments need real app guardrails.",
      "You want fast search, clean forms, and purpose-built filters instead of scrolling wide grids.",
    ],
    solutionTitle: "Focused Browser Mini-Apps Built Like Our Interactive Demos",
    solutionSummary:
      "Look at our Sales, Credit, and Inventory demos—we build lightweight React/TypeScript mini-apps tuned to your exact fields, calculations, and export needs.",
    features: [
      "Mobile-first forms with strict input validation",
      "Fast instant search, filters & real-time KPI cards",
      "CSV/Excel export options when you need backups",
      "Clear flat-scope pricing agreed upfront",
    ],
    benefits: [
      "Zero formula breakage by staff",
      "Faster daily entry on phones, tablets, or shop PCs",
      "Only the exact screens and buttons your team uses",
    ],
    previewType: "automation",
    demoTarget: { section: "product-demos", tab: "inventory" },
    enquiryToolOption: "Custom Mini-App",
    whatsappMessage:
      "Hi! I'd like to discuss Custom Mini-App Development for my business.",
    recommendedPackageIds: ["custom-mini-app", "monthly-care"],
    faqs: [
      {
        question: "How is a custom mini-app different from SaaS accounting software?",
        answer:
          "Generic SaaS tools pack dozens of unused modules and recurring seat fees. A custom mini-app gives you just your workflow, fields, and calculations cleanly.",
      },
      {
        question: "Do you discuss scope and timeline before starting?",
        answer:
          "Always. We confirm screens, calculations, storage requirements, pricing range, and delivery timeline before any development starts.",
      },
    ],
  },
];

export function findLandingPageByPath(
  pathname: string
): SeoLandingPageData | undefined {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  return SEO_LANDING_PAGES.find((page) => page.path === normalized);
}
