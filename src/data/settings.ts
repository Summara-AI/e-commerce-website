/**
 * Store settings — Shopify Shop / theme settings mapping later.
 */

export const SITE_SETTINGS = {
  name: "SCYN",
  legalName: "SCYN",
  tagline: "Skincare You Need.",
  url: "https://koreanskinlab.pk",
  locale: "en_PK",
  currency: "PKR" as const,
  country: "PK",
  description:
    "SCYN — 100% authentic Korean skincare for Pakistan. Verified products, thoughtfully curated routines, and a calmer way to shop K-beauty.",
  /** Raster 1200×630 social card built from the official SCYN complete lockup */
  defaultOgImage: "/og-default.png",
  /** Shopify hosted account area — custom /account/* pages are not linked. */
  accountUrl: process.env.SHOPIFY_ACCOUNT_URL || "https://koreanskinlab.pk/account",
  email: "Scynpk@gmail.com",
  phone: "",
  phoneHref: "",
  /** Icon-only WhatsApp link — the number is never rendered as text. */
  whatsappHref: "https://wa.me/923254294758",
  address: {
    street: "",
    city: "",
    region: "",
    postalCode: "",
    country: "PK",
    formatted: "",
  },
  hours: "",
  /** Replace with official brand profile URLs before launch */
  sameAs: [] as string[],
} as const;

export type SiteSettings = typeof SITE_SETTINGS;
