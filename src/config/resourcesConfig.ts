import type { DemoTarget } from "./productsConfig";

export interface ResourceSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface ResourceWorkedExample {
  title: string;
  scenario: string;
  lines: string[];
  takeaway: string;
}

export interface ResourceArticle {
  slug: string;
  path: string;
  category: string;
  seoTitle: string;
  seoDescription: string;
  title: string;
  summary: string;
  sections: ResourceSection[];
  workedExample: ResourceWorkedExample;
  relatedSolutionPath: string;
  relatedSolutionLabel: string;
  relatedTemplateId?: string;
  demoTarget?: DemoTarget;
  enquiryToolOption: string;
  whatsappMessage: string;
}

export function estimateReadingMinutes(article: ResourceArticle): number {
  const parts: string[] = [
    article.title,
    article.summary,
    article.workedExample.title,
    article.workedExample.scenario,
    article.workedExample.takeaway,
    ...article.workedExample.lines,
  ];
  for (const section of article.sections) {
    parts.push(section.heading, ...section.paragraphs, ...(section.bullets ?? []));
  }
  const wordCount = parts
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(3, Math.ceil(wordCount / 190));
}

export const RESOURCE_ARTICLES: ResourceArticle[] = [
  {
    slug: "how-to-track-daily-sales-in-a-small-shop",
    path: "/resources/how-to-track-daily-sales-in-a-small-shop",
    category: "Retail Operations",
    seoTitle:
      "How to Track Daily Sales in a Small Shop (Cash, UPI & Profit) | NeatGrid",
    seoDescription:
      "Learn a simple end-of-day routine to separate Cash, UPI, and shop expenses so you know your real daily shop profit in under 5 minutes.",
    title: "How to Track Daily Sales in a Small Shop (With Cash, UPI & Expense Split)",
    summary:
      "Most shop owners know how much cash is in the drawer at night, yet still feel unsure about actual daily profit. Separating sales modes and drawer expenses solves this in minutes.",
    sections: [
      {
        heading: "Why Counting the Cash Drawer Alone Misleads You",
        paragraphs: [
          "During a busy day at the counter, money moves in two directions: customers pay through Cash, UPI QR codes, or cards, while you pay delivery boys, milk vendors, or tea bills straight from the cash drawer.",
          "If you only count leftover cash at closing time, every ₹200 expense paid in cash disappears from memory—and UPI receipts sit in a separate phone app. You end up guessing whether today was profitable or just busy.",
        ],
      },
      {
        heading: "The 4-Column Closing Routine That Works",
        paragraphs: [
          "Instead of complicated GST billing screens for quick entries, log just four fields for each entry or closing shift:",
        ],
        bullets: [
          "Transaction Type: strictly mark each entry as Sale or Expense so expenses are never added into revenue.",
          "Payment Mode: split Cash, UPI, and Other so your physical drawer matches Cash sales minus Cash expenses.",
          "Amount & Short Note: record exact value with a 3-word note like 'Morning counter' or 'Courier charges'.",
          "Daily Net Estimate: Total Sales minus Total Expenses shows operational surplus for that day.",
        ],
      },
      {
        heading: "Checking Cash Drawer Balance vs Bank Settlement",
        paragraphs: [
          "When Cash and UPI are tracked separately, closing reconciliation becomes straightforward. Your physical drawer should equal Opening Cash + Today's Cash Sales − Cash Expenses. Meanwhile, your UPI settlement app should match Total UPI Sales for the date.",
        ],
      },
    ],
    workedExample: {
      title: "Example: Local Provision Store Closing Day",
      scenario: "Suppose your shop completes one Tuesday with both counter sales and routine purchases:",
      lines: [
        "UPI Sales received across QR scans: ₹8,400",
        "Cash Sales collected in drawer: ₹5,100",
        "Total Gross Sales: ₹8,400 + ₹5,100 = ₹13,500",
        "Cash paid for packaging bags & transport: ₹950",
        "Stock restock paid via UPI: ₹4,200 (Total Expenses = ₹5,150)",
        "Expected physical drawer increase: ₹5,100 − ₹950 = ₹4,150",
        "Daily Estimated Net Cash Surplus: ₹13,500 − ₹5,150 = ₹8,350",
      ],
      takeaway:
        "By recording Type and Payment Mode separately, you catch both drawer cash accuracy and true daily surplus in one view.",
    },
    relatedSolutionPath: "/solutions/shop-management",
    relatedSolutionLabel: "Explore Shop Management Solutions",
    relatedTemplateId: "free-daily-sales-tracker",
    demoTarget: { section: "product-demos", tab: "sales" },
    enquiryToolOption: "Daily Sales Tracker",
    whatsappMessage:
      "Hi! I read the Daily Sales guide and want to set up a customized Daily Sales Tracker for my shop.",
  },
  {
    slug: "how-to-manage-customer-credit-and-pending-dues",
    path: "/resources/how-to-manage-customer-credit-and-pending-dues",
    category: "Receivables & Credit",
    seoTitle:
      "How to Manage Customer Credit and Pending Dues Without Losing Money | NeatGrid",
    seoDescription:
      "Practical steps to replace messy udhaar notebooks with structured customer limits, partial payments, and due-date overdue flags.",
    title: "How to Manage Customer Credit and Pending Dues Without Losing Track",
    summary:
      "Offering credit builds repeat customers, but scattered paper records quickly freeze your working capital. Here is how to run clean customer ledgers with zero guesswork.",
    sections: [
      {
        heading: "Why Notebook Udhaar Records Create Awkward Follow-Ups",
        paragraphs: [
          "Paper registers list transactions chronologically, not per customer. When a regular buyer drops by and asks 'How much is pending on my account?', flipping across fifteen pages wastes counter time and invites disputes over partial payments.",
        ],
      },
      {
        heading: "Separate Customer Profiles From the Transaction Ledger",
        paragraphs: [
          "Reliable accounts receivable tracking rests on two clean tables linked by Customer Name:",
        ],
        bullets: [
          "Customer Directory: one row per buyer containing phone number and an agreed credit limit.",
          "Credit & Collection Ledger: every credit sale includes an Issue Date and a Due Date; every payment records Amount Received and Payment Mode.",
          "Customer Summary View: automatically sums Credit Issued minus Payments Received so balances stay live.",
        ],
      },
      {
        heading: "Use Due Dates to Flag Overdue Balances Automatically",
        paragraphs: [
          "Instead of chasing everyone equally, flag accounts as Overdue whenever unpaid credit passes its due date. You can then send polite reminders strictly to overdue buyers first while keeping settled customers clear.",
        ],
      },
    ],
    workedExample: {
      title: "Example: Wholesale Trader Partial Collection Math",
      scenario: "Tracking a buyer named Sharma Kirana across two weeks:",
      lines: [
        "Credit Limit set for buyer: ₹25,000",
        "Dec 01 Credit Invoice (Due Dec 10): ₹12,500",
        "Dec 08 Partial Payment received via UPI: ₹5,000",
        "Dec 11 Second Credit Invoice (Due Dec 20): ₹4,000",
        "Total Credit = ₹16,500 | Total Paid = ₹5,000 | Outstanding Balance = ₹11,500",
        "Because Dec 01 invoice (₹12,500) minus ₹5,000 collected still leaves ₹7,500 past Dec 10, account flags as Overdue.",
      ],
      takeaway:
        "Pairing clear due dates with partial payment subtraction prevents silent cash leakage.",
    },
    relatedSolutionPath: "/solutions/customer-credit-tracker",
    relatedSolutionLabel: "Explore Customer Credit Tracker Solutions",
    relatedTemplateId: "free-customer-credit-tracker",
    demoTarget: { section: "product-demos", tab: "credit" },
    enquiryToolOption: "Customer Credit Tracker",
    whatsappMessage:
      "Hi! I read the Customer Credit guide and would like a customized Customer Credit & Dues tracker.",
  },
  {
    slug: "excel-vs-google-sheets-for-small-business",
    path: "/resources/excel-vs-google-sheets-for-small-business",
    category: "Tools & Setup",
    seoTitle:
      "Excel vs Google Sheets for Small Business Trackers | NeatGrid",
    seoDescription:
      "An honest comparison of Microsoft Excel and Google Sheets for small shops, teams, and freelancers—offline access, formulas, mobile entry, and cost.",
    title: "Excel vs Google Sheets for Small Business: Which One Fits Your Workflow?",
    summary:
      "Both Microsoft Excel and Google Sheets can power reliable business trackers. Choosing the right one comes down to internet availability, team sharing, and device habits.",
    sections: [
      {
        heading: "When Microsoft Excel Is the Better Choice",
        paragraphs: [
          "Desktop Excel shines on counter PCs in areas with patchy Wi-Fi or when working with large historical logs on a single machine. Offline saving is instant, keyboard shortcuts are fast, and files remain locally backed up on your drive.",
        ],
        bullets: [
          "Best if one person enters records on a shop laptop or office desktop.",
          "Ideal when internet connectivity drops during busy counter hours.",
          "Easy to archive yearly copies in local folders.",
        ],
      },
      {
        heading: "When Google Sheets Works Better",
        paragraphs: [
          "Google Sheets is free with a standard Google account and excels when an owner wants to check daily sales from a phone while staff enter rows on a tablet at the store.",
        ],
        bullets: [
          "Automatic cloud save and built-in revision history if someone accidentally deletes a row.",
          "Real-time multi-user viewing between shop counter, warehouse, and accountant.",
          "Direct browser access without installing desktop software on every device.",
        ],
      },
      {
        heading: "Designing Workbooks That Work in Both",
        paragraphs: [
          "When building custom spreadsheets, we avoid brittle Excel-only macros or platform-locked add-ons. Standard SUMIFS, IFERROR, and dropdown validations keep your starter Excel file clean whether opened locally in Excel or uploaded via File → Import in Google Sheets.",
        ],
      },
    ],
    workedExample: {
      title: "Quick Decision Rule for Small Teams",
      scenario: "Match your daily situation before building or ordering a tracker:",
      lines: [
        "1 user + 1 shop PC + spotty internet -> Choose Microsoft Excel (.xlsx)",
        "2+ staff/partners + mobile checking from home -> Choose Google Sheets",
        "Fast mobile counter entry + strict error blocking -> Consider a Custom Mini-App",
      ],
      takeaway:
        "Start with the tool your team will actually update every single evening without friction.",
    },
    relatedSolutionPath: "/services/custom-excel-trackers",
    relatedSolutionLabel: "View Custom Excel & Sheets Development",
    relatedTemplateId: "free-expense-tracker",
    enquiryToolOption: "Custom Business Automation",
    whatsappMessage:
      "Hi! I read your Excel vs Google Sheets comparison and need help choosing or customizing a tracker.",
  },
  {
    slug: "how-to-track-daily-business-expenses",
    path: "/resources/how-to-track-daily-business-expenses",
    category: "Expense Control",
    seoTitle:
      "How to Track Daily Business Expenses Without Messy Receipts | NeatGrid",
    seoDescription:
      "Keep small business spending visible with consistent categories, payment modes, and budget-vs-actual checks using a structured expense tracker.",
    title: "How to Track Daily Business Expenses and Spot Profit Leaks",
    summary:
      "Big purchases rarely catch a business off guard—frequent small expenses do. A simple 6-category structure turns scattered receipts into clear monthly insight.",
    sections: [
      {
        heading: "Why Too Many Categories Ruin Expense Tracking",
        paragraphs: [
          "Many owners abandon expense sheets after week two because choosing between 25 overly specific labels takes too long. Keep top-level categories between 6 and 9 clear buckets so anyone on your team picks the right option in two seconds.",
        ],
        bullets: [
          "Inventory / Raw Material",
          "Rent & Utilities (Electricity, Wi-Fi, Water)",
          "Staff & Contractor Payouts",
          "Transport, Delivery & Fuel",
          "Packaging, Supplies & Repairs",
          "Software, Marketing & Misc",
        ],
      },
      {
        heading: "Compare Actual Spend Against a Monthly Cap",
        paragraphs: [
          "Recording numbers only tells you history. Setting a monthly budget per category and checking Actual vs Budget mid-month warns you before overspending compounds.",
        ],
      },
    ],
    workedExample: {
      title: "Example: Spotting Variance Mid-Month",
      scenario: "A small bakery reviews spending on Day 20 of the month:",
      lines: [
        "Packaging monthly budget: ₹6,000 | Spent so far: ₹5,400 (90% used with 10 days left)",
        "Utilities monthly budget: ₹4,500 | Spent so far: ₹4,100 (On track)",
        "Delivery & fuel budget: ₹3,500 | Spent so far: ₹4,250 (₹750 Over Budget)",
        "Action: Negotiate consolidated supplier drops next week instead of urgent bike errands.",
      ],
      takeaway:
        "Clear category totals highlight exactly which leak to fix rather than cutting blindly.",
    },
    relatedSolutionPath: "/solutions/small-business-finance",
    relatedSolutionLabel: "Explore Small Business Finance Tools",
    relatedTemplateId: "free-expense-tracker",
    enquiryToolOption: "Expense Dashboard",
    whatsappMessage:
      "Hi! I read your Daily Business Expenses guide and want a customized Expense Tracker for my business.",
  },
  {
    slug: "how-to-manage-inventory-using-a-spreadsheet",
    path: "/resources/how-to-manage-inventory-using-a-spreadsheet",
    category: "Inventory Control",
    seoTitle:
      "How to Manage Inventory Using a Spreadsheet Without Stock Errors | NeatGrid",
    seoDescription:
      "Learn the Opening + Received − Sold formula, reorder thresholds, and stock valuation logic for small shop inventory spreadsheets.",
    title: "How to Manage Inventory Using a Spreadsheet Without Negative Stock Errors",
    summary:
      "Overwriting a single 'Quantity' cell whenever items sell leaves zero audit trail. Using a Stock-In / Stock-Out movement log prevents silent stock mismatches.",
    sections: [
      {
        heading: "Why Overwriting Stock Counts Fails Quickly",
        paragraphs: [
          "If a shelf holds 24 units and a staff member manually types 19 instead of logging a 5-unit sale, nobody can verify later whether 5 units sold or 5 units went missing. Keeping a separate Movement History preserves every purchase and sale.",
        ],
      },
      {
        heading: "The Core Formula: Opening + Received − Sold",
        paragraphs: [
          "In a structured SKU sheet or mini-app, Current Stock is always calculated—never manually overwritten:",
        ],
        bullets: [
          "Opening Stock: verified physical shelf count at start of period.",
          "Total Received: SUMIFS of all restock entries matching that SKU.",
          "Total Sold: SUMIFS of all outgoing sale entries matching that SKU.",
          "Reorder Status: compares Current Stock against Low-Stock Threshold ('Out of Stock', 'Low Stock', or 'In Stock').",
        ],
      },
    ],
    workedExample: {
      title: "Example: Calculating Current Stock & Inventory Value",
      scenario: "Tracking SKU 'OIL-1L' (Cooking Oil 1L) for one week:",
      lines: [
        "Opening Stock: 12 bottles | Cost Price: ₹135 | Selling Price: ₹165 | Low Alert: 8",
        "Purchase Received (+): 20 bottles added on Monday",
        "Sales Logged (−): 26 bottles sold across Monday–Saturday",
        "Current Stock = 12 + 20 − 26 = 6 bottles",
        "Because 6 <= Low Alert (8), item flags 'Low Stock' automatically.",
        "Remaining Stock Cost Value = 6 × ₹135 = ₹810 | Selling Value = 6 × ₹165 = ₹990",
      ],
      takeaway:
        "Calculated movement logs eliminate silent inventory shrinkage and guide timely reorders.",
    },
    relatedSolutionPath: "/solutions/inventory-management",
    relatedSolutionLabel: "Explore Inventory Management Solutions",
    demoTarget: { section: "product-demos", tab: "inventory" },
    enquiryToolOption: "Inventory & Stock Management",
    whatsappMessage:
      "Hi! I read the Inventory guide and want a customized Inventory & Stock tracker or mini-app.",
  },
  {
    slug: "how-freelancers-can-track-income-and-expenses",
    path: "/resources/how-freelancers-can-track-income-and-expenses",
    category: "Freelancers",
    seoTitle:
      "How Freelancers Can Track Income, Client Dues & Expenses | NeatGrid",
    seoDescription:
      "A practical freelancer finance workflow for tracking client invoices, pending milestones, software costs, and net monthly income.",
    title: "How Freelancers Can Track Income, Client Dues, and Work Expenses",
    summary:
      "Freelance income fluctuates month to month. Separating billed invoices, actually received cash, and work subscriptions keeps your personal finances calm.",
    sections: [
      {
        heading: "Invoice Sent Does Not Equal Cash in Bank",
        paragraphs: [
          "Sending a ₹40,000 invoice on the 28th feels like a strong month, yet rent is due on the 1st. Track both Invoice Status (Pending, Overdue, Paid) and Payment Received Date so you plan spending around cleared cash.",
        ],
      },
      {
        heading: "Separate Business Costs From Personal Life",
        paragraphs: [
          "Track domain renewals, design tools, internet bills, and subcontractor payouts in their own log. Keeping receipts sorted monthly makes year-end tax filing and profitability checks painless.",
        ],
        bullets: [
          "Log Client Name, Project Scope, Billed Amount, Due Date, and Status.",
          "Track Monthly Recurring Subscriptions separately from one-off equipment buys.",
          "Calculate Net Freelance Profit = Received Income − Business Expenses.",
        ],
      },
    ],
    workedExample: {
      title: "Example: Monthly Freelancer Cash Reality Check",
      scenario: "Designer reviewing April invoices vs actual collections:",
      lines: [
        "Total Invoices Sent in April: ₹95,000 (3 clients)",
        "Cleared Payments Received in April: ₹62,000 (Client A + Client B)",
        "Pending Invoice Carried to May (Client C): ₹33,000",
        "April Software, Wi-Fi & Contractor Costs: ₹11,500",
        "Actual April Net Cash Available: ₹62,000 − ₹11,500 = ₹50,500",
      ],
      takeaway:
        "Tracking cleared cash separately from pending invoices keeps monthly commitments realistic.",
    },
    relatedSolutionPath: "/solutions/freelancer-trackers",
    relatedSolutionLabel: "Explore Freelancer Tracker Solutions",
    relatedTemplateId: "free-expense-tracker",
    demoTarget: { section: "live-demo", tab: "cashflow" },
    enquiryToolOption: "Freelancer Income & Expense Tracker",
    whatsappMessage:
      "Hi! I read the Freelancer guide and want a customized Income & Expense Tracker.",
  },
  {
    slug: "how-to-calculate-monthly-business-cash-flow",
    path: "/resources/how-to-calculate-monthly-business-cash-flow",
    category: "Cash Flow & Planning",
    seoTitle:
      "How to Calculate Monthly Business Cash Flow (Simple Formula) | NeatGrid",
    seoDescription:
      "Understand monthly cash inflows, fixed outflows, unpaid customer credit, and net cash balance with a concrete small business example.",
    title: "How to Calculate Monthly Business Cash Flow (And Avoid Cash Crunches)",
    summary:
      "Profitable small businesses still run tight on cash when money is tied up in unpaid dues or heavy EMIs. Monitoring monthly net cash flow shows trouble weeks early.",
    sections: [
      {
        heading: "Sales Revenue vs Real Cash Flow",
        paragraphs: [
          "Cash flow measures actual rupees entering and leaving your accounts during a month. Credit sales add to revenue today, but they do not pay rent until the customer actually settles the bill.",
        ],
      },
      {
        heading: "The 3-Part Monthly Cash Flow Snapshot",
        paragraphs: [
          "At the start and middle of every month, review three core totals side by side:",
        ],
        bullets: [
          "Expected Cash Inflows: Cash/UPI sales + customer due collections expected this month.",
          "Planned Cash Outflows: Supplier purchases, salaries, rent, utilities, and loan EMIs.",
          "Net Cash Position: Cash Inflows minus Cash Outflows plus Opening Cash Reserve.",
        ],
      },
    ],
    workedExample: {
      title: "Example: Monthly Cash Flow Check With Pending Receivables",
      scenario: "Small service business reviewing June cash projections:",
      lines: [
        "Opening Bank Balance: ₹45,000",
        "Collected Sales Revenue: ₹1,85,000 | Pending Unpaid Dues: ₹40,000",
        "Monthly Operating Expenses + Loan EMIs: ₹1,52,000",
        "Real Operating Net Cash Flow = ₹1,85,000 − ₹1,52,000 = +₹33,000",
        "Closing Liquid Cash = ₹45,000 + ₹33,000 = ₹78,000 (excluding uncollected ₹40,000)",
      ],
      takeaway:
        "Testing cash flow without counting uncollected dues shows whether you need tighter follow-up before bills hit.",
    },
    relatedSolutionPath: "/solutions/small-business-finance",
    relatedSolutionLabel: "Explore Small Business Cash-Flow Tools",
    demoTarget: { section: "live-demo", tab: "cashflow" },
    enquiryToolOption: "Small Business Cash Flow Dashboard",
    whatsappMessage:
      "Hi! I checked your Cash Flow guide and want a customized Cash-Flow Dashboard for my business.",
  },
  {
    slug: "when-to-move-from-excel-to-custom-mini-app",
    path: "/resources/when-to-move-from-excel-to-custom-mini-app",
    category: "Custom Mini-Apps",
    seoTitle:
      "When to Move From Excel to a Custom Business Mini-App | NeatGrid",
    seoDescription:
      "Practical signs your shop or team has outgrown manual spreadsheets and how a lightweight custom mini-app solves mobile entry and validation gaps.",
    title: "When to Move From Excel to a Custom Business Mini-App",
    summary:
      "Spreadsheets are unbeatable for starting fast. Yet once multiple people enter sales, stock, or dues daily, small mistakes add up—that is the right moment for a focused mini-app.",
    sections: [
      {
        heading: "4 Clear Signs Spreadsheets Are Creating Friction",
        paragraphs: [
          "You do not need an expensive ERP suite just because Excel feels clumsy. Look for these specific operational triggers:",
        ],
        bullets: [
          "Staff accidentally delete SUMIFS formulas while scrolling horizontally on a phone screen.",
          "Negative inventory quantities or accidental overpayments slip through because cells do not block invalid inputs.",
          "Looking up a specific customer's due history or SKU level requires switching across four tabs.",
          "You want one clean workspace tailored strictly to your shop counter instead of rows and columns.",
        ],
      },
      {
        heading: "Why a Focused Mini-App Beats Bloated SaaS Software",
        paragraphs: [
          "Generic SaaS apps often force you to pay monthly seat charges for dozens of accounting or payroll modules you never open. A custom mini-app gives you only your screens—like Daily Sales, Credit Ledger, or Stock Control—with clean validation and zero recurring license clutter.",
        ],
      },
    ],
    workedExample: {
      title: "Comparison: Spreadsheet vs Custom Mini-App Fit",
      scenario: "Evaluating how two similar shops handle daily operations:",
      lines: [
        "Shop A (Solo owner, <15 entries/day, desktop PC): Free or Customized Excel Sheet is ideal & lowest cost.",
        "Shop B (2 counter staff using phones, 60+ daily sales + live credit limits + stock alerts): Custom Mini-App blocks negative stock, keeps mobile buttons clear, and updates KPIs instantly.",
      ],
      takeaway:
        "Upgrade to a mini-app when input errors or mobile usability start costing more time than the build itself.",
    },
    relatedSolutionPath: "/services/custom-mini-app-development",
    relatedSolutionLabel: "Explore Custom Mini-App Development",
    demoTarget: { section: "product-demos", tab: "sales" },
    enquiryToolOption: "Custom Mini-App",
    whatsappMessage:
      "Hi! I read your article on moving from Excel to a Custom Mini-App and would like to discuss my workflow.",
  },
];

export function findResourceArticleBySlug(
  slug: string
): ResourceArticle | undefined {
  return RESOURCE_ARTICLES.find((article) => article.slug === slug);
}
