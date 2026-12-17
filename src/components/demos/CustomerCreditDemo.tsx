import React, { useState, useEffect, useMemo } from "react";
import {
  UserPlus,
  Pencil,
  Trash2,
  RotateCcw,
  Search,
  AlertTriangle,
} from "lucide-react";
import {
  INITIAL_CREDIT_CUSTOMERS,
  INITIAL_CREDIT_LEDGER,
  DEMO_REFERENCE_TODAY,
  calculateCreditDashboard,
  type CreditCustomer,
  type CreditLedgerEntry,
  type PaymentMethod,
} from "../../utils/demoCalculations";
import { formatINR } from "../../utils/formatting";
import { trackConversionEvent } from "../../utils/analytics";
import { downloadCsvFile } from "../../utils/csvExport";
import type { ProProductId } from "../../config/storeConfig";
import { DemoUnlockBar } from "./DemoUnlockBar";
import {
  DonutBreakdownCard,
  HorizontalBreakdownCard,
} from "../charts/DashboardCharts";

interface CustomerCreditDemoProps {
  onUnlockPro?: (productId: ProProductId, contextSummary: string) => void;
  onCustomizeDemo?: (toolOption: string) => void;
}

const STORAGE_KEY = "simpletools_demo_credit_v1";

interface CreditState {
  customers: CreditCustomer[];
  ledger: CreditLedgerEntry[];
}

function loadInitialCreditState(): CreditState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        Array.isArray(parsed.customers) &&
        Array.isArray(parsed.ledger)
      ) {
        return parsed;
      }
    }
  } catch {
    // fallback
  }
  return {
    customers: INITIAL_CREDIT_CUSTOMERS,
    ledger: INITIAL_CREDIT_LEDGER,
  };
}

