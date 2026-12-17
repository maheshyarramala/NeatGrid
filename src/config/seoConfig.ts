/**
 * CENTRALIZED SEO & DOMAIN CONFIGURATION
 * ---------------------------------------------------------------------------
 * Replace `productionDomain` below with your actual live domain (without a
 * trailing slash) once deployed (e.g. "https://neatgrid.example.com").
 * Do not leave placeholder text before submitting sitemap.xml to Google Search Console.
 */
export const SEO_CONFIG = {
  siteName: "NeatGrid",
  productionDomain: "https://REPLACE_WITH_YOUR_DOMAIN.com",
  defaultTitle:
    "Custom Excel Trackers, Small Business Tools & Mini-Apps | NeatGrid",
  defaultDescription:
    "Download free daily sales, expense, EMI & customer credit Excel templates, try interactive demos, or get custom small business spreadsheets and mini-apps built around your workflow.",
  defaultKeywords:
    "custom Excel trackers, small business management tools, daily sales tracker, business expense tracker, customer credit tracker, inventory management spreadsheet, freelancer income and expense tracker, custom business mini-app, shop management software, business automation solutions",
};

export interface RouteSeoMeta {
  path: string;
  title: string;
  description: string;
  ogType?: "website" | "article";
}

export function isProductionDomainConfigured(): boolean {
  const domain = SEO_CONFIG.productionDomain.trim();
  if (!domain || domain.includes("REPLACE_WITH_YOUR_DOMAIN")) return false;
  return /^https?:\/\//i.test(domain);
}

export function getCanonicalBaseUrl(): string {
  if (isProductionDomainConfigured()) {
    return SEO_CONFIG.productionDomain.replace(/\/+$/, "");
  }
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }
  return "";
}

export function buildCanonicalUrl(path: string): string {
  const normalizedPath = path === "/" ? "/" : `/${path.replace(/^\/+|\/+$/g, "")}`;
  const base = getCanonicalBaseUrl();
  return base ? `${base}${normalizedPath}` : normalizedPath;
}

function upsertMetaTag(
  attrName: "name" | "property",
  attrValue: string,
  content: string
) {
  if (typeof document === "undefined") return;
  let el = document.querySelector<HTMLMetaElement>(
    `meta[${attrName}="${attrValue}"]`
  );
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonicalLink(href: string) {
  if (typeof document === "undefined") return;
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export function applyRouteSeo(meta: RouteSeoMeta) {
  if (typeof document === "undefined") return;

  const canonicalUrl = buildCanonicalUrl(meta.path);
  document.title = meta.title;

  upsertMetaTag("name", "description", meta.description);
  upsertMetaTag("property", "og:type", meta.ogType ?? "website");
  upsertMetaTag("property", "og:title", meta.title);
  upsertMetaTag("property", "og:description", meta.description);
  upsertMetaTag("property", "og:site_name", SEO_CONFIG.siteName);
  if (canonicalUrl.startsWith("http")) {
    upsertMetaTag("property", "og:url", canonicalUrl);
    upsertCanonicalLink(canonicalUrl);
  }
  upsertMetaTag("name", "twitter:title", meta.title);
  upsertMetaTag("name", "twitter:description", meta.description);
}
