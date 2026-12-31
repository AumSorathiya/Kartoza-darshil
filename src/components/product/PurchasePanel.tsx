"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { QuantityStepper } from "@/components/cart/QuantityStepper";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { ArrowRightIcon, HeartIcon, InfoIcon, LockIcon } from "@/components/ui/Icons";
import { siteConfig } from "@/config/site";
import {
  defaultOptions,
  getLineLimit,
  isPurchasable,
  resolveOptions,
  stockStatusLabel,
} from "@/lib/cart";
import { formatPrice, hasRealComparePrice } from "@/lib/products";
import type { Product } from "@/types/commerce";

/**
 * Direct-sale purchase panel: option pickers, quantity, "Add to Bag" and
 * "Buy It Now". Stock status is shown honestly; sold-out pieces cannot be
 * added to the bag. Payment is handled at checkout (cash on delivery only).
 */
export function PurchasePanel({ product }: { product: Product }) {
  const router = useRouter();
  const { hydrated, isWishlisted, toggleWishlist, addToCart } = useCommerce();
  const saved = hydrated && isWishlisted(product.id);
  const onSale = hasRealComparePrice(product);
  const available = isPurchasable(product);
  const maxQuantity = getLineLimit(product);
  const [options, setOptions] = useState<Record<string, string>>(() => defaultOptions(product));
  const [quantity, setQuantity] = useState(1);

  // Guard against catalogue updates changing the available option labels.
  const resolvedOptions = useMemo(() => resolveOptions(product, options) ?? defaultOptions(product), [options, product]);
  const status = product.stockStatus;
  const stockLabel =
    status === "out_of_stock"
      ? "Sold out — check back soon"
      : status === "low_stock"
        ? `Low stock - limit ${maxQuantity} per order`
        : "In stock — ready to ship";

  function chooseOption(groupName: string, label: string) {
    setOptions((previous) => ({ ...previous, [groupName]: label }));
  }

  function handleAddToBag() {
    addToCart(product.id, { options: resolvedOptions, quantity, openDrawer: true });
  }

  function handleBuyNow() {
    const result = addToCart(product.id, { options: resolvedOptions, quantity, openDrawer: false });
    if (result.ok) router.push("/checkout");
  }

  return (
    <div className="purchase">
      <div className="purchase__price">
        <span className={`price price--lg ${onSale ? "price--sale" : ""}`}>{formatPrice(product.price)}</span>
        {onSale && product.compareAtPrice ? (
          <>
            <s className="price__compare">{formatPrice(product.compareAtPrice)}</s>
            <span className="sr-only">Original price</span>
          </>
        ) : null}
      </div>
      <p className="purchase__price-fine">
        Price in U.S. dollars. Standard U.S. shipping is free on orders of {formatPrice(siteConfig.commerce.freeShippingThreshold)}{" "}
        or more, otherwise {formatPrice(siteConfig.commerce.flatShippingRate)}.
      </p>

      <p className="purchase__short">{product.shortDescription}</p>

      <p className="purchase__stock">
        <span
          className={`stock-dot ${status === "in_stock" ? "stock-dot--in" : status === "low_stock" ? "stock-dot--low" : "stock-dot--out"}`}
          aria-hidden="true"
        />
        {stockLabel}
      </p>

      {product.variants.length > 0 ? (
        <div className="purchase__variants">
          {product.variants.map((group) => (
            <fieldset key={group.name} className="variant-group">
              <legend className="variant-group__legend">
                {group.name}
                <span className="variant-group__value">{resolvedOptions[group.name]}</span>
              </legend>
              <div className="variant-group__options">
                {group.values.map((option) => {
                  const selected = resolvedOptions[group.name] === option.label;
                  return (
                    <label key={option.label} className={`variant-chip ${selected ? "is-selected" : ""}`}>
                      <input
                        type="radio"
                        name={`${product.id}-${group.name}`}
                        value={option.label}
                        checked={selected}
                        onChange={() => chooseOption(group.name, option.label)}
                        className="sr-only"
                      />
                      {option.swatch ? (
                        <span
                          className="variant-chip__swatch"
                          style={{ backgroundColor: option.swatch }}
                          aria-hidden="true"
                        />
                      ) : null}
                      {option.label}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>
      ) : null}

      <div className="purchase__actions">
        <div className="purchase__buy">
          <QuantityStepper
            value={quantity}
            max={maxQuantity}
            label={product.name}
            disabled={!available}
            onChange={(next) => setQuantity(Math.min(maxQuantity, Math.max(1, next)))}
          />
          <button
            type="button"
            className="btn btn--primary btn--lg purchase__add"
            onClick={handleAddToBag}
            disabled={!available}
          >
            {available ? "Add to Bag" : "Sold Out"}
          </button>
        </div>

        {available ? (
          <button type="button" className="btn btn--ghost btn--full" onClick={handleBuyNow}>
            Buy It Now
            <ArrowRightIcon width={16} height={16} aria-hidden="true" />
          </button>
        ) : (
          <>
            <p className="purchase__unavailable">
              This piece is currently sold out. Add it to your wishlist and we&apos;ll let you know when it&apos;s back, or
              explore other pieces in the collection.
            </p>
            <Link href="/shop" className="btn btn--ghost btn--full">
              Explore other pieces
            </Link>
          </>
        )}

        <button
          type="button"
          className={`btn btn--ghost btn--full purchase__wish ${saved ? "is-saved" : ""}`}
          aria-pressed={saved}
          onClick={() => toggleWishlist(product.id)}
        >
          <HeartIcon filled={saved} width={18} height={18} />
          {saved ? "Saved to wishlist" : "Save to wishlist"}
        </button>

        <p className="disclosure" role="note">
          <InfoIcon width={16} height={16} aria-hidden="true" />
          <span>
            Checkout is cash on delivery — pay when your order arrives. We never ask for card details online. Standard
            dispatch takes {siteConfig.commerce.dispatchEstimate}, with delivery in about{" "}
            {siteConfig.commerce.deliveryEstimate} after dispatch.
          </span>
        </p>
      </div>

      <dl className="purchase__meta">
        <div>
          <dt>SKU</dt>
          <dd>{product.sku}</dd>
        </div>
        <div>
          <dt>Availability</dt>
          <dd>{stockStatusLabel(product.stockStatus)}</dd>
        </div>
        <div>
          <dt>Shipping</dt>
          <dd>
            Ships within the {siteConfig.commerce.shipsTo}. Free standard shipping on orders of{" "}
            {formatPrice(siteConfig.commerce.freeShippingThreshold)}+; see our{" "}
            <Link href="/policies/shipping" className="text-link">
              Shipping Policy
            </Link>
            .
          </dd>
        </div>
        <div>
          <dt>Returns</dt>
          <dd>
            {siteConfig.commerce.returnWindowDays}-day returns on unused items in original packaging. See our{" "}
            <Link href="/policies/returns" className="text-link">
              Returns Policy
            </Link>
            .
          </dd>
        </div>
      </dl>
    </div>
  );
}
