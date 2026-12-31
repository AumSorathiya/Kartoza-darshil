import { siteConfig } from "@/config/site";
import type { Product } from "@/types/commerce";

/**
 * Pure shopping-bag helpers shared by the client provider, the cart and
 * checkout UI and the server-side order route. Nothing in this file touches
 * the browser or the database, so the same pricing rules apply everywhere.
 */

export const MAX_CART_LINES = 50;

/** Convert a dollar amount to integer cents to avoid floating-point drift. */
export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

export function formatCents(cents: number): string {
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** One saved bag line. `options` maps option group name -> chosen value label. */
export interface CartLine {
  /** Stable identifier derived from the product ID and chosen options. */
  key: string;
  productId: string;
  options: Record<string, string>;
  quantity: number;
}

export interface CartLineView {
  line: CartLine;
  key: string;
  /** The current catalogue product, or null when it has been removed. */
  product: Product | null;
  available: boolean;
  reason: "removed" | "sold_out" | null;
  quantity: number;
  maxQuantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
  optionsLabel: string;
}

export interface CartTotals {
  lines: CartLineView[];
  /** Number of available units in the bag. */
  itemCount: number;
  /** Number of units in the bag including unavailable lines. */
  totalQuantity: number;
  /** Number of distinct lines in the bag. */
  lineCount: number;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  freeShippingRemainingCents: number;
  /** 0..1 progress towards the free-shipping threshold. */
  freeShippingProgress: number;
  hasUnavailable: boolean;
  /** True when the bag has lines but none of them can be purchased. */
  allUnavailable: boolean;
}

/* --------------------------------- Helpers -------------------------------- */

export function isPurchasable(product: Pick<Product, "stockStatus" | "published">): boolean {
  return product.published !== false && product.stockStatus !== "out_of_stock";
}

/** Maximum quantity a shopper may order of one product + option combination. */
export function getLineLimit(product: Pick<Product, "stockStatus">): number {
  if (product.stockStatus === "low_stock") {
    return Math.min(siteConfig.commerce.maxQuantityPerLine, siteConfig.commerce.lowStockMaxQuantity);
  }
  return siteConfig.commerce.maxQuantityPerLine;
}

export function clampQuantity(value: number, max: number = siteConfig.commerce.maxQuantityPerLine): number {
  if (!Number.isFinite(value)) return 1;
  const rounded = Math.trunc(value);
  if (rounded < 1) return 1;
  if (rounded > max) return max;
  return rounded;
}

/** First value of each option group — used for quick-add from product cards. */
export function defaultOptions(product: Pick<Product, "variants">): Record<string, string> {
  const options: Record<string, string> = {};
  for (const group of product.variants) {
    const first = group.values[0];
    if (first) options[group.name] = first.label;
  }
  return options;
}

/**
 * Validates a raw option selection against the product's variant groups.
 * Returns the normalised selection (in variant order) or null when a required
 * value is missing or no longer offered.
 */
export function resolveOptions(
  product: Pick<Product, "variants">,
  raw: unknown,
): Record<string, string> | null {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const resolved: Record<string, string> = {};
  for (const group of product.variants) {
    const value = source[group.name];
    if (typeof value !== "string") return null;
    const match = group.values.find((option) => option.label === value);
    if (!match) return null;
    resolved[group.name] = match.label;
  }
  return resolved;
}

export function buildLineKey(productId: string, options: Record<string, string>): string {
  const entries = Object.entries(options).sort(([a], [b]) => a.localeCompare(b));
  const suffix = entries.map(([name, value]) => `${name}=${value}`).join("|");
  return suffix ? `${productId}::${suffix}` : productId;
}

export function formatOptionsLabel(options: Record<string, string>): string {
  return Object.values(options).join(" / ");
}

export function stockStatusLabel(status: Product["stockStatus"]): string {
  if (status === "out_of_stock") return "Sold out";
  if (status === "low_stock") return "Low stock";
  return "In stock";
}

/* ---------------------------------- Pricing -------------------------------- */

export function shippingCentsFor(subtotalCents: number): number {
  if (subtotalCents <= 0) return 0;
  return subtotalCents >= toCents(siteConfig.commerce.freeShippingThreshold)
    ? 0
    : toCents(siteConfig.commerce.flatShippingRate);
}

/** Prices a bag against the current catalogue. Never trusts saved prices. */
export function priceCart(lines: CartLine[], products: Product[]): CartTotals {
  const byId = new Map(products.map((product) => [product.id, product]));
  const views: CartLineView[] = lines.map((line) => {
    const product = byId.get(line.productId) ?? null;
    if (!product) {
      return {
        line,
        key: line.key,
        product: null,
        available: false,
        reason: "removed",
        quantity: line.quantity,
        maxQuantity: siteConfig.commerce.maxQuantityPerLine,
        unitPriceCents: 0,
        lineTotalCents: 0,
        optionsLabel: formatOptionsLabel(line.options),
      };
    }
    const maxQuantity = getLineLimit(product);
    const quantity = clampQuantity(line.quantity, maxQuantity);
    const available = isPurchasable(product);
    const unitPriceCents = toCents(product.price);
    return {
      line,
      key: line.key,
      product,
      available,
      reason: available ? null : "sold_out",
      quantity,
      maxQuantity,
      unitPriceCents,
      lineTotalCents: available ? unitPriceCents * quantity : 0,
      optionsLabel: formatOptionsLabel(line.options),
    };
  });

  let subtotalCents = 0;
  let itemCount = 0;
  let totalQuantity = 0;
  let availableCount = 0;
  for (const view of views) {
    totalQuantity += view.quantity;
    if (view.available) {
      subtotalCents += view.lineTotalCents;
      itemCount += view.quantity;
      availableCount += 1;
    }
  }

  const thresholdCents = toCents(siteConfig.commerce.freeShippingThreshold);
  const shippingCents = shippingCentsFor(subtotalCents);
  const freeShippingRemainingCents = Math.max(0, thresholdCents - subtotalCents);
  const freeShippingProgress = thresholdCents <= 0 ? 1 : Math.min(1, subtotalCents / thresholdCents);

  return {
    lines: views,
    itemCount,
    totalQuantity,
    lineCount: views.length,
    subtotalCents,
    shippingCents,
    totalCents: subtotalCents + shippingCents,
    freeShippingRemainingCents,
    freeShippingProgress,
    hasUnavailable: views.some((view) => !view.available),
    allUnavailable: views.length > 0 && availableCount === 0,
  };
}

/**
 * Cleans untrusted stored data (localStorage or a request body) into valid bag
 * lines: unknown products are dropped, options are re-validated, quantities are
 * clamped and duplicate lines are merged.
 */
export function sanitizeCart(raw: unknown, products: Product[]): CartLine[] {
  if (!Array.isArray(raw)) return [];
  const byId = new Map(products.map((product) => [product.id, product]));
  const merged = new Map<string, CartLine>();

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const record = item as { productId?: unknown; options?: unknown; quantity?: unknown };
    if (typeof record.productId !== "string") continue;
    const product = byId.get(record.productId);
    if (!product) continue;
    const options = resolveOptions(product, record.options);
    if (!options) continue;
    const rawQuantity = typeof record.quantity === "number" ? record.quantity : Number(record.quantity);
    const quantity = clampQuantity(rawQuantity, getLineLimit(product));
    const key = buildLineKey(product.id, options);
    const existing = merged.get(key);
    if (existing) {
      existing.quantity = clampQuantity(existing.quantity + quantity, getLineLimit(product));
    } else if (merged.size < MAX_CART_LINES) {
      merged.set(key, { key, productId: product.id, options, quantity });
    }
  }

  return [...merged.values()];
}
