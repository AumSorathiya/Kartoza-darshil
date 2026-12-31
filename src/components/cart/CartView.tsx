"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { QuantityStepper } from "@/components/cart/QuantityStepper";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { ArrowRightIcon, BagIcon, LockIcon, TrashIcon } from "@/components/ui/Icons";
import { siteConfig } from "@/config/site";
import { departmentMap } from "@/data/departments";
import { formatCents } from "@/lib/cart";
import { isRemoteImage } from "@/lib/products";

/** Full shopping bag page: line editing, shipping progress and checkout link. */
export function CartView() {
  const { hydrated, cartTotals, updateQuantity, removeFromCart, clearCart } = useCommerce();
  const [confirmClear, setConfirmClear] = useState(false);

  if (!hydrated) {
    return (
      <div className="container container--narrow">
        <p className="loading-note" role="status">
          Loading your bag…
        </p>
      </div>
    );
  }

  const {
    lines,
    itemCount,
    lineCount,
    subtotalCents,
    shippingCents,
    totalCents,
    freeShippingRemainingCents,
    freeShippingProgress,
    hasUnavailable,
  } = cartTotals;
  const threshold = siteConfig.commerce.freeShippingThreshold;

  if (lineCount === 0) {
    return (
      <div className="container container--narrow">
        <div className="empty-state">
          <span className="empty-state__icon">
            <BagIcon width={30} height={30} />
          </span>
          <h2 className="empty-state__title">Your bag is empty.</h2>
          <p className="empty-state__copy">
            Explore the KARTOZA edit and add something you love. Your bag is saved on this device.
          </p>
          <div className="empty-state__actions">
            <Link href="/shop" className="btn btn--primary">
              Explore all pieces
              <ArrowRightIcon width={16} height={16} />
            </Link>
            <Link href="/wishlist" className="btn btn--ghost">
              View saved pieces
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="cart-layout">
        <div className="cart-lines">
          <div className="cart-lines__head">
            <p className="eyebrow">
              {itemCount} {itemCount === 1 ? "item" : "items"} in your bag
            </p>
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                if (confirmClear) {
                  clearCart();
                  setConfirmClear(false);
                } else {
                  setConfirmClear(true);
                }
              }}
              onBlur={() => setConfirmClear(false)}
            >
              {confirmClear ? "Click again to clear your bag" : "Clear bag"}
            </button>
          </div>

          <ul className="cart-line-list" aria-label="Items in your bag">
            {lines.map((view) => {
              const product = view.product;
              const name = product?.name ?? "Unavailable piece";
              const image = product?.images[0];
              const href = product ? `/products/${product.slug}` : "/shop";
              const department = product ? departmentMap[product.department].name : null;
              return (
                <li key={view.key} className={`cart-line ${view.available ? "" : "is-unavailable"}`}>
                  <Link href={href} className="cart-line__media" tabIndex={-1} aria-hidden="true">
                    <Image
                      src={image?.src ?? "/og-image.jpg"}
                      alt=""
                      fill
                      sizes="(min-width: 760px) 150px, 104px"
                      unoptimized={image ? isRemoteImage(image.src) : false}
                    />
                  </Link>

                  <div className="cart-line__info">
                    <div className="cart-line__top">
                      <div>
                        {department && product ? (
                          <p className="cart-line__eyebrow">
                            {department} <span aria-hidden="true">·</span> {product.category}
                          </p>
                        ) : null}
                        <h2 className="cart-line__name">
                          <Link href={href}>{name}</Link>
                        </h2>
                        {view.optionsLabel ? <p className="cart-line__meta">{view.optionsLabel}</p> : null}
                        {view.available ? (
                          <p className="cart-line__unit">
                            {formatCents(view.unitPriceCents)} each
                            {view.product?.compareAtPrice && view.product.compareAtPrice > view.product.price ? (
                              <>
                                {" "}
                                <s className="price__compare">{formatCents(Math.round(view.product.compareAtPrice * 100))}</s>
                              </>
                            ) : null}
                          </p>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        className="icon-btn cart-line__remove"
                        onClick={() => removeFromCart(view.key)}
                        aria-label={`Remove ${name} from bag`}
                      >
                        <TrashIcon width={17} height={17} />
                      </button>
                    </div>

                    {!view.available ? (
                      <p className="cart-line__warn" role="note">
                        {view.reason === "removed"
                          ? "This piece is no longer in our collection. Remove it from your bag to continue."
                          : "This piece is currently sold out and can't be ordered. Remove it from your bag to continue."}
                      </p>
                    ) : null}

                    <div className="cart-line__bottom">
                      {view.available ? (
                        <QuantityStepper
                          value={view.quantity}
                          max={view.maxQuantity}
                          label={name}
                          onChange={(next) => updateQuantity(view.key, next)}
                        />
                      ) : (
                        <span />
                      )}
                      <p className="cart-line__total">
                        {view.available ? formatCents(view.lineTotalCents) : "Unavailable"}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {hasUnavailable ? (
            <div className="notice notice--warn" role="note">
              <p>
                Some pieces in your bag are unavailable and won&apos;t be included in your order. Remove them so your bag
                reflects what you&apos;ll receive.
              </p>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => lines.filter((view) => !view.available).forEach((view) => removeFromCart(view.key))}
              >
                Remove unavailable items
              </button>
            </div>
          ) : null}

          <div className="cart-lines__continue">
            <Link href="/shop" className="text-link">
              ← Continue shopping
            </Link>
          </div>
        </div>

        <aside className="summary" aria-labelledby="cart-summary-title">
          <h2 className="summary__title" id="cart-summary-title">
            Order Summary
          </h2>

          {subtotalCents > 0 ? (
            <div className="summary__ship">
              <p>
                {freeShippingRemainingCents > 0 ? (
                  <>
                    Add <strong>{formatCents(freeShippingRemainingCents)}</strong> more to qualify for{" "}
                    <strong>free standard shipping</strong>.
                  </>
                ) : (
                  <>
                    Your order qualifies for <strong>free standard shipping</strong>.
                  </>
                )}
              </p>
              <div
                className="ship-meter"
                role="progressbar"
                aria-label="Progress towards free shipping"
                aria-valuemin={0}
                aria-valuemax={threshold}
                aria-valuenow={Math.min(threshold, Math.round(subtotalCents / 100))}
              >
                <span style={{ width: `${Math.round(freeShippingProgress * 100)}%` }} />
              </div>
            </div>
          ) : null}

          <dl className="summary__rows">
            <div>
              <dt>
                Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
              </dt>
              <dd>{formatCents(subtotalCents)}</dd>
            </div>
            <div>
              <dt>Standard shipping</dt>
              <dd>{subtotalCents > 0 && shippingCents === 0 ? "Free" : formatCents(shippingCents)}</dd>
            </div>
            <div className="summary__total">
              <dt>Total</dt>
              <dd>{formatCents(totalCents)}</dd>
            </div>
          </dl>

          <p className="summary__fineprint">
            Prices in U.S. dollars. Standard shipping is free on merchandise subtotals of{" "}
            {formatCents(Math.round(threshold * 100))} or more; otherwise a flat{" "}
            {formatCents(Math.round(siteConfig.commerce.flatShippingRate * 100))} applies. Shipping is confirmed again at
            checkout.
          </p>

          {itemCount > 0 ? (
            <Link href="/checkout" className="btn btn--primary btn--lg btn--full">
              <LockIcon width={16} height={16} aria-hidden="true" />
              Proceed to Checkout
            </Link>
          ) : (
            <button type="button" className="btn btn--primary btn--lg btn--full" disabled>
              Proceed to Checkout
            </button>
          )}

          <p className="summary__paynote">
            <LockIcon width={14} height={14} aria-hidden="true" />
            Cash on delivery is the only payment option right now — no card details are collected online.
          </p>
        </aside>
      </div>
    </div>
  );
}
