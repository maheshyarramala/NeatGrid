import { SITE_CONFIG, isIntakeFormConfigured } from "../config/siteConfig";

/**
 * Returns cleaned WhatsApp number digits (no '+' or spaces).
 */
export function getCleanedWhatsAppNumber(): string {
  return SITE_CONFIG.whatsappNumber.replace(/[^\d]/g, "");
}

/**
 * Checks whether a real WhatsApp number has been configured.
 * Detects placeholder values like "919XXXXXXXXX" or empty strings.
 */
export function isWhatsAppConfigured(): boolean {
  const raw = SITE_CONFIG.whatsappNumber.trim();
  if (!raw) return false;
  if (/x/i.test(raw) || /replace/i.test(raw)) return false;
  const digits = getCleanedWhatsAppNumber();
  return digits.length >= 8 && digits.length <= 15;
}

/**
 * Checks whether a real email address has been configured.
 */
export function isEmailConfigured(): boolean {
  const email = SITE_CONFIG.email.trim();
  return Boolean(email) && !email.includes("example.com") && email.includes("@");
}

/**
 * Generates a properly URL-encoded WhatsApp click-to-chat URL.
 * Returns null if WhatsApp is not yet configured to avoid broken links.
 */
export function getWhatsAppUrl(message?: string): string | null {
  if (!isWhatsAppConfigured()) {
    return null;
  }
  const digits = getCleanedWhatsAppNumber();
  const text = encodeURIComponent(
    (message ?? SITE_CONFIG.whatsappDefaultMessage).trim()
  );
  return `https://wa.me/${digits}?text=${text}`;
}

/**
 * Resolves the primary project start URL (intake form first, else WhatsApp).
 */
export function getProjectStartUrl(fallbackMessage?: string): string | null {
  if (isIntakeFormConfigured()) {
    return SITE_CONFIG.intakeFormUrl.trim();
  }
  return getWhatsAppUrl(
    fallbackMessage ??
      "Hi! I'd like to start a custom business tool project. Please share the intake details."
  );
}
