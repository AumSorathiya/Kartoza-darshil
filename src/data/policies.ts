import { siteConfig } from "@/config/site";

export type PolicySlug = "affiliate" | "shipping" | "returns" | "privacy" | "terms";

export interface PolicySection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface Policy {
  slug: PolicySlug;
  title: string;
  /** Short label used in breadcrumbs, footer and the policy switcher. */
  shortTitle: string;
  /** One-line summary shown under the page title. */
  summary: string;
  seoTitle: string;
  seoDescription: string;
  sections: PolicySection[];
}

const { commerce } = siteConfig;
const freeShipping = `$${commerce.freeShippingThreshold.toFixed(2)}`;
const flatShipping = `$${commerce.flatShippingRate.toFixed(2)}`;
const contactLine = `You can reach us through the contact form on our Contact page (${siteConfig.url.replace(/^https?:\/\//, "")}/contact).${
  siteConfig.contact.supportEmail ? ` You can also email ${siteConfig.contact.supportEmail}.` : ""
} We aim to reply within two business days.`;

export const policies: Policy[] = [
  {
    slug: "affiliate",
    title: "Sourcing & Pricing Policy",
    shortTitle: "Sourcing & Pricing",
    summary:
      "KARTOZA sells directly through this site. Here is how our edit is chosen, how prices work and how we are paid.",
    seoTitle: "Sourcing & Pricing Policy | KARTOZA",
    seoDescription:
      "How KARTOZA sources its curated edit, sets prices in U.S. dollars and earns revenue through direct sales — with no affiliate links or sponsored placements.",
    sections: [
      {
        heading: "The short version",
        paragraphs: [
          "KARTOZA is a direct-sale store. When you add a piece to your bag and place an order, you are buying from KARTOZA. We accept the order, arrange fulfilment and collect payment (currently cash on delivery).",
          "We do not use affiliate links, sponsored placements or paid rankings. The price you see on a product page is our price, in U.S. dollars, and the price you pay at checkout is the same.",
        ],
      },
      {
        heading: "How we choose pieces",
        paragraphs: [
          "Every piece in the edit has to solve something real for pet owners, drivers or travellers. We look for useful materials, simple installation or use, sensible care and a finish that fits quietly into everyday life.",
          "We keep the collection small on purpose. Products are selected on their merits; nobody pays us to include a product or to write a positive description. We do not publish invented ratings, reviews or testimonials.",
        ],
      },
      {
        heading: "Pricing",
        bullets: [
          "All prices are shown in U.S. dollars (USD).",
          "Prices and availability can change; if a price has changed before you place an order, we tell you at checkout rather than charging a different amount.",
          "Standard shipping is free on merchandise subtotals of " +
            freeShipping +
            " or more, otherwise a flat " +
            flatShipping +
            " applies.",
          "The total shown at checkout is the full amount you pay — there are no hidden fees or online payment charges.",
        ],
      },
      {
        heading: "How KARTOZA makes money",
        paragraphs: [
          "Through the sale of products on this site. Because our revenue comes directly from customers rather than commissions, the pieces we stock and the way we describe them are answerable only to the people who buy them.",
        ],
      },
      {
        heading: "Questions",
        paragraphs: [contactLine],
      },
    ],
  },
  {
    slug: "shipping",
    title: "Shipping & Fulfilment Policy",
    shortTitle: "Shipping & Fulfilment",
    summary: "Where we ship, how much it costs, how quickly your order leaves and how to track it.",
    seoTitle: "Shipping & Fulfilment Policy | KARTOZA",
    seoDescription:
      "KARTOZA shipping policy: ships within the United States, free standard shipping on orders of $50 or more and a flat $5.95 below that, with dispatch and delivery estimates.",
    sections: [
      {
        heading: "Where we ship",
        paragraphs: [
          `KARTOZA currently ships to addresses within the ${commerce.shipsTo} only. At checkout we ask for a U.S. street address, state and ZIP code. We are unable to deliver to P.O. boxes outside the U.S. or to international addresses at this time.`,
        ],
      },
      {
        heading: "Shipping rates",
        bullets: [
          `Standard shipping is free when your merchandise subtotal (the total of your items after any discounts, before shipping) is ${freeShipping} or more.`,
          `Below ${freeShipping}, a flat standard shipping rate of ${flatShipping} applies to every order.`,
          "The shipping charge is recalculated and confirmed on the checkout page and in your order summary before you place the order.",
          `Your order total, including shipping, is collected in cash on delivery.`,
        ],
      },
      {
        heading: "Dispatch and delivery estimates",
        bullets: [
          `Orders are typically packed and dispatched within ${commerce.dispatchEstimate}.`,
          `Standard delivery takes about ${commerce.deliveryEstimate} after dispatch, depending on your location and carrier conditions.`,
          "If an item in your order is delayed, we will let you know using the email address or phone number you gave at checkout.",
        ],
      },
      {
        heading: "Tracking your order",
        paragraphs: [
          "After placing an order you will see a confirmation page with your order number. You can check its status at any time on our Track Your Order page using that order number and the email address from checkout.",
          "Order statuses move from Pending (received) to Processing (being packed) to Shipped (on its way) and Delivered. If an order is cancelled, it will be marked as such and nothing is due.",
        ],
      },
      {
        heading: "Damaged or missing deliveries",
        paragraphs: [
          "If a parcel arrives damaged, or has not arrived within the estimated window, contact us through the Contact page with your order number. We will look into it with the carrier and make it right, including a replacement or refund where appropriate.",
        ],
      },
      {
        heading: "Questions",
        paragraphs: [contactLine],
      },
    ],
  },
  {
    slug: "returns",
    title: "Returns & Refunds Policy",
    shortTitle: "Returns & Refunds",
    summary: `Unused items can be returned within ${commerce.returnWindowDays} days of delivery in their original packaging.`,
    seoTitle: "Returns & Refunds Policy | KARTOZA",
    seoDescription:
      "KARTOZA returns policy: 30-day returns on unused items in original packaging, how to start a return and how refunds are issued for cash-on-delivery orders.",
    sections: [
      {
        heading: "Our return window",
        paragraphs: [
          `If a piece isn't right, you can return it within ${commerce.returnWindowDays} days of delivery for a refund or exchange, provided it is unused, in its original condition and packaging, and includes everything that came with it.`,
        ],
      },
      {
        heading: "How to start a return",
        bullets: [
          "Contact us through the Contact page with your order number and the item you would like to return.",
          "We will reply with return instructions and the address to send the parcel to. Please do not send items back before contacting us.",
          "Pack the item securely in its original packaging and include your order number inside the parcel.",
          "Return shipping is the customer's responsibility unless the item arrived damaged, faulty or incorrect, in which case we cover it.",
        ],
      },
      {
        heading: "Damaged, faulty or incorrect items",
        paragraphs: [
          "If your order arrives damaged, faulty or different from what you ordered, contact us within 7 days of delivery with your order number and, where possible, a photo of the item and packaging. We will arrange a replacement or a full refund, including any shipping paid.",
        ],
      },
      {
        heading: "Refunds",
        paragraphs: [
          "Once your return arrives and has been inspected, we will contact you to confirm whether it has been approved. Approved refunds are issued for the price paid for the returned item, including any shipping paid on the original order only where the whole order is returned or the item was faulty. Because orders are paid in cash on delivery, refunds are arranged with you directly by the method we agree (for example a bank transfer or store credit).",
        ],
      },
      {
        heading: "Non-returnable items",
        bullets: [
          "Items returned used, washed, damaged or missing parts or original packaging may not be accepted or may be subject to a deduction.",
          "For hygiene reasons, opened grooming or consumable products cannot be returned unless faulty.",
          "Final-sale items will be marked as such on the product page before you buy.",
        ],
      },
      {
        heading: "Questions",
        paragraphs: [contactLine],
      },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    shortTitle: "Privacy",
    summary: "What information KARTOZA collects, how it is used, and the choices you have.",
    seoTitle: "Privacy Policy | KARTOZA",
    seoDescription:
      "KARTOZA privacy policy: what information we collect when you order or contact us, how we use order details, local storage and your privacy choices.",
    sections: [
      {
        heading: "Overview",
        paragraphs: [
          "KARTOZA respects your privacy. This policy explains what information we collect when you visit this website, place an order, contact us or sign up for our newsletter, and how we use it. We collect as little as we reasonably can.",
          "This website is operated for a U.S. audience. If you are located elsewhere, you are responsible for complying with local laws that apply to you.",
        ],
      },
      {
        heading: "Information you give us",
        bullets: [
          "Orders: your name, email address, optional phone number, shipping address (street, city, state and ZIP code), optional delivery notes and the items you order.",
          "Contact form: your name, email address, the topic you choose, an optional order number and the content of your message.",
          "Newsletter sign-up: your email address.",
          "We do not collect card or bank details online. Payment is collected in cash on delivery.",
        ],
      },
      {
        heading: "How we use order information",
        bullets: [
          "To process, pack and deliver your order and to provide delivery updates.",
          "To let you check your order status on our Track Your Order page when you enter your order number and email address.",
          "To handle returns, refunds, warranty questions and customer support.",
          "To keep records required for accounting, tax and fraud-prevention purposes.",
        ],
      },
      {
        heading: "Information collected automatically",
        paragraphs: [
          "Like most websites, our hosting provider may record standard technical information such as IP address, browser type, device type, referring pages and timestamps in server logs for security and reliability. If we enable privacy-respecting analytics in future, we will update this policy and, where required, request consent.",
        ],
      },
      {
        heading: "Local storage on your device",
        paragraphs: [
          "Your shopping bag, saved pieces (wishlist) and recently viewed products are stored in your browser's local storage so they are still there when you come back. This information stays on your device, is not sent to us, and can be cleared at any time by emptying your bag and wishlist or clearing your browser's site data.",
        ],
      },
      {
        heading: "Sharing",
        paragraphs: [
          "We do not sell your personal information. We share it only with service providers that help us run this store and fulfil orders — such as hosting, database, shipping carriers and email delivery — and only as needed to provide those services. We may also disclose information when required by law or to protect our rights.",
        ],
      },
      {
        heading: "How long we keep information",
        paragraphs: [
          "We keep order records for as long as needed to fulfil the order, handle returns and meet legal and accounting obligations. Contact messages are kept only as long as needed to answer them and handle any follow-up.",
        ],
      },
      {
        heading: "Your choices",
        bullets: [
          "You can unsubscribe from the newsletter using the link in any email.",
          "You can ask us to access, correct or delete the personal information you have provided by contacting us with your order details.",
          "You can browse this site and use the shopping bag without creating an account or providing any personal information until you check out.",
        ],
      },
      {
        heading: "Children",
        paragraphs: [
          "This website is not directed to children under 13, and we do not knowingly collect personal information from them. If you believe a child has provided us with personal information, please contact us so we can delete it.",
        ],
      },
      {
        heading: "Changes to this policy",
        paragraphs: [
          "We may update this policy from time to time. The date shown on this page is the date it was last revised. Material changes will be highlighted on this page.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [contactLine],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms & Conditions",
    shortTitle: "Terms",
    summary: "The terms that apply when you use the KARTOZA website or place an order with us.",
    seoTitle: "Terms & Conditions | KARTOZA",
    seoDescription:
      "KARTOZA terms and conditions of sale and website use: orders, prices, cash-on-delivery payment, shipping, returns and limitation of liability.",
    sections: [
      {
        heading: "About these terms",
        paragraphs: [
          "These Terms & Conditions govern your use of the KARTOZA website and any order you place with us. By using this site or placing an order, you agree to these terms. If you do not agree, please do not use the site.",
          "KARTOZA sells the products listed on this site directly to customers in the United States. We may update these terms from time to time; the version published on this page applies when you use the site.",
        ],
      },
      {
        heading: "Orders and acceptance",
        paragraphs: [
          "When you place an order, you are making an offer to buy the items in your bag at the prices shown at checkout. After you place an order we will show a confirmation page with an order number. This confirms we have received your order; it does not by itself mean the order has been accepted if an item turns out to be unavailable or there has been a pricing error.",
          "We may refuse or cancel an order — including after the confirmation page — if an item is out of stock, if the price or description was clearly wrong, if we cannot deliver to the address given, or if we suspect fraud. If we cancel an order, nothing is due and any amount already paid will be refunded.",
          "You must be at least 18 years old, or have permission from a parent or guardian, to place an order.",
        ],
      },
      {
        heading: "Prices, shipping and payment",
        bullets: [
          "All prices are in U.S. dollars. Prices shown at checkout apply to your order, and we re-check them on our server when the order is placed.",
          `Standard shipping is free on merchandise subtotals of ${freeShipping} or more; otherwise a flat ${flatShipping} applies. See our Shipping & Fulfilment Policy for estimates.`,
          "Cash on delivery is the only payment method currently offered. You pay the full order total in cash to the carrier when your order arrives. No payment is taken online.",
          "If you are not available to pay on delivery, the parcel may be returned to us and we may decline future cash-on-delivery orders.",
        ],
      },
      {
        heading: "Product information and availability",
        paragraphs: [
          "We work to describe and display products accurately, but we do not warrant that descriptions, colors, specifications or availability are error-free or current. Colors can look different from screen to screen. Stock levels are shown in good faith and can change before an order is placed.",
          "Product statements about use, care or suitability are general guidance, not professional advice. You are responsible for checking fit and suitability for your vehicle, pet or intended use before buying.",
        ],
      },
      {
        heading: "Returns and refunds",
        paragraphs: [
          `Unused items in their original packaging can be returned within ${commerce.returnWindowDays} days of delivery. See our Returns & Refunds Policy for how to start a return, what is non-returnable and how refunds are issued.`,
          "Nothing in these terms affects statutory rights you may have under applicable consumer protection laws that cannot be excluded.",
        ],
      },
      {
        heading: "Intellectual property",
        paragraphs: [
          "The KARTOZA name, wordmark, monogram, taglines, product photography, copy and website design are owned by or licensed to KARTOZA and may not be copied, used or redistributed without written permission. Product brand names and marks of third parties belong to their respective owners.",
        ],
      },
      {
        heading: "Acceptable use",
        paragraphs: [
          "You agree not to misuse this website, including attempting to interfere with its operation, placing fraudulent or automated orders, scraping or copying its content at scale, or using it for unlawful purposes.",
        ],
      },
      {
        heading: "Disclaimers and limitation of liability",
        paragraphs: [
          'To the fullest extent permitted by law, this website and its content are provided "as is" without warranties of any kind, express or implied. To the extent permitted by law, KARTOZA is not liable for indirect, incidental or consequential losses arising from your use of the site or from products bought from us, and our total liability for any order is limited to the amount you paid for that order.',
          "Nothing in these terms limits rights you may have under applicable consumer protection laws that cannot be limited by agreement.",
        ],
      },
      {
        heading: "Governing law",
        paragraphs: [
          "These terms are governed by the laws of the United States and the state where the KARTOZA business is registered, without regard to conflict-of-law rules. Before launch, the business's legal entity name, registered address and governing state will be published on this page.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [contactLine],
      },
    ],
  },
];

export const policyMap: Record<PolicySlug, Policy> = Object.fromEntries(
  policies.map((policy) => [policy.slug, policy]),
) as Record<PolicySlug, Policy>;

export function isPolicySlug(value: string): value is PolicySlug {
  return (
    value === "affiliate" ||
    value === "shipping" ||
    value === "returns" ||
    value === "privacy" ||
    value === "terms"
  );
}
