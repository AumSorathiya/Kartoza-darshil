"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { ArrowRightIcon, CheckIcon, SearchIcon } from "@/components/ui/Icons";
import { formatCents } from "@/lib/cart";
import { ORDER_PROGRESS_STEPS, ORDER_STATUSES, orderStatusLabel } from "@/lib/order-constants";
import type { OrderStatus, PaymentMethod, PaymentStatus } from "@/types/commerce";

interface TrackedOrder {
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  items: Array<{
    productId: string;
    name: string;
    slug: string;
    options: Record<string, string>;
    quantity: number;
    lineTotalCents: number;
  }>;
  customer: { firstName: string; city: string; state: string };
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  }).format(date);
}

/** Order lookup by order number and checkout email. */
export function TrackOrderForm() {
  const prefix = useId();
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError(null);
    if (!orderNumber.trim() || !email.trim()) {
      setError("Enter both your order number and the email used at checkout.");
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, email }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        order?: TrackedOrder;
      };
      if (response.ok && result.ok && result.order) {
        setOrder(result.order);
      } else {
        setOrder(null);
        setError(result.message || "We couldn't find that order. Check the details and try again.");
      }
    } catch {
      setOrder(null);
      setError("We couldn't reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const currentStepIndex = order ? ORDER_PROGRESS_STEPS.findIndex((step) => step.status === order.status) : -1;
  const statusDescription = order
    ? ORDER_STATUSES.find((status) => status.value === order.status)?.description ?? ""
    : "";

  return (
    <div className="track-layout">
      <form className="contact-card track-form" onSubmit={onSubmit} noValidate aria-label="Track your order">
        <h2 className="contact-card__title">Find your order</h2>
        <div className="contact-form">
          <div className="field">
            <label htmlFor={`${prefix}-order-number`} className="field__label">
              Order number
            </label>
            <input
              id={`${prefix}-order-number`}
              type="text"
              className="input"
              value={orderNumber}
              onChange={(event) => {
                setOrderNumber(event.target.value);
                if (error) setError(null);
              }}
              placeholder="KZ-261231-ABCDEFGH"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={40}
            />
            <p className="field__hint">You&apos;ll find it on your order confirmation page.</p>
          </div>
          <div className="field">
            <label htmlFor={`${prefix}-email`} className="field__label">
              Email used at checkout
            </label>
            <input
              id={`${prefix}-email`}
              type="email"
              className="input"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) setError(null);
              }}
              autoComplete="email"
              inputMode="email"
              maxLength={254}
            />
          </div>

          {error ? (
            <p className="form-msg form-msg--error" role="alert">
              {error}
            </p>
          ) : null}

          <div className="contact-form__foot">
            <button type="submit" className="btn btn--primary btn--lg" disabled={submitting}>
              <SearchIcon width={16} height={16} aria-hidden="true" />
              {submitting ? "Looking up…" : "Track order"}
            </button>
          </div>
        </div>
      </form>

      {order ? (
        <section className="order-card track-result" aria-live="polite" aria-labelledby="track-result-title">
          <div className="order-card__head">
            <div>
              <p className="eyebrow">Order {order.orderNumber}</p>
              <h2 className="order-card__title" id="track-result-title">
                {orderStatusLabel(order.status)}
              </h2>
            </div>
            <span
              className={`order-pill ${order.status === "cancelled" ? "order-pill--cancelled" : "order-pill--active"}`}
            >
              {order.paymentStatus === "paid" ? "Paid" : "Payment due on delivery"}
            </span>
          </div>
          <p className="order-card__copy">{statusDescription}</p>

          {order.status !== "cancelled" ? (
            <ol className="order-timeline" aria-label="Order progress">
              {ORDER_PROGRESS_STEPS.map((step, index) => {
                const complete = currentStepIndex >= index;
                const current = currentStepIndex === index;
                return (
                  <li
                    key={step.status}
                    className={`order-timeline__step ${complete ? "is-complete" : ""} ${current ? "is-current" : ""}`}
                    aria-current={current ? "step" : undefined}
                  >
                    <span className="order-timeline__dot" aria-hidden="true">
                      {complete ? <CheckIcon width={13} height={13} /> : null}
                    </span>
                    <p className="order-timeline__label">{step.label}</p>
                  </li>
                );
              })}
            </ol>
          ) : null}

          <ul className="order-items">
            {order.items.map((item, index) => {
              const optionsLabel = Object.values(item.options).join(" / ");
              return (
                <li key={`${item.productId}-${index}`} className="order-item order-item--compact">
                  <div className="order-item__body">
                    <Link href={`/products/${item.slug}`} className="order-item__name">
                      {item.name}
                    </Link>
                    <p className="order-item__meta">
                      {optionsLabel ? `${optionsLabel} · ` : ""}Qty {item.quantity}
                    </p>
                  </div>
                  <span className="order-item__price">{formatCents(item.lineTotalCents)}</span>
                </li>
              );
            })}
          </ul>

          <dl className="summary__rows track-result__totals">
            <div>
              <dt>Subtotal</dt>
              <dd>{formatCents(order.subtotalCents)}</dd>
            </div>
            <div>
              <dt>Standard shipping</dt>
              <dd>{order.shippingCents === 0 ? "Free" : formatCents(order.shippingCents)}</dd>
            </div>
            <div className="summary__total">
              <dt>Total</dt>
              <dd>{formatCents(order.totalCents)}</dd>
            </div>
          </dl>

          <p className="order-card__meta">
            Placed {formatDate(order.createdAt)} · Last updated {formatDate(order.updatedAt)}
          </p>
          <Link href="/contact" className="text-link">
            Need help with this order?
            <ArrowRightIcon width={14} height={14} aria-hidden="true" />
          </Link>
        </section>
      ) : (
        <div className="notice notice--soft track-help">
          <span className="notice__icon" aria-hidden="true">
            <SearchIcon width={20} height={20} />
          </span>
          <div>
            <p className="notice__title">Where&apos;s my order?</p>
            <p>
              Enter the order number from your confirmation page and the email address you used at checkout. We&apos;ll
              show the latest status, items and total. Orders placed with cash on delivery show as unpaid until the
              carrier collects payment.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
