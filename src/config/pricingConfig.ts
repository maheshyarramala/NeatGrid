export type CurrencyCode = "INR" | "USD";

export interface PricingPackage {
  id: string;
  name: string;
  audience: string;
  inrPrice: string;
  usdPrice: string;
  billingLabel: string;
  isMonthly: boolean;
  badge?: string;
  featured?: boolean;
  description: string;
  features: string[];
  ctaLabel: string;
  whatsappMessage: string;
}

/**
 * CENTRALIZED PRICING CONFIGURATION
 * ---------------------------------------------------------------------------
 * Update package names, INR/USD ranges, feature lists, or CTA labels here.
 * Pricing values are displayed verbatim (no automatic FX conversion).
 */
export const PRICING_PACKAGES: PricingPackage[] = [
  {
    id: "ready-template",
    name: "Ready Template",
    audience: "For self-starters",
    inrPrice: "₹499 – ₹999",
    usdPrice: "$9 – $19",
    billingLabel: "One-time payment",
    isMonthly: false,
    description:
      "Ready-to-use templates for common personal and business workflows.",
    features: [
      "Instant digital template delivery where available",
      "Basic setup instructions",
      "Standard features",
      "Self-service usage",
    ],
    ctaLabel: "Get Template",
    whatsappMessage: "Hi! I'm interested in the Ready Template package.",
  },
  {
    id: "done-for-you",
    name: "Done-For-You Setup",
    audience: "For small businesses & freelancers",
    inrPrice: "₹2,500 – ₹7,500",
    usdPrice: "$35 – $95",
    billingLabel: "One-time payment",
    isMonthly: false,
    badge: "Most Popular",
    featured: true,
    description:
      "We customize and configure your tool around your actual workflow.",
    features: [
      "Customized template",
      "Your categories and fields",
      "Dashboard configuration",
      "Sample data setup",
      "One revision round",
      "Delivery in 48–72 hours for standard projects",
    ],
    ctaLabel: "Get My Custom Tool",
    whatsappMessage: "Hi! I'm interested in the Done-For-You Setup package.",
  },
  {
    id: "custom-mini-app",
    name: "Custom Mini-App + Setup",
    audience: "For growing shops & teams",
    inrPrice: "₹8,000 – ₹15,000",
    usdPrice: "$100 – $180",
    billingLabel: "One-time payment",
    isMonthly: false,
    description:
      "A lightweight custom application designed around your business requirements.",
    features: [
      "Custom interface",
      "Workflow design",
      "Relevant tracking features",
      "Dashboard",
      "Setup assistance",
      "One revision round",
    ],
    ctaLabel: "Discuss Custom App",
    whatsappMessage:
      "Hi! I'm interested in the Custom Mini-App + Setup package.",
  },
  {
    id: "monthly-care",
    name: "Monthly Care Retainer",
    audience: "For ongoing upkeep",
    inrPrice: "₹1,500 – ₹5,000 / month",
    usdPrice: "$20 – $60 / month",
    billingLabel: "Monthly",
    isMonthly: true,
    description:
      "Keep your existing systems organized, updated and running smoothly.",
    features: [
      "Minor updates",
      "Dashboard adjustments",
      "Ongoing support",
      "Small improvements",
      "Priority assistance",
    ],
    ctaLabel: "Ask About Support",
    whatsappMessage:
      "Hi! I'm interested in the Monthly Care Retainer package.",
  },
];
