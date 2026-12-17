import type { CurrencyCode, PricingPackage } from "../config/pricingConfig";
import { SITE_CONFIG } from "../config/siteConfig";

export function getDefaultCurrency(): CurrencyCode {
  return SITE_CONFIG.currencyDefault === "USD" ? "USD" : "INR";
}

export function getPackagePriceDisplay(
  pkg: PricingPackage,
  currency: CurrencyCode
): string {
  return currency === "INR" ? pkg.inrPrice : pkg.usdPrice;
}

export function getCurrencySymbol(currency: CurrencyCode): string {
  return currency === "INR" ? "₹" : "$";
}
