/**
 * Pure client-side calculation and state-validation helpers for Batch B demos.
 * All data stays strictly in the browser (sample data only).
 */

export type TransactionType = "Sale" | "Expense";
export type PaymentMethod = "Cash" | "UPI" | "Other";

export interface ShopTransaction {
  id: string;
  date: string; // YYYY-MM-DD
  type: TransactionType;
  amount: number;
  paymentMethod: PaymentMethod;
  description: string;
}

export interface SalesSummary {
  totalSales: number;
  cashSales: number;
  upiSales: number;
  otherSales: number;
  totalExpenses: number;
  estimatedProfit: number;
  averageDailySales: number;
  saleDaysCount: number;
  trendByDate: Array<{ date: string; sales: number; expenses: number }>;
}

export const INITIAL_SALES_TRANSACTIONS: ShopTransaction[] = [
  {
    id: "tx-1",
    date: "2026-12-10",
    type: "Sale",
    amount: 4200,
    paymentMethod: "UPI",
    description: "Morning grocery & packaged goods counter",
  },
  {
    id: "tx-2",
    date: "2026-12-10",
    type: "Sale",
    amount: 2850,
    paymentMethod: "Cash",
    description: "Walk-in cash counter sales",
  },
  {
    id: "tx-3",
    date: "2026-12-10",
    type: "Expense",
    amount: 1800,
    paymentMethod: "UPI",
    description: "Dairy & bakery wholesale restock",
  },
  {
    id: "tx-4",
    date: "2026-12-11",
    type: "Sale",
    amount: 5100,
    paymentMethod: "UPI",
    description: "Regular household orders via UPI",
  },
  {
    id: "tx-5",
    date: "2026-12-11",
    type: "Sale",
    amount: 1150,
    paymentMethod: "Other",
    description: "Debit card & voucher settlement",
  },
  {
    id: "tx-6",
    date: "2026-12-12",
    type: "Sale",
    amount: 3900,
    paymentMethod: "Cash",
    description: "Cash counter retail bills",
  },
  {
    id: "tx-7",
    date: "2026-12-12",
    type: "Expense",
    amount: 950,
    paymentMethod: "Cash",
    description: "Carry bags & helper transport",
  },
  {
    id: "tx-8",
    date: "2026-12-13",
    type: "Sale",
    amount: 6400,
    paymentMethod: "UPI",
    description: "Weekend bulk orders",
  },
];

export function calculateSalesSummary(
  transactions: ShopTransaction[]
): SalesSummary {
  let totalSales = 0;
  let cashSales = 0;
  let upiSales = 0;
  let otherSales = 0;
  let totalExpenses = 0;

  const saleDates = new Set<string>();
  const byDate = new Map<string, { sales: number; expenses: number }>();

  for (const tx of transactions) {
    const amount = Number.isFinite(tx.amount) && tx.amount > 0 ? tx.amount : 0;
    const bucket = byDate.get(tx.date) ?? { sales: 0, expenses: 0 };

    if (tx.type === "Sale") {
      totalSales += amount;
      saleDates.add(tx.date);
      bucket.sales += amount;
      if (tx.paymentMethod === "Cash") cashSales += amount;
      else if (tx.paymentMethod === "UPI") upiSales += amount;
      else otherSales += amount;
    } else {
      // Expenses are NEVER counted as sales
      totalExpenses += amount;
      bucket.expenses += amount;
    }
    byDate.set(tx.date, bucket);
  }

  const estimatedProfit = totalSales - totalExpenses;
  const saleDaysCount = saleDates.size;
  const averageDailySales =
    saleDaysCount > 0 ? Math.round((totalSales / saleDaysCount) * 100) / 100 : 0;

  const trendByDate = Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, vals]) => ({
      date,
      sales: vals.sales,
      expenses: vals.expenses,
    }));

  return {
    totalSales,
    cashSales,
    upiSales,
    otherSales,
    totalExpenses,
    estimatedProfit,
    averageDailySales,
    saleDaysCount,
    trendByDate,
  };
}

