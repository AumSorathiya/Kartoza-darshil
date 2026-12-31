"use client";

import Image from "next/image";
import Link from "next/link";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { HeartIcon } from "@/components/ui/Icons";
import { departmentMap } from "@/data/departments";
import { isPurchasable } from "@/lib/cart";
import { formatPrice, hasRealComparePrice, isRemoteImage } from "@/lib/products";
import type { Product } from "@/types/commerce";

interface ProductCardProps {
  product: Product;
  /** Load the primary image eagerly (use for the first row of a grid). */
  priority?: boolean;
  sizes?: string;
}

/**
 * Catalogue card with wishlist toggle and a quick "Add to Bag" action.
 * Quick add uses the first value of each option group; shoppers can pick other
 * variants on the product page.
 */
export function ProductCard({
  product,
  priority = false,
  sizes = "(min-width: 1200px) 25vw, (min-width: 760px) 33vw, 50vw",
}: ProductCardProps) {
  const { hydrated, isWishlisted, toggleWishlist, addToCart } = useCommerce();
  const saved = hydrated && isWishlisted(product.id);
  const primary = product.images[0] ?? {
    src: "/og-image.jpg",
    alt: product.name,
  };
  const secondary = product.images[1];
  const href = `/products/${product.slug}`;
  const onSale = hasRealComparePrice(product);
  const available = isPurchasable(product);

  return (
    <article className={`card ${available ? "" : "card--muted"}`}>
      <div className="card__media">
        <Link href={href} className="card__media-link" tabIndex={-1} aria-hidden="true">
          <Image
            src={primary.src}
            alt=""
            fill
            sizes={sizes}
            priority={priority}
            unoptimized={isRemoteImage(primary.src)}
            className="card__img card__img--primary"
          />
          {secondary ? (
            <Image
              src={secondary.src}
              alt=""
              fill
              sizes={sizes}
              loading="lazy"
              unoptimized={isRemoteImage(secondary.src)}
              className="card__img card__img--secondary"
            />
          ) : null}
        </Link>

        <div className="card__badges">
          {product.badge ? <span className="badge">{product.badge}</span> : null}
          {product.stockStatus === "out_of_stock" ? (
            <span className="badge badge--stock">Sold out</span>
          ) : product.stockStatus === "low_stock" ? (
            <span className="badge badge--stock">Low stock</span>
          ) : null}
        </div>

        <button
          type="button"
          className={`card__wish ${saved ? "is-saved" : ""}`}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          onClick={() => toggleWishlist(product.id)}
        >
          <HeartIcon filled={saved} width={18} height={18} />
        </button>

        {available ? (
          <button
            type="button"
            className="card__quick"
            onClick={() => addToCart(product.id)}
            aria-label={`Add ${product.name} to bag`}
          >
            Add to Bag
          </button>
        ) : (
          <button type="button" className="card__quick" disabled>
            Sold Out
          </button>
        )}
      </div>

      <div className="card__body">
        <p className="card__eyebrow">
          {departmentMap[product.department].name} <span aria-hidden="true">·</span> {product.category}
        </p>
        <h3 className="card__title">
          <Link href={href}>{product.name}</Link>
        </h3>
        <p className="card__price">
          <span className={onSale ? "price price--sale" : "price"}>{formatPrice(product.price)}</span>
          {onSale && product.compareAtPrice ? (
            <>
              <s className="price__compare">{formatPrice(product.compareAtPrice)}</s>
              <span className="sr-only">Original price</span>
            </>
          ) : null}
        </p>
      </div>
    </article>
  );
}
