import type { DepartmentId } from "@/types/commerce";

/** Raw payload accepted by the admin product API (create and update). */
export interface ProductInput {
  name: string;
  slug?: string;
  department: DepartmentId;
  category: string;
  price: number;
  retailer: string;
  affiliateUrl: string;
  images: Array<{ src: string; alt?: string }>;
  shortDescription: string;
  description: string;
  features: string[];
  badge: string;
  tags: string[];
  featured: boolean;
  published: boolean;
}

export interface NormalizedProductInput {
  name: string;
  slug: string | null;
  department: DepartmentId;
  category: string;
  price: number;
  retailer: string | null;
  affiliateUrl: string | null;
  images: Array<{ src: string; alt: string }>;
  shortDescription: string;
  description: string;
  features: string[];
  badge: string | null;
  tags: string[];
  featured: boolean;
  published: boolean;
}

export type ProductInputErrors = Record<string, string>;

export type ProductInputResult =
  | { ok: true; value: NormalizedProductInput }
  | { ok: false; errors: ProductInputErrors };

const DEPARTMENTS: DepartmentId[] = ["pet", "auto", "travel"];
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_IMAGES = 8;

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function isAllowedImageSrc(value: string): boolean {
  if (isHttpUrl(value)) return true;
  // Local assets under /public, e.g. /images/products/<slug>/01.jpg
  return value.startsWith("/") && !value.startsWith("//") && !/\s/.test(value);
}

export function slugifyName(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 72)
    .replace(/-$/g, "");
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asBoolean(value: unknown): boolean {
  return value === true;
}

function asNumber(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.trim() !== "") return Number(value);
  return Number.NaN;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean);
}

function asImages(value: unknown): Array<{ src: string; alt: string }> {
  if (!Array.isArray(value)) return [];
  const images: Array<{ src: string; alt: string }> = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as { src?: unknown; alt?: unknown };
    const src = asString(record.src);
    const alt = asString(record.alt);
    if (src) images.push({ src, alt });
  }
  return images;
}

/**
 * Validates and normalises product input on the server. Publishing requires at
 * least one image so cards and pages never render empty. The legacy affiliate
 * fields are still parsed for backwards compatibility but are not collected in
 * the admin form or shown on the storefront.
 */
export function validateProductInput(raw: unknown): ProductInputResult {
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const errors: ProductInputErrors = {};

  const name = asString(input.name);
  if (name.length < 2) errors.name = "Enter a product name (at least 2 characters).";
  else if (name.length > 120) errors.name = "Keep the product name under 120 characters.";

  const departmentRaw = asString(input.department);
  const department = DEPARTMENTS.find((item) => item === departmentRaw);
  if (!department) errors.department = "Choose Pet, Auto or Travel.";

  const category = asString(input.category);
  if (category.length < 2) errors.category = "Enter a category, e.g. Car & Travel.";
  else if (category.length > 60) errors.category = "Keep the category under 60 characters.";

  const price = asNumber(input.price);
  if (!Number.isFinite(price)) errors.price = "Enter a reference price in USD.";
  else if (price < 0) errors.price = "Price cannot be negative.";
  else if (price > 100000) errors.price = "Price looks too high — check the amount.";

  const retailer = asString(input.retailer);
  if (retailer.length > 60) errors.retailer = "Keep the retailer name under 60 characters.";

  const affiliateUrlRaw = asString(input.affiliateUrl);
  let affiliateUrl: string | null = null;
  if (affiliateUrlRaw) {
    if (!isHttpUrl(affiliateUrlRaw)) {
      errors.affiliateUrl = "Enter the full link starting with https:// (or http://).";
    } else if (affiliateUrlRaw.length > 2048) {
      errors.affiliateUrl = "That link is too long. Use the product page link, not a redirect chain.";
    } else {
      affiliateUrl = affiliateUrlRaw;
    }
  }

  const published = asBoolean(input.published);
  const images = asImages(input.images);
  if (images.length > MAX_IMAGES) errors.images = `Add up to ${MAX_IMAGES} images.`;
  for (const image of images) {
    if (!isAllowedImageSrc(image.src)) {
      errors.images = "Image links must start with https:// (or http://).";
      break;
    }
    if (image.src.length > 2048) {
      errors.images = "One of the image links is too long.";
      break;
    }
  }
  if (published && images.length === 0 && !errors.images) {
    errors.images = "Add at least one image before publishing.";
  }

  const shortDescription = asString(input.shortDescription);
  if (shortDescription.length < 10) errors.shortDescription = "Write a short description (at least 10 characters).";
  else if (shortDescription.length > 500) errors.shortDescription = "Keep the short description under 500 characters.";

  const description = asString(input.description);
  if (description.length > 6000) errors.description = "Keep the full description under 6,000 characters.";

  const features = asStringArray(input.features).filter((feature) => feature.length <= 240).slice(0, 12);
  const tags = asStringArray(input.tags)
    .map((tag) => tag.toLowerCase())
    .filter((tag) => tag.length <= 40)
    .slice(0, 24);
  const badge = asString(input.badge);
  if (badge.length > 40) errors.badge = "Keep the badge under 40 characters.";

  let slug: string | null = null;
  const slugRaw = asString(input.slug);
  if (slugRaw) {
    if (!SLUG_PATTERN.test(slugRaw) || slugRaw.length > 80) {
      errors.slug = "Use lowercase letters, numbers and single hyphens only.";
    } else {
      slug = slugRaw;
    }
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      name,
      slug,
      department: department as DepartmentId,
      category,
      price: Math.round(price * 100) / 100,
      retailer: retailer || null,
      affiliateUrl,
      images,
      shortDescription,
      description: description || shortDescription,
      features: asStringArray(input.features).slice(0, 12),
      badge: badge || null,
      tags,
      featured: asBoolean(input.featured),
      published,
    },
  };
}
