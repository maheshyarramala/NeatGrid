export interface FreeTemplateItem {
  id: string;
  title: string;
  category: string;
  description: string;
  problemSolved: string;
  idealFor: string;
  features: string[];
  filePath: string;
  filename: string;
  fileType: string;
  ctaLabel: string;
  previewType: "emi" | "expense" | "sales" | "credit";
  relatedSolutionPath: string;
  relatedSolutionLabel: string;
  enquiryToolOption: string;
  postDownloadPrompt: string;
}

/**
 * CENTRALIZED FREE TEMPLATE LIBRARY CONFIGURATION
 * ---------------------------------------------------------------------------
 * Add, reorder, or edit downloadable starter templates here.
 * All files are served directly from /public/downloads/ as static assets.
 */
export const FREE_TEMPLATES: FreeTemplateItem[] = [
  {
    id: "free-emi-tracker",
    title: "Free EMI Tracker",
    category: "Personal Finance",
    description:
      "Track your loans, monthly EMIs, outstanding balances and repayment progress.",
    problemSolved:
      "Eliminates guessing remaining principal balances or how extra prepayments shorten loan tenure.",
    idealFor: "Borrowers, families & business loan holders",
    features: [
      "Loan details",
      "Monthly EMI tracking",
      "Payment history",
      "Outstanding balance tracking",
      "Simple repayment overview",
    ],
    filePath: "/downloads/free-emi-tracker.xlsx",
    filename: "free-emi-tracker.xlsx",
    fileType: "Excel (.xlsx) · Google Sheets Import Ready",
    ctaLabel: "Download Free Template",
    previewType: "emi",
    relatedSolutionPath: "/services/custom-excel-trackers",
    relatedSolutionLabel: "Custom multi-loan tracker options",
    enquiryToolOption: "Loan & EMI Tracker",
    postDownloadPrompt:
      "Need multiple loans, variable interest rates, or custom prepayment alerts?",
  },
  {
    id: "free-expense-tracker",
    title: "Daily Expense Tracker",
    category: "Personal & Business",
    description:
      "Record your daily spending and understand where your money goes.",
    problemSolved:
      "Stops receipts and UPI payments from slipping through untracked until month-end.",
    idealFor: "Freelancers, households & small business owners",
    features: [
      "Date-wise expenses",
      "Expense categories",
      "Monthly totals",
      "Category-wise summary",
      "Simple expense dashboard",
    ],
    filePath: "/downloads/free-expense-tracker.xlsx",
    filename: "free-expense-tracker.xlsx",
    fileType: "Excel (.xlsx) · Google Sheets Import Ready",
    ctaLabel: "Download Free Template",
    previewType: "expense",
    relatedSolutionPath: "/solutions/small-business-finance",
    relatedSolutionLabel: "Custom business finance trackers",
    enquiryToolOption: "Expense Dashboard",
    postDownloadPrompt:
      "Want your own business categories, GST tags, or multi-account budgets?",
  },
  {
    id: "free-daily-sales-tracker",
    title: "Small Shop Daily Sales Tracker",
    category: "Small Business",
    description:
      "Keep track of daily sales, cash collections and business expenses.",
    problemSolved:
      "Separates Cash, UPI, and shop expenses so closing daily profit isn't guesswork.",
    idealFor: "Retail shops, cafes, kirana & counter businesses",
    features: [
      "Daily sales entry",
      "Cash and UPI sales",
      "Daily expenses",
      "Daily profit estimate",
      "Monthly summary",
    ],
    filePath: "/downloads/free-daily-sales-tracker.xlsx",
    filename: "free-daily-sales-tracker.xlsx",
    fileType: "Excel (.xlsx) · Google Sheets Import Ready",
    ctaLabel: "Download Free Template",
    previewType: "sales",
    relatedSolutionPath: "/solutions/shop-management",
    relatedSolutionLabel: "Custom shop tracker & mini-app",
    enquiryToolOption: "Daily Sales Tracker",
    postDownloadPrompt:
      "Need shift tracking, stock links, or custom payment modes for your counter?",
  },
  {
    id: "free-customer-credit-tracker",
    title: "Customer Credit / Dues Tracker",
    category: "Accounts Receivable",
    description:
      "Keep customer credit records organized and track outstanding payments.",
    problemSolved:
      "Replaces scattered udhaar notebooks with clear customer balances and overdue highlights.",
    idealFor: "Wholesale suppliers, traders & credit-selling shops",
    features: [
      "Customer name",
      "Transaction date",
      "Credit amount",
      "Amount received",
      "Outstanding balance",
      "Payment status",
    ],
    filePath: "/downloads/free-customer-credit-tracker.xlsx",
    filename: "free-customer-credit-tracker.xlsx",
    fileType: "Excel (.xlsx) · Google Sheets Import Ready",
    ctaLabel: "Download Free Template",
    previewType: "credit",
    relatedSolutionPath: "/solutions/customer-credit-tracker",
    relatedSolutionLabel: "Custom credit & dues systems",
    enquiryToolOption: "Customer Credit Tracker",
    postDownloadPrompt:
      "Want invoice-level aging buckets, custom limits, or a mobile credit mini-app?",
  },
];

