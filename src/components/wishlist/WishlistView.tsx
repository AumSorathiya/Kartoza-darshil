"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { ProductCard } from "@/components/product/ProductCard";
import { ArrowRightIcon, HeartIcon } from "@/components/ui/Icons";
import type { Product } from "@/types/commerce";

/** Saved pieces, persisted in localStorage by the discovery provider. */
export function WishlistView() {
  const { wishlist, hydrated, removeFromWishlist, products } = useCommerce();
  const [confirmClear, setConfirmClear] = useState(false);
  const items = useMemo<Product[]>(() => {
    const byId = new Map(products.map((product) => [product.id, product]));
    return wishlist.map((id) => byId.get(id)).filter((product): product is Product => Boolean(product));
  }, [wishlist, products]);

  if (!hydrated) {
    return (
      <div className="container container--narrow">
        <p className="loading-note" role="status">
          Loading your wishlist…
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container container--narrow">
        <div className="empty-state">
          <span className="empty-state__icon">
            <HeartIcon width={30} height={30} />
          </span>
          <h2 className="empty-state__title">Your wishlist is empty.</h2>
          <p className="empty-state__copy">
            Tap the heart on any piece you would like to come back to. Your list is saved on this device.
          </p>
          <div className="empty-state__actions">
            <Link href="/shop" className="btn btn--primary">
              Explore all pieces
              <ArrowRightIcon width={16} height={16} />
            </Link>
            <Link href="/pet" className="btn btn--ghost">
              Meet KARTOZA Pet
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="wishlist-bar">
        <p className="eyebrow">
          {items.length} saved {items.length === 1 ? "piece" : "pieces"}
        </p>
        <button
          type="button"
          className="text-btn"
          onClick={() => {
            if (confirmClear) {
              items.forEach((item) => removeFromWishlist(item.id));
              setConfirmClear(false);
            } else {
              setConfirmClear(true);
            }
          }}
          onBlur={() => setConfirmClear(false)}
        >
          {confirmClear ? "Click again to clear your wishlist" : "Clear wishlist"}
        </button>
      </div>

      <ul className="product-grid product-grid--wishlist" aria-label="Saved pieces">
        {items.map((product) => (
          <li key={product.id} className="product-grid__item">
            <ProductCard product={product} sizes="(min-width: 1200px) 25vw, (min-width: 760px) 33vw, 50vw" />
          </li>
        ))}
      </ul>
    </div>
  );
}
