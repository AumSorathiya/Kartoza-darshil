import { cache } from "react";
import { STANDARD_SHIPPING_INFO } from "@/data/products";
import {
  dbDeleteProduct,
  dbGetProductById,
  dbGetProductBySlug,
  dbIdsWithPrefix,
  dbInsertProduct,
  dbListProducts,
  dbSlugExists,
  dbUpdateProduct,
} from "@/lib/db";
import { validateProductInput, slugifyName, type NormalizedProductInput } from "@/lib/product-input";
import { isValidAffiliateUrl } from "@/lib/products";
import type { DepartmentId, Product } from "@/types/commerce";

/**
 * Catalogue access for server components and admin API routes.
 * Read helpers are wrapped in React `cache` so a page and its layout share one
 * database round-trip per request.
 */

export const getPublishedProducts = cache(async (): Promise<Product[]> => {
  return dbListProducts({ includeDrafts: false });
});

export const getAllProductsForAdmin = cache(async (): Promise<Product[]> => {
  return dbListProducts({ includeDrafts: true });
});

export const getPublishedProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  const product = await dbGetProductBySlug(slug);
  return product && product.published ? product : null;
});

export const getAdminProductById = cache(async (id: string): Promise<Product | null> => {
  return dbGetProductById(id);
});

const DEPARTMENT_CODE: Record<DepartmentId, string> = {
  pet: "PET",
  auto: "AUTO",
  travel: "TRV",
};

async function nextProductId(department: DepartmentId): Promise<string> {
  const prefix = `KZ-${DEPARTMENT_CODE[department]}-`;
  const ids = await dbIdsWithPrefix(prefix);
  let max = 0;
  for (const id of ids) {
    const suffix = Number(id.slice(prefix.length));
    if (Number.isFinite(suffix) && suffix > max) max = suffix;
  }
  return `${prefix}${String(max + 1).padStart(3, "0")}`;
}

async function uniqueSlug(base: string, exceptId?: string): Promise<string> {
  const root = slugifyName(base) || "product";
  let candidate = root;
  let suffix = 2;
  while (await dbSlugExists(candidate, exceptId)) {
    candidate = `${root}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

function mergeImages(
  existingImages: Product["images"] | undefined,
  incoming: NormalizedProductInput["images"],
  productName: string,
): Product["images"] {
  return incoming.map((image, index) => {
    const existing = existingImages?.find((item) => item.src === image.src);
    const alt = image.alt || existing?.alt || `${productName} — product image ${index + 1}`;
    return { src: image.src, alt };
  });
}

function describe(input: NormalizedProductInput): string {
  const text = input.shortDescription.replace(/\s+/g, " ").trim();
  return text.length > 160 ? `${text.slice(0, 157).trimEnd()}…` : text;
}

export type ProductMutationResult =
  | { ok: true; product: Product }
  | { ok: false; status: number; message: string; errors?: Record<string, string> };

/** Creates a new product listing. The id, SKU and slug are generated server-side. */
export async function createProductFromInput(raw: unknown): Promise<ProductMutationResult> {
  const parsed = validateProductInput(raw);
  if (!parsed.ok) {
    return { ok: false, status: 400, message: "Please fix the highlighted fields.", errors: parsed.errors };
  }
  const input = parsed.value;
  const id = await nextProductId(input.department);
  const slug = await uniqueSlug(input.slug || input.name);
  const now = Date.now();
  const product: Product = {
    id,
    name: input.name,
    slug,
    department: input.department,
    category: input.category,
    price: input.price,
    compareAtPrice: null,
    shortDescription: input.shortDescription,
    description: input.description,
    images: mergeImages(undefined, input.images, input.name),
    variants: [],
    sku: id,
    stockStatus: "in_stock",
    specs: [],
    features: input.features,
    careInstructions: null,
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: [],
    seoTitle: `${input.name} | KARTOZA`,
    seoDescription: describe(input),
    affiliateEnabled: isValidAffiliateUrl(input.affiliateUrl),
    affiliateUrl: input.affiliateUrl,
    published: input.published,
    retailer: input.retailer,
    featured: input.featured,
    tags: input.tags.length > 0 ? input.tags : input.name.toLowerCase().split(/\s+/),
    badge: input.badge,
  };
  try {
    await dbInsertProduct(product);
  } catch (error) {
    void now;
    const message = error instanceof Error ? error.message : "";
    if (/UNIQUE|constraint/i.test(message)) {
      return { ok: false, status: 409, message: "A product with that name or slug already exists. Try a slightly different name." };
    }
    throw error;
  }
  return { ok: true, product };
}

/** Updates editable fields on an existing product, keeping its ID, SKU and slug. */
export async function updateProductFromInput(id: string, raw: unknown): Promise<ProductMutationResult> {
  const existing = await dbGetProductById(id);
  if (!existing) return { ok: false, status: 404, message: "That product no longer exists." };

  const parsed = validateProductInput({ ...(raw as object), slug: undefined });
  if (!parsed.ok) {
    return { ok: false, status: 400, message: "Please fix the highlighted fields.", errors: parsed.errors };
  }
  const input = parsed.value;
  const product: Product = {
    ...existing,
    name: input.name,
    department: input.department,
    category: input.category,
    price: input.price,
    shortDescription: input.shortDescription,
    description: input.description,
    images: mergeImages(existing.images, input.images, input.name),
    features: input.features,
    shippingInfo: STANDARD_SHIPPING_INFO,
    seoTitle: `${input.name} | KARTOZA`,
    seoDescription: describe(input),
    affiliateEnabled: isValidAffiliateUrl(input.affiliateUrl),
    affiliateUrl: input.affiliateUrl,
    published: input.published,
    retailer: input.retailer,
    featured: input.featured,
    tags: input.tags,
    badge: input.badge,
  };
  await dbUpdateProduct(existing.slug, product);
  return { ok: true, product };
}

export async function deleteProductById(id: string): Promise<boolean> {
  return dbDeleteProduct(id);
}

export interface CatalogStats {
  total: number;
  published: number;
  drafts: number;
}

export function catalogStats(products: Product[]): CatalogStats {
  const published = products.filter((product) => product.published).length;
  return {
    total: products.length,
    published,
    drafts: products.length - published,
  };
}


