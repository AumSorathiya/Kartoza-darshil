"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { QuantityStepper } from "@/components/cart/QuantityStepper";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { ArrowRightIcon, BagIcon, CloseIcon, LockIcon, TrashIcon } from "@/components/ui/Icons";
import { siteConfig } from "@/config/site";
import { formatCents } from "@/lib/cart";
import { useBodyScrollLock, useEscapeKey } from "@/lib/client-hooks";
import { isRemoteImage } from "@/lib/products";

/** Slide-in shopping bag with free-shipping progress and quick quantity edits. */
export function CartDrawer() {
  const {
    cartOpen,
    closeCart,
    hydrated,
    cartTotals,
    updateQuantity,
    removeFromCart,
    products,
  } = useCommerce();
  const closeRef = useRef<HTMLButtonElement>(null);

  useBodyScrollLock(cartOpen);
  useEscapeKey(cartOpen, closeCart);

  useEffect(() => {
    if (!cartOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const frame = requestAnimationFrame(() => closeRef.current?.focus());
    return () => {
      cancelAnimationFrame(frame);
      previouslyFocused?.focus?.();
    };
  }, [cartOpen]);

  if (!cartOpen) return null;

  const { lines, itemCount, subtotalCents, freeShippingRemainingCents, freeShippingProgress } = cartTotals;
  const threshold = siteConfig.commerce.freeShippingThreshold;

  return (
    <div className="drawer-layer">
      <button type="button" className="overlay" onClick={closeCart} aria-label="Close bag" tabIndex={-1} />
      <aside
        className="drawer"
        id="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
      >
        <div className="drawer__head">
          <h2 className="drawer__title" id="cart-drawer-title">
            Your Bag
            {hydrated && itemCount > 0 ? <span className="drawer__count">{itemCount}</span> : null}
          </h2>
          <button ref={closeRef} type="button" className="icon-btn" onClick={closeCart} aria-label="Close bag">
            <CloseIcon />
          </button>
        </div>

        {!hydrated ? (
          <div className="drawer__empty">
            <p className="loading-note" role="status">
              Loading your bag…
            </p>
          </div>
        ) : lines.length === 0 ? (
          <div className="drawer__empty">
            <BagIcon width={34} height={34} />
            <p className="drawer__empty-title">Your bag is empty.</p>
            <p className="muted">Pieces you add will wait for you here.</p>
            <Link href="/shop" className="btn btn--primary" onClick={closeCart}>
              Explore the collection
              <ArrowRightIcon width={16} height={16} />
            </Link>
          </div>
        ) : (
          <>
            {subtotalCents > 0 ? (
              <div className="drawer__ship">
                <p>
                  {freeShippingRemainingCents > 0 ? (
                    <>
                      You&apos;re <strong>{formatCents(freeShippingRemainingCents)}</strong> away from free standard
                      shipping.
                    </>
                  ) : (
                    <>
                      Your bag qualifies for <strong>free standard shipping</strong>.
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

            <ul className="drawer__lines" aria-label="Items in your bag">
              {lines.map((view) => {
                const product = view.product ?? products.find((item) => item.id === view.line.productId) ?? null;
                const name = product?.name ?? "Unavailable piece";
                const image = product?.images[0];
                const href = product ? `/products/${product.slug}` : "/shop";
                return (
                  <li key={view.key} className={`mini-line ${view.available ? "" : "is-unavailable"}`}>
                    <Link href={href} className="mini-line__media" onClick={closeCart} tabIndex={-1} aria-hidden="true">
                      <Image
                        src={image?.src ?? "/og-image.jpg"}
                        alt=""
                        fill
                        sizes="84px"
                        unoptimized={image ? isRemoteImage(image.src) : false}
                      />
                    </Link>
                    <div className="mini-line__body">
                      <div className="mini-line__top">
                        <Link href={href} className="mini-line__name" onClick={closeCart}>
                          {name}
                        </Link>
                        <button
                          type="button"
                          className="icon-btn icon-btn--bare mini-line__remove"
                          onClick={() => removeFromCart(view.key)}
                          aria-label={`Remove ${name} from bag`}
                        >
                          <TrashIcon width={16} height={16} />
                        </button>
                      </div>
                      {view.optionsLabel ? <p className="mini-line__meta">{view.optionsLabel}</p> : null}
                      {!view.available ? (
                        <p className="mini-line__warn">
                          {view.reason === "removed"
                            ? "No longer in our collection — please remove it."
                            : "Sold out — remove it to check out with the rest of your bag."}
                        </p>
                      ) : null}
                      <div className="mini-line__bottom">
                        {view.available ? (
                          <QuantityStepper
                            small
                            value={view.quantity}
                            max={view.maxQuantity}
                            label={name}
                            onChange={(next) => updateQuantity(view.key, next)}
                          />
                        ) : (
                          <span className="mini-line__meta">Unavailable</span>
                        )}
                        <span className="mini-line__price">
                          {view.available ? formatCents(view.lineTotalCents) : "—"}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="drawer__foot">
              <div className="drawer__row">
                <span>Subtotal</span>
                <strong>{formatCents(subtotalCents)}</strong>
              </div>
              <p className="drawer__note">
                Shipping is calculated at checkout.{" "}
                {subtotalCents > 0 && freeShippingRemainingCents > 0
                  ? `Add ${formatCents(freeShippingRemainingCents)} more for free standard shipping.`
                  : "Standard U.S. shipping is free on orders of $50 or more."}
              </p>
              {itemCount > 0 ? (
                <Link href="/checkout" className="btn btn--primary btn--full" onClick={closeCart}>
                  <LockIcon width={16} height={16} aria-hidden="true" />
                  Checkout · {formatCents(subtotalCents)}
                </Link>
              ) : (
                <button type="button" className="btn btn--primary btn--full" disabled>
                  Checkout
                </button>
              )}
              <Link href="/cart" className="btn btn--ghost btn--full" onClick={closeCart}>
                View full bag
              </Link>
              <p className="summary__paynote">
                <LockIcon width={14} height={14} aria-hidden="true" />
                Pay on delivery — cash on delivery is currently the only payment option.
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