export function filterSalesTransactions(
  transactions: ShopTransaction[],
  filters: {
    startDate?: string;
    endDate?: string;
    paymentMethod?: "All" | PaymentMethod;
    type?: "All" | TransactionType;
  }
): ShopTransaction[] {
  return transactions.filter((tx) => {
    if (filters.startDate && tx.date < filters.startDate) return false;
    if (filters.endDate && tx.date > filters.endDate) return false;
    if (
      filters.paymentMethod &&
      filters.paymentMethod !== "All" &&
      tx.paymentMethod !== filters.paymentMethod
    ) {
      return false;
    }
    if (filters.type && filters.type !== "All" && tx.type !== filters.type) {
      return false;
    }
    return true;
  });
}

/* ============================================================================
 * DEMO B — CUSTOMER CREDIT MANAGER
 * ============================================================================ */

export interface CreditCustomer {
  id: string;
  name: string;
  phone: string;
  creditLimit: number;
}

export interface CreditLedgerEntry {
  id: string;
  customerId: string;
  kind: "credit" | "payment";
  date: string; // YYYY-MM-DD
  dueDate?: string; // YYYY-MM-DD (for credit entries)
  amount: number;
  note: string;
  paymentMethod?: PaymentMethod;
}

export interface CustomerCreditSummaryRow {
  customer: CreditCustomer;
  totalCredit: number;
  totalCollected: number;
  outstandingBalance: number;
  overdueBalance: number;
  status: "Settled" | "Active Due" | "Overdue";
  transactionCount: number;
}

export interface CreditDashboardSummary {
  totalCreditIssued: number;
  totalCollected: number;
  totalOutstandingBalance: number;
  customersWithDuesCount: number;
  totalOverdueBalance: number;
  customerRows: CustomerCreditSummaryRow[];
}

export const DEMO_REFERENCE_TODAY = "2026-12-17";

export const INITIAL_CREDIT_CUSTOMERS: CreditCustomer[] = [
  { id: "c-1", name: "Ramesh Kirana Store", phone: "98XXXXXX12", creditLimit: 35000 },
  { id: "c-2", name: "Mehta Hardware Supply", phone: "98XXXXXX34", creditLimit: 40000 },
  { id: "c-3", name: "Anand Electronics", phone: "97XXXXXX56", creditLimit: 30000 },
  { id: "c-4", name: "Patel Dairy & Sweets", phone: "96XXXXXX78", creditLimit: 20000 },
];

export const INITIAL_CREDIT_LEDGER: CreditLedgerEntry[] = [
  {
    id: "cl-1",
    customerId: "c-1",
    kind: "credit",
    date: "2026-11-28",
    dueDate: "2026-12-08",
    amount: 12000,
    note: "Wholesale grocery lot #101",
  },
  {
    id: "cl-2",
    customerId: "c-1",
    kind: "payment",
    date: "2026-12-05",
    amount: 5000,
    paymentMethod: "UPI",
    note: "Part collection #1",
  },
  {
    id: "cl-3",
    customerId: "c-2",
    kind: "credit",
    date: "2026-12-06",
    dueDate: "2026-12-24",
    amount: 15500,
    note: "Fasteners & plumbing stock",
  },
  {
    id: "cl-4",
    customerId: "c-2",
    kind: "payment",
    date: "2026-12-11",
    amount: 7500,
    paymentMethod: "Cash",
    note: "Advance partial payment",
  },
  {
    id: "cl-5",
    customerId: "c-3",
    kind: "credit",
    date: "2026-11-25",
    dueDate: "2026-12-05",
    amount: 9800,
    note: "Cables & lighting batch",
  },
  {
    id: "cl-6",
    customerId: "c-4",
    kind: "credit",
    date: "2026-12-01",
    dueDate: "2026-12-10",
    amount: 4500,
    note: "Packaging cartons",
  },
  {
    id: "cl-7",
    customerId: "c-4",
    kind: "payment",
    date: "2026-12-09",
    amount: 4500,
    paymentMethod: "UPI",
    note: "Full settlement",
  },
];

