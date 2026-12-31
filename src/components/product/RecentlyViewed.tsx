"use client";

import { useEffect, useMemo } from "react";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { ProductCard } from "@/components/product/ProductCard";
import type { Product } from "@/types/commerce";

/**
 * Records the current product as recently viewed and shows the previously
 * viewed pieces. Reads from the same localStorage-backed discovery state.
 */
export function RecentlyViewed({
  currentProductId,
  excludeIds = [],
  products,
}: {
  currentProductId?: string;
  excludeIds?: string[];
  products: Product[];
}) {
  const { hydrated, recentlyViewed, markViewed } = useCommerce();

  useEffect(() => {
    // Wait for the provider to finish reading localStorage, otherwise the
    // hydration pass overwrites this update with the stored list.
    if (hydrated && currentProductId) markViewed(currentProductId);
  }, [hydrated, currentProductId, markViewed]);

  const items = useMemo<Product[]>(() => {
    if (!hydrated) return [];
    const excluded = new Set(excludeIds);
    const byId = new Map(products.map((product) => [product.id, product]));
    return recentlyViewed
      .filter((id) => id !== currentProductId && !excluded.has(id))
      .map((id) => byId.get(id))
      .filter((product): product is Product => Boolean(product))
      .slice(0, 4);
  }, [hydrated, recentlyViewed, currentProductId, excludeIds, products]);

  if (items.length === 0) return null;

  return (
    <section className="section section--tight recently" aria-labelledby="recently-heading">
      <div className="container">
        <div className="section-head section-head--row">
          <div>
            <p className="eyebrow">Where you left off</p>
            <h2 id="recently-heading" className="section-title section-title--sm">
              Recently explored
            </h2>
          </div>
        </div>
        <ul className="product-grid product-grid--four">
          {items.map((product) => (
            <li key={product.id} className="product-grid__item">
              <ProductCard product={product} sizes="(min-width: 1200px) 25vw, (min-width: 760px) 33vw, 50vw" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
