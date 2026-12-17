/**
 * PRIVACY-CONSCIOUS CLIENT-SIDE EVENT MEASUREMENT
 * ---------------------------------------------------------------------------
 * Measures high-level UX & conversion actions locally in the browser using
 * strictly anonymous event names and non-PII labels.
 *
 * IMPORTANT:
 * - Never stores customer names, phone numbers, emails, or message text.
 * - Does NOT transmit data to external third-party tracking servers.
 * - Local browser counters represent activity in this browser session/device
 *   only—NOT total site-wide website visitor traffic.
 */

export type ConversionEventName =
  | "hero_cta_clicked"
  | "product_demo_opened"
  | "demo_reset"
  | "demo_csv_exported"
  | "demo_unlock_clicked"
  | "free_template_downloaded"
  | "pro_product_selected"
  | "pro_store_checkout_opened"
  | "pro_checkout_action"
  | "pricing_option_selected"
  | "enquiry_form_started"
  | "enquiry_validation_failed"
  | "whatsapp_cta_clicked"
  | "landing_page_viewed"
  | "resource_article_viewed";

const ANALYTICS_STORAGE_KEY = "simpletools_local_metrics_v1";

export type LocalEventCounters = Partial<Record<ConversionEventName, number>>;

export function getLocalEventCounters(): LocalEventCounters {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(ANALYTICS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Records an anonymous aggregated event count locally in browser storage.
 * `metaTag` must contain only safe non-PII identifiers (e.g., template id, route slug).
 */
export function trackConversionEvent(
  eventName: ConversionEventName,
  metaTag?: string
): void {
  if (typeof window === "undefined") return;
  try {
    const counters = getLocalEventCounters();
    counters[eventName] = (counters[eventName] ?? 0) + 1;
    window.localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(counters));

    if (
      typeof CustomEvent !== "undefined" &&
      typeof window.dispatchEvent === "function"
    ) {
      window.dispatchEvent(
        new CustomEvent("simpletools:conversion-event", {
          detail: { eventName, metaTag },
        })
      );
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function resetLocalEventCounters(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ANALYTICS_STORAGE_KEY);
  } catch {
    // ignore
  }
}
