/**
 * Core catalogue and order types shared across the storefront and the admin
 * portal.
 *
 * KARTOZA sells directly through its own bag and checkout. Product records live
 * in the database (see `src/lib/db.ts`) and are seeded on first run from
 * `src/data/products.ts`. The legacy affiliate fields on `Product` are kept so
 * older database records still parse, but they are no longer used by the
 * storefront.
 */

export type DepartmentId = "pet" | "auto" | "travel";

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export interface VariantValue {
  /** Value label, kept for catalogue data compatibility. */
  label: string;
  /** Optional swatch color for visual variant pickers (hex). */
  swatch?: string;
}

export interface ProductVariant {
  /** Option group name, e.g. "Color" or "Size". */
  name: string;
  values: VariantValue[];
}

export interface ProductImage {
  /** Path under /public (e.g. "/images/products/<slug>/01.jpg") or an http(s) URL. */
  src: string;
  /** Describe the image for screen readers and search engines. */
  alt: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  /** Unique, stable product ID. Used by wishlist, recently viewed and related products. */
  id: string;
  name: string;
  /** URL segment for /products/<slug>. */
  slug: string;
  department: DepartmentId;
  /** Category label. New labels appear in filters automatically. */
  category: string;
  /** Sale price in USD, charged at checkout. */
  price: number;
  /**
   * Optional original price in USD, shown struck through when it is genuinely
   * higher than `price`. Leave as null unless the comparison is real.
   */
  compareAtPrice: number | null;
  shortDescription: string;
  description: string;
  /** First image is the primary card image; the rest form the gallery. */
  images: ProductImage[];
  /** Option groups (e.g. Color, Size) customers choose before adding to their bag. */
  variants: ProductVariant[];
  sku: string;
  stockStatus: StockStatus;
  specs: ProductSpec[];
  features: string[];
  careInstructions: string | null;
  shippingInfo: string;
  relatedProductIds: string[];
  seoTitle: string;
  seoDescription: string;
  /** Legacy affiliate switch retained for stored-record compatibility; unused. */
  affiliateEnabled: boolean;
  /** Legacy external product URL retained for stored-record compatibility; unused. */
  affiliateUrl: string | null;
  /** Visible on the storefront when true. Drafts exist only in the admin portal. */
  published: boolean;
  /** Legacy retail partner name retained for stored-record compatibility; unused. */
  retailer: string | null;
  /** Featured products appear first in "Featured" sort and on the homepage. */
  featured: boolean;
  /** Extra search keywords (not displayed). */
  tags: string[];
  /** Optional small label on the product card, e.g. "PET × AUTO". */
  badge: string | null;
}

/** Product shape used by the seed catalogue (admin-managed fields added on insert). */
export type SeedProduct = Omit<Product, "published" | "retailer">;

/* ---------------------------------- Orders --------------------------------- */

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";

export type PaymentStatus = "unpaid" | "paid";

/** Payment methods accepted at checkout. Cash on delivery is always available. */
export type PaymentMethod = "cod";

/** Immutable snapshot of a purchased line, stored with the order. */
export interface OrderItem {
  productId: string;
  name: string;
  slug: string;
  sku: string;
  image: string | null;
  options: Record<string, string>;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
}

export interface OrderCustomer {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface OrderRecord {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  customer: OrderCustomer;
  notes: string;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}
