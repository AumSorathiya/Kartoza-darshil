import { siteConfig } from "@/config/site";

const { commerce } = siteConfig;
const freeShipping = `$${commerce.freeShippingThreshold.toFixed(2)}`;
const flatShipping = `$${commerce.flatShippingRate.toFixed(2)}`;

export interface Faq {
  category: "Ordering & Payment" | "Products" | "Shipping & Returns" | "About KARTOZA";
  question: string;
  answer: string;
}

export const faqs: Faq[] = [
  {
    category: "Ordering & Payment",
    question: "Can I buy directly from KARTOZA?",
    answer:
      "Yes. KARTOZA is a direct-sale store. Add the pieces you want to your bag, choose your options and quantity, and check out right here on our site. We do not use affiliate links or send you to another retailer.",
  },
  {
    category: "Ordering & Payment",
    question: "How do I pay for my order?",
    answer:
      "Cash on delivery (COD) is currently the only payment option. Place your order without entering any card details, and pay the full amount in cash to the carrier when your parcel arrives. The checkout page always shows the exact amount due on delivery.",
  },
  {
    category: "Ordering & Payment",
    question: "Will I be charged online?",
    answer:
      "No. We do not collect card or bank details on this site, and no payment is taken when you place your order. Payment is collected in cash on delivery.",
  },
  {
    category: "Ordering & Payment",
    question: "Is the price I see the price I'll pay?",
    answer: `Yes. Prices are shown in U.S. dollars. Standard shipping is free when your merchandise subtotal is ${freeShipping} or more; below that a flat ${flatShipping} shipping charge applies. The checkout summary shows your exact total, which is what you pay on delivery. If something in your bag changes price or becomes unavailable before you order, the checkout will tell you.`,
  },
  {
    category: "Ordering & Payment",
    question: "Can I change or cancel my order after placing it?",
    answer:
      "Contact us as soon as possible with your order number. If your order has not yet been dispatched we will do our best to change or cancel it. Once it has been handed to the carrier, our Returns & Refunds Policy applies.",
  },
  {
    category: "Products",
    question: "Who chooses the KARTOZA products?",
    answer:
      "Every piece is selected by KARTOZA for a clear everyday purpose. We look for thoughtful materials, simple installation or use, easy care and a finish that sits quietly in your home or car. We would rather offer a small, useful edit than a long list of everything.",
  },
  {
    category: "Products",
    question: "How do I know if a car accessory will fit my vehicle?",
    answer:
      "Product pages include the details we have — dimensions, fit notes and specs. Cabin layouts and seat sizes vary, so check the measurements and fit notes carefully before you order, and contact us if you are unsure. If an item does not fit as expected, you can return it unused within our returns window.",
  },
  {
    category: "Products",
    question: "How do I care for these products?",
    answer:
      "Each product page lists any care instructions we have. As a rule: wipe hard goods with a damp cloth and mild soap, machine wash fabric items cold on a gentle cycle only where the product label allows, and air dry everything fully before storing. Always follow the manufacturer's care label.",
  },
  {
    category: "Products",
    question: "Are the product photos exact representations of what I will receive?",
    answer:
      "Our photos and descriptions aim to show each item accurately, but colors can vary between screens and product updates happen. If you receive something that differs from its description, contact us within 7 days and we will make it right.",
  },
  {
    category: "Products",
    question: "What if an item is sold out?",
    answer:
      "Sold-out pieces cannot be added to your bag, and any piece in your bag that sells out before checkout is flagged clearly so you can remove it before ordering. Save sold-out pieces to your wishlist to keep them handy for later.",
  },
  {
    category: "Shipping & Returns",
    question: "Where do you ship, and how long does it take?",
    answer: `We currently ship within the ${commerce.shipsTo} only. Orders are typically dispatched within ${commerce.dispatchEstimate}, and standard delivery takes about ${commerce.deliveryEstimate} after dispatch.`,
  },
  {
    category: "Shipping & Returns",
    question: "How much does shipping cost?",
    answer: `Standard U.S. shipping is free on merchandise subtotals of ${freeShipping} or more. Below ${freeShipping}, a flat rate of ${flatShipping} applies. The exact shipping charge is shown in your bag and at checkout before you place your order.`,
  },
  {
    category: "Shipping & Returns",
    question: "How do I track my order?",
    answer:
      "After placing an order you will see a confirmation page with your order number. Visit the Track Your Order page, enter that order number and the email address you used at checkout, and you can see the latest status and items. You can also keep the order confirmation page.",
  },
  {
    category: "Shipping & Returns",
    question: "What is your returns policy?",
    answer: `Unused items in their original condition and packaging can be returned within ${commerce.returnWindowDays} days of delivery. Contact us with your order number to start a return. If an item arrives damaged, faulty or incorrect, tell us within 7 days and we will arrange a replacement or refund. See our Returns & Refunds Policy for details.`,
  },
  {
    category: "Shipping & Returns",
    question: "How do refunds work for cash-on-delivery orders?",
    answer:
      "Once an approved return has been received and inspected, we will contact you to arrange the refund directly — for example by bank transfer or store credit, as agreed with you. Approved refunds cover the price paid for the returned item, and the original shipping where the whole order is returned or the item was faulty.",
  },
  {
    category: "About KARTOZA",
    question: "What is KARTOZA?",
    answer:
      "KARTOZA is a curated edit of lifestyle essentials built around three connected departments: KARTOZA Pet, KARTOZA Auto and KARTOZA Travel. We bring together thoughtfully selected pieces for the companions beside you and the journeys ahead — More to Explore, More to Adore.",
  },
  {
    category: "About KARTOZA",
    question: "What does the KARTOZA Travel department include?",
    answer:
      "KARTOZA Travel is the shared edit where Pet and Auto meet: ready-made kits for pet travel, portable pet water gear and road trip organizers for a calmer, tidier drive.",
  },
  {
    category: "About KARTOZA",
    question: "How does KARTOZA make money?",
    answer:
      "By selling the products on this site directly to customers. We do not use affiliate links or sponsored placements, so the pieces we offer and how we describe them are answerable only to the people who buy them.",
  },
];

export const faqCategories: Faq["category"][] = [
  "Ordering & Payment",
  "Products",
  "Shipping & Returns",
  "About KARTOZA",
];
