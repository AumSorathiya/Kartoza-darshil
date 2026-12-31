import { departments } from "@/data/departments";
import type { DepartmentId, Product } from "@/types/commerce";

/**
 * Pure catalogue helpers shared by server components, client components and
 * the admin portal. Nothing here reads the database or static product data —
 * callers pass the current catalogue, which comes from `src/lib/product-store`.
 */

/* ------------------------------- Formatting ------------------------------- */

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** $54.00 — always two decimals, U.S. dollar formatting. */
export function formatPrice(value: number): string {
  return usd.format(value);
}

export function slugifyCategory(label: string): string {
  return label
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Product images may be local files under /public or supplier CDN URLs. */
export function isRemoteImage(src: string): boolean {
  return /^https?:\/\//i.test(src);
}

/** Retail partner name for labels and disclosures, or null when not set. */
export function getRetailerName(product: Pick<Product, "retailer">): string | null {
  const retailer = product.retailer?.trim();
  return retailer ? retailer : null;
}

/* --------------------------------- Sorting -------------------------------- */

export type ProductSort = "featured" | "price-asc" | "price-desc" | "name-asc";

export const SORT_OPTIONS: ReadonlyArray<{ value: ProductSort; label: string }> = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Alphabetical" },
];

export function isProductSort(value: string | null | undefined): value is ProductSort {
  return SORT_OPTIONS.some((option) => option.value === value);
}

export function sortProducts(list: Product[], sort: ProductSort): Product[] {
  const index = new Map(list.map((product, position) => [product.id, position]));
  const next = [...list];
  switch (sort) {
    case "price-asc":
      return next.sort((a, b) => a.price - b.price || index.get(a.id)! - index.get(b.id)!);
    case "price-desc":
      return next.sort((a, b) => b.price - a.price || index.get(a.id)! - index.get(b.id)!);
    case "name-asc":
      return next.sort((a, b) => a.name.localeCompare(b.name, "en-US"));
    case "featured":
    default:
      return next.sort((a, b) => {
        const featuredDelta = Number(b.featured) - Number(a.featured);
        return featuredDelta || index.get(a.id)! - index.get(b.id)!;
      });
  }
}

/* ---------------------------------- Search --------------------------------- */

const departmentNameById = new Map(departments.map((d) => [d.id, `${d.name} ${d.word}`]));

function fold(value: string): string {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
}

/** Score how well a single product matches a free-text query. 0 = no match. */
export function scoreProduct(product: Product, query: string): number {
  const tokens = fold(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return 0;

  const name = fold(product.name);
  const category = fold(product.category);
  const tags = fold(product.tags.join(" "));
  const dept = fold(departmentNameById.get(product.department) ?? product.department);
  const short = fold(product.shortDescription);
  const extra = fold(`${product.id} ${product.sku} ${product.badge ?? ""} ${product.retailer ?? ""}`);

  let score = 0;
  for (const token of tokens) {
    let best = 0;
    if (name.includes(token)) best = Math.max(best, name.startsWith(token) ? 10 : 8);
    if (tags.includes(token)) best = Math.max(best, 5);
    if (category.includes(token)) best = Math.max(best, 4);
    if (dept.includes(token)) best = Math.max(best, 3);
    if (extra.includes(token)) best = Math.max(best, 3);
    if (short.includes(token)) best = Math.max(best, 1);
    if (best === 0) return 0; // every token must match somewhere
    score += best;
  }
  return score;
}

/** Full-catalog search, ranked by relevance then featured status. */
export function searchProducts(query: string, list: Product[]): Product[] {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const index = new Map(list.map((product, position) => [product.id, position]));
  return list
    .map((product) => ({ product, score: scoreProduct(product, trimmed) }))
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        Number(b.product.featured) - Number(a.product.featured) ||
        index.get(a.product.id)! - index.get(b.product.id)!,
    )
    .map((entry) => entry.product);
}

/* -------------------------------- Catalogue ------------------------------- */

export function getProductBySlug(catalog: Product[], slug: string): Product | undefined {
  return catalog.find((product) => product.slug === slug);
}

export function getProductById(catalog: Product[], id: string): Product | undefined {
  return catalog.find((product) => product.id === id);
}

export function getProductsByDepartment(catalog: Product[], department: DepartmentId): Product[] {
  return catalog.filter((product) => product.department === department);
}

export function getFeaturedProducts(catalog: Product[], limit?: number): Product[] {
  const featured = catalog.filter((product) => product.featured);
  return typeof limit === "number" ? featured.slice(0, limit) : featured;
}

/** Related products by explicit ID, topped up with same-department pieces. */
export function getRelatedProducts(product: Product, catalog: Product[], limit = 4): Product[] {
  const byId = new Map(catalog.map((item) => [item.id, item]));
  const seen = new Set<string>([product.id]);
  const result: Product[] = [];
  for (const id of product.relatedProductIds) {
    const candidate = byId.get(id);
    if (candidate && !seen.has(candidate.id)) {
      seen.add(candidate.id);
      result.push(candidate);
    }
    if (result.length >= limit) return result;
  }
  // Top up with same category, then same department, never repeating items.
  const topUp = [
    ...catalog.filter((p) => p.department === product.department && p.category === product.category),
    ...catalog.filter((p) => p.department === product.department),
    ...catalog,
  ];
  for (const candidate of topUp) {
    if (result.length >= limit) break;
    if (seen.has(candidate.id)) continue;
    seen.add(candidate.id);
    result.push(candidate);
  }
  return result;
}

/* ------------------------------- Categories ------------------------------- */

export interface CategoryOption {
  slug: string;
  label: string;
  department: DepartmentId;
  count: number;
}

/** Unique category labels with counts, optionally limited to some departments. */
export function getCategoryOptions(catalog: Product[], deptFilter?: DepartmentId[]): CategoryOption[] {
  const scope =
    deptFilter && deptFilter.length > 0
      ? catalog.filter((product) => deptFilter.includes(product.department))
      : catalog;
  const map = new Map<string, CategoryOption>();
  for (const product of scope) {
    const slug = slugifyCategory(product.category);
    const existing = map.get(slug);
    if (existing) existing.count += 1;
    else
      map.set(slug, {
        slug,
        label: product.category,
        department: product.department,
        count: 1,
      });
  }
  return [...map.values()];
}

export const DEPARTMENT_ORDER: DepartmentId[] = ["pet", "auto", "travel"];

/* ---------------------------- Affiliate helpers --------------------------- */

/** Only http(s) URLs are accepted for affiliate links. */
export function isValidAffiliateUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export type PurchaseMode = "direct" | "affiliate";

/**
 * Decides how a product is bought.
 * KARTOZA is affiliate-only, so a usable purchase link exists only when the
 * affiliate flag is on AND the URL is a valid http(s) address. Anything else is
 * treated as "not yet linked" by the UI, which never renders an empty link.
 */
export function getPurchaseMode(product: Pick<Product, "affiliateEnabled" | "affiliateUrl">): PurchaseMode {
  return product.affiliateEnabled === true && isValidAffiliateUrl(product.affiliateUrl) ? "affiliate" : "direct";
}

export function hasRealComparePrice(product: Pick<Product, "price" | "compareAtPrice">): boolean {
  return typeof product.compareAtPrice === "number" && product.compareAtPrice > product.price;
}
