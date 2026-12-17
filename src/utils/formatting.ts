/**
 * Formats a numeric amount in Indian Rupees (e.g., ₹10,00,000) using the en-IN locale.
 * Safely handles NaN, Infinity, and negative values.
 */
export function formatINR(amount: number, showDecimals = false): string {
  if (!Number.isFinite(amount)) {
    return "₹0";
  }

  const absFormatted = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(Math.abs(amount));

  return amount < 0 ? `-${absFormatted}` : absFormatted;
}

/**
 * Formats a numeric amount in US Dollars.
 */
export function formatUSD(amount: number, showDecimals = false): string {
  if (!Number.isFinite(amount)) {
    return "$0";
  }

  const absFormatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(Math.abs(amount));

  return amount < 0 ? `-${absFormatted}` : absFormatted;
}

/**
 * Formats a month count into a human-readable years + months string.
 */
export function formatDurationFromMonths(totalMonths: number): string {
  if (!Number.isFinite(totalMonths) || totalMonths <= 0) {
    return "0 months";
  }

  const rounded = Math.round(totalMonths);
  const years = Math.floor(rounded / 12);
  const months = rounded % 12;

  if (years === 0) {
    return `${months} ${months === 1 ? "month" : "months"}`;
  }
  if (months === 0) {
    return `${years} ${years === 1 ? "yr" : "yrs"}`;
  }
  return `${years} ${years === 1 ? "yr" : "yrs"} ${months} ${
    months === 1 ? "mo" : "mos"
  }`;
}

/**
 * Parses a numeric input string safely, returning null if empty or invalid.
 */
export function parseNumericInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) return null;
  return parsed;
}
