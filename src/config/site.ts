/**
 * Central site configuration.
 * Edit here to change the announcement bar, social links, newsletter copy,
 * shipping rules and contact details — no layout edits needed. The product
 * catalogue itself lives in the database and is managed from the admin portal
 * at /admin.
 */
export const siteConfig = {
  name: "KARTOZA",
  tagline: "More to Explore, More to Adore.",
  /** Canonical production URL. Set NEXT_PUBLIC_SITE_URL in your host's env settings. */
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://kartoza.com").replace(/\/+$/, ""),
  locale: "en_US",
  currency: "USD",
  description:
    "KARTOZA is a curated edit of lifestyle essentials for pets, cars and the journeys in between. Shop KARTOZA Pet, KARTOZA Auto and KARTOZA Travel — shipped across the United States. More to Explore, More to Adore.",

  /** Slim bar at the very top of every page. Set enabled: false to hide it. */
  announcement: {
    enabled: true,
    text: "Free standard U.S. shipping on orders of $50 or more.",
    linkLabel: "Explore the Travel Edit",
    linkHref: "/travel",
  },

  /**
   * Store rules used by the cart, checkout, order records and policy copy.
   * Amounts are in U.S. dollars.
   */
  commerce: {
    /** Standard U.S. shipping is free when the merchandise subtotal reaches this amount. */
    freeShippingThreshold: 50,
    /** Flat standard shipping rate applied below the free-shipping threshold. */
    flatShippingRate: 5.95,
    /** Maximum quantity of a single product + option combination per order. */
    maxQuantityPerLine: 10,
    /** Maximum quantity allowed while a product is marked "low stock". */
    lowStockMaxQuantity: 5,
    /** How quickly orders leave the warehouse. */
    dispatchEstimate: "1–3 business days",
    /** Standard delivery window after dispatch. */
    deliveryEstimate: "5–10 business days",
    /** Return window for unused items in original packaging. */
    returnWindowDays: 30,
    /** Shipping destination currently supported at checkout. */
    shipsTo: "United States",
    countryCode: "US",
  },

  contact: {
    /**
     * Optional monitored inbox. When empty, the contact page only shows the
     * contact form (which requires an email service to be configured).
     */
    supportEmail: "",
    hours: "Monday–Friday, 9:00 a.m.–5:00 p.m. ET",
    responseNote: "We aim to reply to every message within two business days.",
  },

  /**
   * Social profiles. Add a full URL to make an icon appear in the footer.
   * Icons stay hidden while the URL is empty (""), so no placeholder links ship.
   */
  social: [
    { id: "instagram", label: "Instagram", url: "" },
    { id: "pinterest", label: "Pinterest", url: "" },
    { id: "tiktok", label: "TikTok", url: "" },
    { id: "facebook", label: "Facebook", url: "" },
  ] as Array<{ id: "instagram" | "pinterest" | "tiktok" | "facebook"; label: string; url: string }>,

  newsletter: {
    eyebrow: "The KARTOZA Letter",
    heading: "A little more in your inbox.",
    copy: "New arrivals, seasonal edits and practical notes for life with pets, cars and the open road. Sent occasionally — never noisy.",
    note: "Unsubscribe at any time. We only use your email to send the newsletter.",
  },

  /** Used in policy pages and footer. */
  legal: {
    lastUpdated: "December 2026",
  },
} as const;

export type SiteConfig = typeof siteConfig;

/** Primary navigation — rendered as HOME | PET | AUTO | TRAVEL | ABOUT. */
export const mainNav = [
  { label: "Home", href: "/" },
  { label: "Pet", href: "/pet" },
  { label: "Auto", href: "/auto" },
  { label: "Travel", href: "/travel" },
  { label: "About", href: "/about" },
] as const;

export const footerNav = [
  {
    title: "Shop",
    links: [
      { label: "Shop All", href: "/shop" },
      { label: "KARTOZA Pet", href: "/pet" },
      { label: "KARTOZA Auto", href: "/auto" },
      { label: "KARTOZA Travel", href: "/travel" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Contact Us", href: "/contact" },
      { label: "FAQ", href: "/faq" },
      { label: "Track Your Order", href: "/track" },
      { label: "Shipping Policy", href: "/policies/shipping" },
      { label: "Returns & Refunds", href: "/policies/returns" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About KARTOZA", href: "/about" },
      { label: "Saved Pieces", href: "/wishlist" },
      { label: "Your Bag", href: "/cart" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/policies/privacy" },
      { label: "Terms & Conditions", href: "/policies/terms" },
      { label: "Sourcing & Pricing", href: "/policies/affiliate" },
    ],
  },
] as const;

export const policyLinks = [
  { label: "Shipping Policy", href: "/policies/shipping" },
  { label: "Returns & Refunds", href: "/policies/returns" },
  { label: "Privacy Policy", href: "/policies/privacy" },
  { label: "Terms & Conditions", href: "/policies/terms" },
  { label: "Sourcing & Pricing", href: "/policies/affiliate" },
] as const;