/**
 * Computes FIFO-allocated unpaid balances per credit invoice so partial collections
 * reduce the oldest credit entries first and overdue amounts reflect actual unpaid due invoices.
 */
export function calculateCreditDashboard(
  customers: CreditCustomer[],
  ledger: CreditLedgerEntry[],
  referenceDate: string = DEMO_REFERENCE_TODAY
): CreditDashboardSummary {
  let totalCreditIssued = 0;
  let totalCollected = 0;
  let totalOutstandingBalance = 0;
  let customersWithDuesCount = 0;
  let totalOverdueBalance = 0;

  const customerRows: CustomerCreditSummaryRow[] = customers.map((customer) => {
    const entries = ledger.filter((e) => e.customerId === customer.id);
    const credits = entries
      .filter((e) => e.kind === "credit")
      .sort((a, b) => a.date.localeCompare(b.date));
    const payments = entries.filter((e) => e.kind === "payment");

    const custCredit = credits.reduce((sum, e) => sum + e.amount, 0);
    const custCollected = payments.reduce((sum, e) => sum + e.amount, 0);
    const custBalance = Math.max(0, custCredit - custCollected);

    // FIFO allocation of payments against chronological credit entries to compute exact overdue balance
    let remainingPaid = custCollected;
    let custOverdue = 0;
    for (const credit of credits) {
      const applied = Math.min(credit.amount, remainingPaid);
      remainingPaid -= applied;
      const unpaidForEntry = Math.max(0, credit.amount - applied);
      if (
        unpaidForEntry > 0 &&
        credit.dueDate &&
        credit.dueDate < referenceDate
      ) {
        custOverdue += unpaidForEntry;
      }
    }

    const status: CustomerCreditSummaryRow["status"] =
      custBalance <= 0
        ? "Settled"
        : custOverdue > 0
          ? "Overdue"
          : "Active Due";

    totalCreditIssued += custCredit;
    totalCollected += custCollected;
    totalOutstandingBalance += custBalance;
    totalOverdueBalance += custOverdue;
    if (custBalance > 0) {
      customersWithDuesCount += 1;
    }

    return {
      customer,
      totalCredit: custCredit,
      totalCollected: custCollected,
      outstandingBalance: custBalance,
      overdueBalance: custOverdue,
      status,
      transactionCount: entries.length,
    };
  });

  return {
    totalCreditIssued,
    totalCollected,
    totalOutstandingBalance,
    customersWithDuesCount,
    totalOverdueBalance,
    customerRows,
  };
}

/* ============================================================================
 * DEMO C — INVENTORY & STOCK TRACKER
 * ============================================================================ */

export interface InventoryProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
  openingStock: number;
  lowStockThreshold: number;
}

export interface StockMovement {
  id: string;
  productId: string;
  date: string; // YYYY-MM-DD
  type: "Received" | "Sold";
  quantity: number;
  note: string;
}

export interface InventoryProductRow {
  product: InventoryProduct;
  stockReceived: number;
  stockSold: number;
  currentStock: number;
  costValue: number;
  sellingValue: number;
  stockStatus: "Out of Stock" | "Low Stock" | "In Stock";
}

export interface InventoryDashboardSummary {
  totalProducts: number;
  totalAvailableUnits: number;
  lowStockProductsCount: number;
  outOfStockProductsCount: number;
  inventoryCostValue: number;
  estimatedSellingValue: number;
  productRows: InventoryProductRow[];
}

