import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { images } from "@/config/images";
import type { Product } from "@/types/commerce";

/** Absolute URL for canonicals, Open Graph, sitemap and structured data. */
export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.url}${clean === "/" ? "" : clean}`;
}

interface MetadataInput {
  title: string;
  description: string;
  /** Route path beginning with "/", e.g. "/pet". Used for canonical + og:url. */
  path: string;
  /** Optional social image; defaults to the KARTOZA Open Graph card. */
  image?: { src: string; alt: string };
  type?: "website" | "article" | "product";
  noIndex?: boolean;
}

/** Consistent per-page metadata: title, description, canonical, Open Graph, Twitter. */
export function buildMetadata({
  title,
  description,
  path,
  image,
  type = "website",
  noIndex = false,
}: MetadataInput): Metadata {
  const og = image ?? images.ogImage;
  const canonical = absoluteUrl(path);
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: type === "product" ? "website" : type,
      images: [{ url: absoluteUrl(og.src), width: type === "product" ? 1200 : images.ogImage.width, height: type === "product" ? 1200 : images.ogImage.height, alt: og.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [absoluteUrl(og.src)],
    },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}

/* ------------------------------ Structured data --------------------------- */

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/brand/kartoza-icon.png"),
    slogan: siteConfig.tagline,
    description: siteConfig.description,
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: absoluteUrl("/"),
    description: siteConfig.description,
  };
}

/**
 * Product structured data for the direct-sale storefront.
 *
 * KARTOZA is the seller, so the offer carries the live catalogue price in USD
 * and availability derived from stock status. aggregateRating / review are
 * deliberately omitted — no ratings or reviews are invented.
 */
export function productJsonLd(product: Product) {
  const url = absoluteUrl(`/products/${product.slug}`);
  const availability =
    product.stockStatus === "in_stock"
      ? "https://schema.org/InStock"
      : product.stockStatus === "low_stock"
        ? "https://schema.org/LimitedAvailability"
        : "https://schema.org/OutOfStock";
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    sku: product.sku,
    mpn: product.sku,
    image: product.images.map((image) => absoluteUrl(image.src)),
    url,
    brand: { "@type": "Brand", name: siteConfig.name },
    category: product.category,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: siteConfig.currency,
      price: product.price.toFixed(2),
      availability,
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: siteConfig.name },
    },
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; href: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.href),
    })),
  };
}

export function faqJsonLd(faqs: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}
