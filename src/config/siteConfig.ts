/**
 * CENTRALIZED BUSINESS CONFIGURATION
 * ---------------------------------------------------------------------------
 * Update the values below to customize your business details across the entire
 * website without modifying any React components.
 */

export const SITE_CONFIG = {
  // Replace with your studio, agency, or brand name
  businessName: "NeatGrid",

  // Short brand tagline used in metadata and footer
  tagline: "Simple Tools. Smarter Business.",

  // WhatsApp phone number with country code, WITHOUT '+' or spaces.
  whatsappNumber: "918247797778",

  // Primary contact email displayed in footer and fallback inquiries
  email: "hello@example.com",

  // Default message prefilled when visitors click generic WhatsApp CTAs
  whatsappDefaultMessage:
    "Hi! I'm interested in your custom business tools. Please share more details.",

  // External intake form URL (e.g., Google Forms, Tally, Typeform).
  // If left as placeholder or empty, "Start Your Project" safely opens WhatsApp/inquiry instead.
  intakeFormUrl: "https://forms.gle/REPLACE_WITH_YOUR_FORM",

  // Optional direct payment links (leave empty string "" if not used)
  paymentUrlIndia: "",
  paymentUrlInternational: "",
  proBundlePaymentUrlIndia: "",
  proBundlePaymentUrlInternational: "",

  // Optional merchant UPI ID (e.g. "yourname@okaxis") shown in Pro checkout when non-empty
  upiId: "",

  // Default currency shown in Pricing ("INR" | "USD")
  currencyDefault: "INR" as "INR" | "USD",

  // Toggle visibility of the Free Templates & Lead Generation section
  freeTemplatesEnabled: true,

  // Standard project turnaround displayed across Hero, Pricing, and How It Works
  deliveryTime: "48–72 hours",

  // Support email shown in legal pages and inquiry fallbacks
  supportEmail: "hello@example.com",

  // Optional social links (leave empty string "" to hide automatically)
  instagramUrl: "",
  facebookUrl: "",
  linkedinUrl: "",
};

/**
 * Checks whether the intake form URL has been replaced with a real link.
 */
export function isIntakeFormConfigured(): boolean {
  const url = SITE_CONFIG.intakeFormUrl.trim();
  if (!url) return false;
  if (url.includes("REPLACE_WITH_YOUR_FORM")) return false;
  return /^https?:\/\//i.test(url);
}

/**
 * Checks whether at least one payment URL is configured for the active currency.
 */
export function getConfiguredPaymentUrl(currency: "INR" | "USD"): string | null {
  const raw =
    currency === "INR"
      ? SITE_CONFIG.paymentUrlIndia.trim()
      : SITE_CONFIG.paymentUrlInternational.trim();
  if (!raw || !/^https?:\/\//i.test(raw)) return null;
  return raw;
}

/**
 * Resolves a product-specific or bundle payment URL if configured.
 */
export function getProductCheckoutUrl(
  currency: "INR" | "USD",
  productUrl?: string,
  isBundle?: boolean
): string | null {
  const direct = productUrl?.trim();
  if (direct && /^https?:\/\//i.test(direct)) return direct;

  if (isBundle) {
    const bundleRaw =
      currency === "INR"
        ? SITE_CONFIG.proBundlePaymentUrlIndia.trim()
        : SITE_CONFIG.proBundlePaymentUrlInternational.trim();
    if (bundleRaw && /^https?:\/\//i.test(bundleRaw)) return bundleRaw;
  }

  return getConfiguredPaymentUrl(currency);
}

/**
 * Returns configured UPI ID if set and non-placeholder.
 */
export function getConfiguredUpiId(): string | null {
  const raw = SITE_CONFIG.upiId.trim();
  if (!raw || !raw.includes("@") || /replace/i.test(raw)) return null;
  return raw;
}