export const INITIAL_INVENTORY_PRODUCTS: InventoryProduct[] = [
  {
    id: "p-1",
    name: "Basmati Rice 5kg Bag",
    sku: "GR-101",
    category: "Groceries",
    costPrice: 410,
    sellingPrice: 520,
    openingStock: 24,
    lowStockThreshold: 8,
  },
  {
    id: "p-2",
    name: "Cold-Pressed Mustard Oil 1L",
    sku: "GR-104",
    category: "Groceries",
    costPrice: 155,
    sellingPrice: 195,
    openingStock: 10,
    lowStockThreshold: 8,
  },
  {
    id: "p-3",
    name: "LED Bulb 9W Pack",
    sku: "EL-202",
    category: "Electricals",
    costPrice: 75,
    sellingPrice: 115,
    openingStock: 30,
    lowStockThreshold: 10,
  },
  {
    id: "p-4",
    name: "Stainless Steel Thermal Flask",
    sku: "HM-305",
    category: "Homeware",
    costPrice: 320,
    sellingPrice: 499,
    openingStock: 4,
    lowStockThreshold: 5,
  },
  {
    id: "p-5",
    name: "Heavy-Duty Packing Tape Roll",
    sku: "PK-401",
    category: "Packaging",
    costPrice: 38,
    sellingPrice: 60,
    openingStock: 12,
    lowStockThreshold: 6,
  },
];

export const INITIAL_STOCK_MOVEMENTS: StockMovement[] = [
  {
    id: "sm-1",
    productId: "p-1",
    date: "2026-12-10",
    type: "Sold",
    quantity: 6,
    note: "Daily retail counter sales",
  },
  {
    id: "sm-2",
    productId: "p-2",
    date: "2026-12-11",
    type: "Sold",
    quantity: 5,
    note: "Customer kitchen restock",
  },
  {
    id: "sm-3",
    productId: "p-3",
    date: "2026-12-12",
    type: "Received",
    quantity: 12,
    note: "Supplier batch #882",
  },
  {
    id: "sm-4",
    productId: "p-4",
    date: "2026-12-13",
    type: "Sold",
    quantity: 4,
    note: "Cleared existing shelf stock",
  },
];

export function calculateInventoryDashboard(
  products: InventoryProduct[],
  movements: StockMovement[]
): InventoryDashboardSummary {
  let totalAvailableUnits = 0;
  let lowStockProductsCount = 0;
  let outOfStockProductsCount = 0;
  let inventoryCostValue = 0;
  let estimatedSellingValue = 0;

  const productRows: InventoryProductRow[] = products.map((product) => {
    let stockReceived = 0;
    let stockSold = 0;
    for (const m of movements) {
      if (m.productId !== product.id) continue;
      if (m.type === "Received") stockReceived += m.quantity;
      else stockSold += m.quantity;
    }

    const currentStock = Math.max(
      0,
      product.openingStock + stockReceived - stockSold
    );
    const costValue = currentStock * product.costPrice;
    const sellingValue = currentStock * product.sellingPrice;

    const stockStatus: InventoryProductRow["stockStatus"] =
      currentStock === 0
        ? "Out of Stock"
        : currentStock <= product.lowStockThreshold
          ? "Low Stock"
          : "In Stock";

    totalAvailableUnits += currentStock;
    inventoryCostValue += costValue;
    estimatedSellingValue += sellingValue;
    if (stockStatus === "Out of Stock") {
      outOfStockProductsCount += 1;
    } else if (stockStatus === "Low Stock") {
      lowStockProductsCount += 1;
    }

    return {
      product,
      stockReceived,
      stockSold,
      currentStock,
      costValue,
      sellingValue,
      stockStatus,
    };
  });

  return {
    totalProducts: products.length,
    totalAvailableUnits,
    lowStockProductsCount,
    outOfStockProductsCount,
    inventoryCostValue,
    estimatedSellingValue,
    productRows,
  };
}

export function validateStockMovement(
  currentStock: number,
  type: "Received" | "Sold",
  quantity: number
): string | null {
  if (!Number.isFinite(quantity) || quantity <= 0 || !Number.isInteger(quantity)) {
    return "Enter a whole quantity greater than 0.";
  }
  if (type === "Sold" && quantity > currentStock) {
    return `Cannot sell ${quantity} units — only ${currentStock} available in stock. Negative stock is prevented.`;
  }
  return null;
}