export const CustomerCreditDemo: React.FC<CustomerCreditDemoProps> = ({
  onUnlockPro,
  onCustomizeDemo,
}) => {
  const [state, setState] = useState<CreditState>(loadInitialCreditState);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(
    () => state.customers[0]?.id ?? ""
  );

  // Customer form (Add / Edit)
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(
    null
  );
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custLimit, setCustLimit] = useState("25000");
  const [custError, setCustError] = useState<string | null>(null);

  // Delete confirmation for customers who have transactions
  const [confirmDeleteCustId, setConfirmDeleteCustId] = useState<string | null>(
    null
  );

  // Ledger form (Record Credit or Payment)
  const [entryKind, setEntryKind] = useState<"credit" | "payment">("credit");
  const [entryCustomerId, setEntryCustomerId] = useState<string>(
    () => state.customers[0]?.id ?? ""
  );
  const [entryDate, setEntryDate] = useState(DEMO_REFERENCE_TODAY);
  const [entryDueDate, setEntryDueDate] = useState("2026-12-27");
  const [entryAmount, setEntryAmount] = useState("");
  const [entryMethod, setEntryMethod] = useState<PaymentMethod>("UPI");
  const [entryNote, setEntryNote] = useState("");
  const [ledgerError, setLedgerError] = useState<string | null>(null);

  // Explicit overpayment confirmation state
  const [pendingOverpayment, setPendingOverpayment] = useState<{
    customerId: string;
    customerName: string;
    outstanding: number;
    amount: number;
    date: string;
    paymentMethod: PaymentMethod;
    note: string;
  } | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [balanceFilter, setBalanceFilter] = useState<
    "All" | "WithDues" | "Overdue" | "Settled"
  >("All");

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const dashboard = useMemo(
    () =>
      calculateCreditDashboard(
        state.customers,
        state.ledger,
        DEMO_REFERENCE_TODAY
      ),
    [state.customers, state.ledger]
  );

  const filteredRows = useMemo(() => {
    return dashboard.customerRows.filter((row) => {
      const q = searchQuery.trim().toLowerCase();
      if (
        q &&
        !row.customer.name.toLowerCase().includes(q) &&
        !row.customer.phone.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (balanceFilter === "WithDues" && row.outstandingBalance <= 0) {
        return false;
      }
      if (balanceFilter === "Overdue" && row.status !== "Overdue") {
        return false;
      }
      if (balanceFilter === "Settled" && row.outstandingBalance > 0) {
        return false;
      }
      return true;
    });
  }, [dashboard.customerRows, searchQuery, balanceFilter]);

  const selectedCustomerSummary = useMemo(
    () =>
      dashboard.customerRows.find(
        (r) => r.customer.id === selectedCustomerId
      ) ?? null,
    [dashboard.customerRows, selectedCustomerId]
  );

  const selectedCustomerHistory = useMemo(
    () =>
      state.ledger
        .filter((e) => e.customerId === selectedCustomerId)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state.ledger, selectedCustomerId]
  );

  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = custName.trim();
    const parsedLimit = Number(custLimit);
    if (trimmedName.length < 2) {
      setCustError("Enter a customer name (at least 2 characters).");
      return;
    }
    if (!custPhone.trim()) {
      setCustError("Enter a contact phone number or label.");
      return;
    }
    if (!Number.isFinite(parsedLimit) || parsedLimit < 0) {
      setCustError("Credit limit must be ₹0 or higher.");
      return;
    }

    setCustError(null);
    if (editingCustomerId) {
      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === editingCustomerId
            ? {
                ...c,
                name: trimmedName,
                phone: custPhone.trim(),
                creditLimit: parsedLimit,
              }
            : c
        ),
      }));
      setEditingCustomerId(null);
    } else {
      const newCust: CreditCustomer = {
        id: `c-${Date.now()}`,
        name: trimmedName,
        phone: custPhone.trim(),
        creditLimit: parsedLimit,
      };
      setState((prev) => ({
        ...prev,
        customers: [...prev.customers, newCust],
      }));
      setSelectedCustomerId(newCust.id);
      setEntryCustomerId(newCust.id);
    }
    setCustName("");
    setCustPhone("");
    setCustLimit("25000");
  };

  const handleDeleteCustomer = (customerId: string, txCount: number) => {
    if (txCount > 0 && confirmDeleteCustId !== customerId) {
      setConfirmDeleteCustId(customerId);
      return;
    }
    setState((prev) => {
      const nextCustomers = prev.customers.filter((c) => c.id !== customerId);
      const nextLedger = prev.ledger.filter((e) => e.customerId !== customerId);
      return { customers: nextCustomers, ledger: nextLedger };
    });
    if (editingCustomerId === customerId) {
      setEditingCustomerId(null);
      setCustName("");
      setCustPhone("");
      setCustLimit("25000");
      setCustError(null);
    }
    if (selectedCustomerId === customerId) {
      const fallback = state.customers.find((c) => c.id !== customerId);
      setSelectedCustomerId(fallback?.id ?? "");
    }
    if (entryCustomerId === customerId) {
      const fallback = state.customers.find((c) => c.id !== customerId);
      setEntryCustomerId(fallback?.id ?? "");
    }
    setConfirmDeleteCustId(null);
  };

  const commitLedgerEntry = (entry: Omit<CreditLedgerEntry, "id">) => {
    setState((prev) => ({
      ...prev,
      ledger: [{ ...entry, id: `cl-${Date.now()}` }, ...prev.ledger],
    }));
    setSelectedCustomerId(entry.customerId);
    setEntryAmount("");
    setEntryNote("");
    setPendingOverpayment(null);
    setLedgerError(null);
  };

  const handleRecordEntry = (e: React.FormEvent) => {
    e.preventDefault();
    setPendingOverpayment(null);

    if (!entryCustomerId) {
      setLedgerError("Select a customer first.");
      return;
    }
    const amt = Number(entryAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setLedgerError("Enter an amount greater than ₹0.");
      return;
    }
    if (!entryDate) {
      setLedgerError("Select an entry date.");
      return;
    }
    if (entryKind === "credit" && !entryDueDate) {
      setLedgerError("Select a due date for credit entries.");
      return;
    }

    const row = dashboard.customerRows.find(
      (r) => r.customer.id === entryCustomerId
    );
    const currentOutstanding = row?.outstandingBalance ?? 0;

    if (entryKind === "payment" && amt > currentOutstanding) {
      setLedgerError(null);
      setPendingOverpayment({
        customerId: entryCustomerId,
        customerName: row?.customer.name ?? "Customer",
        outstanding: currentOutstanding,
        amount: amt,
        date: entryDate,
        paymentMethod: entryMethod,
        note: entryNote.trim() || "Payment recorded",
      });
      return;
    }

    commitLedgerEntry({
      customerId: entryCustomerId,
      kind: entryKind,
      date: entryDate,
      dueDate: entryKind === "credit" ? entryDueDate : undefined,
      amount: Math.round(amt * 100) / 100,
      paymentMethod: entryKind === "payment" ? entryMethod : undefined,
      note:
        entryNote.trim() ||
        (entryKind === "credit" ? "Credit sale" : "Collection received"),
    });
  };

  const handleResetDemo = () => {
    trackConversionEvent("demo_reset", "credit");
    const initial: CreditState = {
      customers: INITIAL_CREDIT_CUSTOMERS,
      ledger: INITIAL_CREDIT_LEDGER,
    };
    setState(initial);
    setSelectedCustomerId(INITIAL_CREDIT_CUSTOMERS[0].id);
    setEntryCustomerId(INITIAL_CREDIT_CUSTOMERS[0].id);
    setSearchQuery("");
    setBalanceFilter("All");
    setConfirmDeleteCustId(null);
    setPendingOverpayment(null);
    setCustError(null);
    setLedgerError(null);
    setEditingCustomerId(null);
    setCustName("");
    setCustPhone("");
    setCustLimit("25000");
    setEntryKind("credit");
    setEntryDate(DEMO_REFERENCE_TODAY);
    setEntryDueDate("2026-12-27");
    setEntryAmount("");
    setEntryMethod("UPI");
    setEntryNote("");
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Reset */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#E2E8F0] pb-4">
        <div>
          <h3 className="font-display text-xl font-bold text-[#0F172A]">
            Customer Credit &amp; Dues Manager
          </h3>
          <p className="text-xs text-[#64748B]">
            Reference demo date: <span className="font-mono-tabular">{DEMO_REFERENCE_TODAY}</span> ·
            Credits with due dates before {DEMO_REFERENCE_TODAY} and unpaid balances
            are automatically marked Overdue.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetDemo}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 self-start whitespace-nowrap rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#635BFF] transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Reset Demo</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-[11px] font-medium text-[#64748B]">
            Total Credit Issued
          </p>
          <p className="mt-1 font-mono-tabular text-base font-bold text-[#0F172A]">
            {formatINR(dashboard.totalCreditIssued)}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-[11px] font-medium text-[#64748B]">
            Total Collected
          </p>
          <p className="mt-1 font-mono-tabular text-base font-bold text-[#16A34A]">
            {formatINR(dashboard.totalCollected)}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-[11px] font-medium text-[#64748B]">
            Outstanding Balance
          </p>
          <p className="mt-1 font-mono-tabular text-base font-bold text-[#635BFF]">
            {formatINR(dashboard.totalOutstandingBalance)}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-[11px] font-medium text-[#64748B]">
            Customers With Dues
          </p>
          <p className="mt-1 font-mono-tabular text-base font-bold text-[#0F172A]">
            {dashboard.customersWithDuesCount}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-[11px] font-medium text-[#64748B]">
            Overdue Balance
          </p>
          <p className="mt-1 font-mono-tabular text-base font-bold text-red-700">
            {formatINR(dashboard.totalOverdueBalance)}
          </p>
        </div>
      </div>

      {/* Executive AR Visual Graphics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DonutBreakdownCard
          title="Receivables Health: Collected vs. Overdue"
          subtitle="Live split across total issued customer credit"
          centerTop={
            dashboard.totalCreditIssued > 0
              ? `${Math.round(
                  (dashboard.totalCollected / dashboard.totalCreditIssued) * 100
                )}%`
              : "0%"
          }
          centerBottom="Collected"
          segments={[
            {
              label: "Collected",
              value: dashboard.totalCollected,
              color: "#14B8A6",
              formattedValue: formatINR(dashboard.totalCollected),
            },
            {
              label: "Current Dues (Not Overdue)",
              value: Math.max(
                0,
                dashboard.totalOutstandingBalance - dashboard.totalOverdueBalance
              ),
              color: "#635BFF",
              formattedValue: formatINR(
                Math.max(
                  0,
                  dashboard.totalOutstandingBalance -
                    dashboard.totalOverdueBalance
                )
              ),
            },
            {
              label: "Overdue Balance",
              value: dashboard.totalOverdueBalance,
              color: "#DC2626",
              formattedValue: formatINR(dashboard.totalOverdueBalance),
            },
          ]}
        />

        <HorizontalBreakdownCard
          title="How Customers Paid — Collections by Mode"
          subtitle="Breakdown of partial and full dues collected"
          items={(["UPI", "Cash", "Other"] as const).map((mode, idx) => {
            const sum = state.ledger
              .filter(
                (entry) =>
                  entry.kind === "payment" &&
                  (entry.paymentMethod ?? "UPI") === mode
              )
              .reduce((acc, entry) => acc + entry.amount, 0);
            const colors = ["#14B8A6", "#0F172A", "#635BFF"];
            return {
              label: mode === "Other" ? "Bank / Other" : mode,
              value: sum,
              color: colors[idx],
              formattedValue: formatINR(sum),
            };
          })}
        />
      </div>

      {/* Action Forms: Customer Add/Edit + Record Credit/Payment */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Form 1: Add / Edit Customer */}
        <form
          onSubmit={handleSaveCustomer}
          noValidate
          className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-[#0F172A]">
              {editingCustomerId ? "Edit Customer" : "Add Customer"}
            </h4>
            {editingCustomerId && (
              <button
                type="button"
                onClick={() => {
                  setEditingCustomerId(null);
                  setCustName("");
                  setCustPhone("");
                  setCustLimit("25000");
                }}
                className="text-xs font-medium text-[#64748B] hover:text-[#0F172A]"
              >
                Cancel
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label
                htmlFor="demo-cust-name"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Customer Name
              </label>
              <input
                id="demo-cust-name"
                type="text"
                value={custName}
                onChange={(e) => setCustName(e.target.value)}
                placeholder="e.g. Verma Traders"
                className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A]"
              />
            </div>

            <div>
              <label
                htmlFor="demo-cust-phone"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Phone
              </label>
              <input
                id="demo-cust-phone"
                type="text"
                value={custPhone}
                onChange={(e) => setCustPhone(e.target.value)}
                placeholder="e.g. 98XXXXXX90"
                className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A]"
              />
            </div>

            <div>
              <label
                htmlFor="demo-cust-limit"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Credit Limit (₹)
              </label>
              <input
                id="demo-cust-limit"
                type="number"
                min="0"
                value={custLimit}
                onChange={(e) => setCustLimit(e.target.value)}
                className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm font-mono-tabular text-[#0F172A]"
              />
            </div>
          </div>

          {custError && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {custError}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#635BFF] hover:text-[#635BFF] transition-colors"
          >
            <UserPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{editingCustomerId ? "Update Customer" : "Add Customer"}</span>
          </button>
        </form>

        {/* Form 2: Record Credit Given or Partial Payment */}
        <form
          onSubmit={handleRecordEntry}
          noValidate
          className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-[#0F172A]">
              Record Credit or Collection
            </h4>
            <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-white p-0.5">
              <button
                type="button"
                onClick={() => {
                  setEntryKind("credit");
                  setPendingOverpayment(null);
                }}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  entryKind === "credit"
                    ? "bg-[#635BFF] text-white"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                Credit Given
              </button>
              <button
                type="button"
                onClick={() => {
                  setEntryKind("payment");
                  setPendingOverpayment(null);
                }}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  entryKind === "payment"
                    ? "bg-[#16A34A] text-white"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                Payment Received
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="demo-credit-cust"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Customer
              </label>
              <select
                id="demo-credit-cust"
                value={entryCustomerId}
                onChange={(e) => {
                  setEntryCustomerId(e.target.value);
                  setPendingOverpayment(null);
                }}
                className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A]"
              >
                <option value="">Select customer...</option>
                {state.customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="demo-credit-amount"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Amount (₹)
              </label>
              <input
                id="demo-credit-amount"
                type="number"
                min="1"
                value={entryAmount}
                onChange={(e) => {
                  setEntryAmount(e.target.value);
                  setPendingOverpayment(null);
                }}
                placeholder="e.g. 5000"
                className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm font-mono-tabular text-[#0F172A]"
              />
            </div>

            <div>
              <label
                htmlFor="demo-credit-date"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Entry Date
              </label>
              <input
                id="demo-credit-date"
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A]"
              />
            </div>

            {entryKind === "credit" ? (
              <div>
                <label
                  htmlFor="demo-credit-duedate"
                  className="block text-xs font-medium text-[#0F172A] mb-1"
                >
                  Due Date
                </label>
                <input
                  id="demo-credit-duedate"
                  type="date"
                  value={entryDueDate}
                  onChange={(e) => setEntryDueDate(e.target.value)}
                  className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A]"
                />
              </div>
            ) : (
              <div>
                <label
                  htmlFor="demo-credit-method"
                  className="block text-xs font-medium text-[#0F172A] mb-1"
                >
                  Payment Mode
                </label>
                <select
                  id="demo-credit-method"
                  value={entryMethod}
                  onChange={(e) =>
                    setEntryMethod(e.target.value as PaymentMethod)
                  }
                  className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A]"
                >
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="demo-credit-note"
              className="block text-xs font-medium text-[#0F172A] mb-1"
            >
              Notes
            </label>
            <input
              id="demo-credit-note"
              type="text"
              value={entryNote}
              onChange={(e) => setEntryNote(e.target.value)}
              placeholder={
                entryKind === "credit"
                  ? "Invoice or stock lot note"
                  : "Partial collection note"
              }
              className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A]"
            />
          </div>

          {ledgerError && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {ledgerError}
            </p>
          )}

          {pendingOverpayment && (
            <div
              role="alert"
              className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 space-y-2"
            >
              <p className="flex items-start gap-1.5 font-medium">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
                <span>
                  Payment ({formatINR(pendingOverpayment.amount)}) exceeds{" "}
                  {pendingOverpayment.customerName}&apos;s outstanding balance (
                  {formatINR(pendingOverpayment.outstanding)}). Confirm only if
                  recording an advance payment.
                </span>
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    commitLedgerEntry({
                      customerId: pendingOverpayment.customerId,
                      kind: "payment",
                      date: pendingOverpayment.date,
                      amount: pendingOverpayment.amount,
                      paymentMethod: pendingOverpayment.paymentMethod,
                      note: pendingOverpayment.note,
                    })
                  }
                  className="rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800"
                >
                  Confirm Overpayment
                </button>
                <button
                  type="button"
                  onClick={() => setPendingOverpayment(null)}
                  className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="inline-flex min-h-[42px] w-full items-center justify-center rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#635BFF] transition-colors"
          >
            {entryKind === "credit" ? "Record Credit Entry" : "Record Payment"}
          </button>
        </form>
      </div>

      {/* Customer Balances Table + Transaction History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h4 className="text-sm font-bold text-[#0F172A]">
              Customer-Wise Outstanding Dues
            </h4>

            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#64748B]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search customers"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search customer..."
                  className="min-h-[36px] w-44 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-8 pr-2.5 text-xs text-[#0F172A]"
                />
              </div>

              <select
                aria-label="Filter customers by balance"
                value={balanceFilter}
                onChange={(e) =>
                  setBalanceFilter(
                    e.target.value as
                      | "All"
                      | "WithDues"
                      | "Overdue"
                      | "Settled"
                  )
                }
                className="min-h-[36px] rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs text-[#0F172A]"
              >
                <option value="All">All Balances</option>
                <option value="WithDues">With Dues (&gt; ₹0)</option>
                <option value="Overdue">Overdue Only</option>
                <option value="Settled">Settled (₹0)</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                  <th className="py-2 pr-2 font-semibold">Customer</th>
                  <th className="py-2 px-2 font-semibold text-right">Credit</th>
                  <th className="py-2 px-2 font-semibold text-right">Paid</th>
                  <th className="py-2 px-2 font-semibold text-right">Balance</th>
                  <th className="py-2 px-2 font-semibold">Status</th>
                  <th className="py-2 pl-2 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-6 text-center text-xs text-[#64748B]"
                    >
                      No customers match this search or filter.
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((row) => (
                    <tr
                      key={row.customer.id}
                      onClick={() => setSelectedCustomerId(row.customer.id)}
                      className={`cursor-pointer transition-colors ${
                        selectedCustomerId === row.customer.id
                          ? "bg-[#635BFF]/[0.05]"
                          : "hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <td className="py-2.5 pr-2">
                        <p className="font-semibold text-[#0F172A]">
                          {row.customer.name}
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          {row.customer.phone}
                        </p>
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono-tabular text-[#475569]">
                        {formatINR(row.totalCredit)}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono-tabular text-[#16A34A]">
                        {formatINR(row.totalCollected)}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono-tabular font-bold text-[#0F172A]">
                        {formatINR(row.outstandingBalance)}
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap font-semibold">
                        <span
                          className={
                            row.status === "Overdue"
                              ? "text-red-700"
                              : row.status === "Settled"
                                ? "text-[#16A34A]"
                                : "text-amber-700"
                          }
                        >
                          {row.status}
                        </span>
                        {row.customer.creditLimit > 0 &&
                          row.outstandingBalance > row.customer.creditLimit && (
                            <span className="block text-[10px] font-medium text-red-600">
                              Over Limit
                            </span>
                          )}
                      </td>
                      <td
                        className="py-2.5 pl-2 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          aria-label={`Edit ${row.customer.name}`}
                          onClick={() => {
                            setEditingCustomerId(row.customer.id);
                            setCustName(row.customer.name);
                            setCustPhone(row.customer.phone);
                            setCustLimit(String(row.customer.creditLimit));
                            setCustError(null);
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${row.customer.name}`}
                          onClick={() =>
                            handleDeleteCustomer(
                              row.customer.id,
                              row.transactionCount
                            )
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {confirmDeleteCustId && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900 flex flex-wrap items-center justify-between gap-2"
            >
              <span>
                This customer has recorded financial transactions. Deleting will
                remove their full ledger history.
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleDeleteCustomer(confirmDeleteCustId, 1)
                  }
                  className="rounded-lg bg-red-600 px-3 py-1 font-semibold text-white hover:bg-red-700"
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteCustId(null)}
                  className="rounded-lg border border-red-200 bg-white px-3 py-1 font-semibold text-red-900"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Selected Customer Transaction History */}
        <div className="lg:col-span-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
          <div>
            <h4 className="text-sm font-bold text-[#0F172A]">
              Customer Transaction History
            </h4>
            {selectedCustomerSummary ? (
              <p className="mt-0.5 text-xs text-[#64748B]">
                {selectedCustomerSummary.customer.name} · Limit{" "}
                <span className="font-mono-tabular">
                  {formatINR(selectedCustomerSummary.customer.creditLimit)}
                </span>{" "}
                · Overdue{" "}
                <span className="font-mono-tabular font-semibold text-red-700">
                  {formatINR(selectedCustomerSummary.overdueBalance)}
                </span>
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-[#64748B]">
                Click a customer row to view ledger history.
              </p>
            )}
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {selectedCustomerHistory.length === 0 ? (
              <p className="rounded-lg border border-[#E2E8F0] bg-white p-4 text-center text-xs text-[#64748B]">
                No credit or payment records for this customer yet.
              </p>
            ) : (
              selectedCustomerHistory.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-lg border border-[#E2E8F0] bg-white p-3 text-xs flex items-start justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-[#0F172A]">
                      {entry.kind === "credit"
                        ? "Credit Issued"
                        : `Payment (${entry.paymentMethod ?? "UPI"})`}
                    </p>
                    <p className="text-[#475569] mt-0.5">{entry.note}</p>
                    <p className="text-[11px] font-mono-tabular text-[#64748B] mt-1">
                      Date: {entry.date}
                      {entry.dueDate ? ` · Due: ${entry.dueDate}` : ""}
                    </p>
                  </div>
                  <span
                    className={`font-mono-tabular font-bold whitespace-nowrap ${
                      entry.kind === "credit"
                        ? "text-[#0F172A]"
                        : "text-[#16A34A]"
                    }`}
                  >
                    {entry.kind === "credit" ? "+" : "-"}
                    {formatINR(entry.amount)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <DemoUnlockBar
        demoId="credit"
        statsSummary={`${dashboard.customerRows.length} customers · Outstanding ${formatINR(dashboard.totalOutstandingBalance)} · Overdue ${formatINR(dashboard.totalOverdueBalance)}`}
        csvLabel="Export Credit Balances CSV"
        proProductId="pro-credit-aging"
        customToolOption="Customer Credit Tracker"
        onExportCsv={() =>
          downloadCsvFile(
            "neatgrid-customer-credit-export.csv",
            [
              "Customer",
              "Phone",
              "Credit Limit (INR)",
              "Total Credit (INR)",
              "Total Collected (INR)",
              "Outstanding Balance (INR)",
              "Overdue Balance (INR)",
              "Status",
            ],
            filteredRows.map((row) => [
              row.customer.name,
              row.customer.phone,
              row.customer.creditLimit,
              row.totalCredit,
              row.totalCollected,
              row.outstandingBalance,
              row.overdueBalance,
              row.status,
            ])
          )
        }
        onUnlockPro={onUnlockPro}
        onCustomizeDemo={onCustomizeDemo}
      />
    </div>
  );
};
