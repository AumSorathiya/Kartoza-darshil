"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type ChangeEvent, type FormEvent } from "react";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { ArrowRightIcon, BagIcon, InfoIcon, LockIcon } from "@/components/ui/Icons";
import { siteConfig } from "@/config/site";
import { usStates } from "@/data/us-states";
import { formatCents } from "@/lib/cart";
import { isRemoteImage } from "@/lib/products";

interface CheckoutFields {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postalCode: string;
  notes: string;
}

const EMPTY_FIELDS: CheckoutFields = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address1: "",
  address2: "",
  city: "",
  state: "",
  postalCode: "",
  notes: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const POSTAL_PATTERN = /^\d{5}(-\d{4})?$/;

const FIELD_ORDER: Array<keyof CheckoutFields> = [
  "email",
  "phone",
  "firstName",
  "lastName",
  "address1",
  "address2",
  "city",
  "state",
  "postalCode",
  "notes",
];

/** Mirrors the server-side checks in src/lib/orders.ts so shoppers get instant feedback. */
function validateFields(fields: CheckoutFields): Record<string, string> {
  const errors: Record<string, string> = {};
  const firstName = fields.firstName.trim();
  const lastName = fields.lastName.trim();
  const email = fields.email.trim();
  const phone = fields.phone.trim();
  const address1 = fields.address1.trim();
  const address2 = fields.address2.trim();
  const city = fields.city.trim();
  const state = fields.state.trim().toUpperCase();
  const postalCode = fields.postalCode.trim();
  const notes = fields.notes.trim();

  if (firstName.length < 1) errors.firstName = "Enter your first name.";
  else if (firstName.length > 60) errors.firstName = "Keep your first name under 60 characters.";

  if (lastName.length < 1) errors.lastName = "Enter your last name.";
  else if (lastName.length > 60) errors.lastName = "Keep your last name under 60 characters.";

  if (!email) errors.email = "Enter your email address.";
  else if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address, e.g. name@example.com.";
  }

  if (phone) {
    const digits = phone.replace(/\D/g, "");
    if (phone.length > 30 || digits.length < 7 || digits.length > 15) {
      errors.phone = "Enter a valid phone number, or leave it blank.";
    }
  }

  if (address1.length < 4) errors.address1 = "Enter your street address.";
  else if (address1.length > 120) errors.address1 = "Keep the street address under 120 characters.";

  if (address2.length > 120) errors.address2 = "Keep the apartment, suite or unit under 120 characters.";

  if (city.length < 2) errors.city = "Enter your city.";
  else if (city.length > 80) errors.city = "Keep the city under 80 characters.";

  if (!state) errors.state = "Choose your state.";
  else if (!usStates.some((item) => item.code === state)) errors.state = "Choose your state.";

  if (!POSTAL_PATTERN.test(postalCode)) errors.postalCode = "Enter a 5-digit ZIP code (ZIP+4 is welcome).";

  if (notes.length > 600) errors.notes = "Keep order notes under 600 characters.";

  return errors;
}

/** Checkout form: contact, U.S. shipping address, delivery and cash-on-delivery payment. */
export function CheckoutForm() {
  const router = useRouter();
  const { hydrated, cartTotals, clearCart } = useCommerce();
  const [fields, setFields] = useState<CheckoutFields>(EMPTY_FIELDS);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<string | null>(null);
  const prefix = useId();

  const idFor = (name: keyof CheckoutFields) => `${prefix}-${name}`;
  const errorIdFor = (name: keyof CheckoutFields) => `${prefix}-${name}-error`;

  function setField(name: keyof CheckoutFields, value: string) {
    setFields((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => {
      if (!(name in previous)) return previous;
      const next = { ...previous };
      delete next[name];
      return next;
    });
    if (serverMessage) setServerMessage(null);
  }

  function fieldProps(name: keyof CheckoutFields) {
    const error = errors[name];
    return {
      id: idFor(name),
      name,
      value: fields[name],
      className: `input ${error ? "is-invalid" : ""}`,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? errorIdFor(name) : undefined,
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setField(name, event.target.value),
    } as const;
  }

  function renderError(name: keyof CheckoutFields) {
    const error = errors[name];
    if (!error) return null;
    return (
      <p id={errorIdFor(name)} className="field__error" role="alert">
        {error}
      </p>
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || placedOrder) return;

    const nextErrors = validateFields(fields);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setServerMessage("Please check the highlighted fields and try again.");
      const first = FIELD_ORDER.find((name) => name in nextErrors);
      if (first) {
        window.requestAnimationFrame(() => {
          document.getElementById(idFor(first))?.focus();
        });
      }
      return;
    }

    const items = cartTotals.lines
      .filter((view) => view.available)
      .map((view) => ({
        productId: view.line.productId,
        options: view.line.options,
        quantity: view.quantity,
      }));
    if (items.length === 0) {
      setServerMessage("Your bag has no available items to order. Please review your bag.");
      return;
    }

    setSubmitting(true);
    setServerMessage(null);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            firstName: fields.firstName,
            lastName: fields.lastName,
            email: fields.email,
            phone: fields.phone,
            address1: fields.address1,
            address2: fields.address2,
            city: fields.city,
            state: fields.state,
            postalCode: fields.postalCode,
            country: "US",
          },
          notes: fields.notes,
          paymentMethod: "cod",
          items,
        }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        errors?: Record<string, string>;
        order?: { orderNumber?: string };
      };

      if (response.ok && result.ok && result.order?.orderNumber) {
        setPlacedOrder(result.order.orderNumber);
        clearCart();
        router.push(`/order/${encodeURIComponent(result.order.orderNumber)}`);
        return;
      }

      if (result.errors && typeof result.errors === "object") {
        const safeErrors: Record<string, string> = {};
        for (const [key, value] of Object.entries(result.errors)) {
          if (typeof value === "string") safeErrors[key] = value;
        }
        setErrors(safeErrors);
        const first = FIELD_ORDER.find((name) => name in safeErrors);
        if (first) {
          window.requestAnimationFrame(() => {
            document.getElementById(idFor(first))?.focus();
          });
        }
      }
      setServerMessage(
        result.message ||
          (response.status === 409
            ? "Something in your bag changed while you were checking out. Please review your bag and try again."
            : "We couldn't place your order just now. Please try again."),
      );
      setSubmitting(false);
    } catch {
      setServerMessage("We couldn't reach the server. Check your connection and try again.");
      setSubmitting(false);
    }
  }

  if (placedOrder) {
    return (
      <div className="container container--narrow">
        <p className="loading-note" role="status">
          Order {placedOrder} placed — taking you to your confirmation…
        </p>
      </div>
    );
  }

  if (!hydrated) {
    return (
      <div className="container container--narrow">
        <p className="loading-note" role="status">
          Loading your bag…
        </p>
      </div>
    );
  }

  const { lines, itemCount, subtotalCents, shippingCents, totalCents, hasUnavailable } = cartTotals;

  if (itemCount === 0) {
    return (
      <div className="container container--narrow">
        <div className="empty-state">
          <span className="empty-state__icon">
            <BagIcon width={30} height={30} />
          </span>
          <h2 className="empty-state__title">
            {hasUnavailable ? "Nothing in your bag is available right now." : "Your bag is empty."}
          </h2>
          <p className="empty-state__copy">
            {hasUnavailable
              ? "The pieces in your bag are sold out or no longer offered. Head back to your bag to clear them, or keep exploring the collection."
              : "Add a piece to your bag before heading to checkout."}
          </p>
          <div className="empty-state__actions">
            <Link href="/cart" className="btn btn--ghost">
              Back to bag
            </Link>
            <Link href="/shop" className="btn btn--primary">
              Explore all pieces
              <ArrowRightIcon width={16} height={16} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const availableLines = lines.filter((view) => view.available && view.product);

  return (
    <div className="container">
      <div className="checkout-layout">
        <form className="checkout-main" onSubmit={onSubmit} noValidate aria-label="Checkout">
          {/* 1 — Contact */}
          <section className="checkout-step" aria-labelledby={`${prefix}-contact-title`}>
            <span className="checkout-step__num" aria-hidden="true">
              1
            </span>
            <div className="checkout-step__body">
              <h2 className="checkout-step__title" id={`${prefix}-contact-title`}>
                Contact
              </h2>
              <p>We use these details only to confirm and deliver your order.</p>
              <div className="form-row checkout-step__row">
                <div className="field">
                  <label htmlFor={idFor("email")} className="field__label">
                    Email <span aria-hidden="true">*</span>
                  </label>
                  <input
                    {...fieldProps("email")}
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    maxLength={254}
                    required
                  />
                  {renderError("email")}
                </div>
                <div className="field">
                  <label htmlFor={idFor("phone")} className="field__label">
                    Phone <span className="field__optional">(optional, for delivery updates)</span>
                  </label>
                  <input {...fieldProps("phone")} type="tel" autoComplete="tel" maxLength={30} />
                  {renderError("phone")}
                </div>
              </div>
            </div>
            <span className="checkout-step__state">Step 1 of 4</span>
          </section>

          {/* 2 — Shipping address */}
          <section className="checkout-step" aria-labelledby={`${prefix}-shipping-title`}>
            <span className="checkout-step__num" aria-hidden="true">
              2
            </span>
            <div className="checkout-step__body">
              <h2 className="checkout-step__title" id={`${prefix}-shipping-title`}>
                Shipping address
              </h2>
              <p>We currently ship within the United States only.</p>
              <div className="checkout-step__fields">
                <div className="form-row">
                  <div className="field">
                    <label htmlFor={idFor("firstName")} className="field__label">
                      First name <span aria-hidden="true">*</span>
                    </label>
                    <input {...fieldProps("firstName")} type="text" autoComplete="given-name" maxLength={60} required />
                    {renderError("firstName")}
                  </div>
                  <div className="field">
                    <label htmlFor={idFor("lastName")} className="field__label">
                      Last name <span aria-hidden="true">*</span>
                    </label>
                    <input {...fieldProps("lastName")} type="text" autoComplete="family-name" maxLength={60} required />
                    {renderError("lastName")}
                  </div>
                </div>

                <div className="field">
                  <label htmlFor={idFor("address1")} className="field__label">
                    Street address <span aria-hidden="true">*</span>
                  </label>
                  <input
                    {...fieldProps("address1")}
                    type="text"
                    autoComplete="address-line1"
                    maxLength={120}
                    placeholder="Street address, P.O. box"
                    required
                  />
                  {renderError("address1")}
                </div>

                <div className="field">
                  <label htmlFor={idFor("address2")} className="field__label">
                    Apartment, suite or unit <span className="field__optional">(optional)</span>
                  </label>
                  <input
                    {...fieldProps("address2")}
                    type="text"
                    autoComplete="address-line2"
                    maxLength={120}
                    placeholder="Apt, suite, unit, building, floor"
                  />
                  {renderError("address2")}
                </div>

                <div className="form-row checkout-step__fields-3">
                  <div className="field">
                    <label htmlFor={idFor("city")} className="field__label">
                      City <span aria-hidden="true">*</span>
                    </label>
                    <input {...fieldProps("city")} type="text" autoComplete="address-level2" maxLength={80} required />
                    {renderError("city")}
                  </div>
                  <div className="field">
                    <label htmlFor={idFor("state")} className="field__label">
                      State <span aria-hidden="true">*</span>
                    </label>
                    <div className="select-wrap">
                      <select {...fieldProps("state")} className={`select ${errors.state ? "is-invalid" : ""}`} autoComplete="address-level1" required>
                        <option value="">Select state</option>
                        {usStates.map((item) => (
                          <option key={item.code} value={item.code}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {renderError("state")}
                  </div>
                  <div className="field">
                    <label htmlFor={idFor("postalCode")} className="field__label">
                      ZIP code <span aria-hidden="true">*</span>
                    </label>
                    <input
                      {...fieldProps("postalCode")}
                      type="text"
                      autoComplete="postal-code"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="12345"
                      required
                    />
                    {renderError("postalCode")}
                  </div>
                </div>

                <div className="field">
                  <label htmlFor={`${prefix}-country`} className="field__label">
                    Country
                  </label>
                  <input
                    id={`${prefix}-country`}
                    type="text"
                    className="input"
                    value="United States"
                    readOnly
                    aria-describedby={`${prefix}-country-hint`}
                  />
                  <p className="field__hint" id={`${prefix}-country-hint`}>
                    We ship to U.S. addresses only. International shipping isn&apos;t available yet.
                  </p>
                </div>
              </div>
            </div>
            <span className="checkout-step__state">Step 2 of 4</span>
          </section>

          {/* 3 — Delivery */}
          <section className="checkout-step" aria-labelledby={`${prefix}-delivery-title`}>
            <span className="checkout-step__num" aria-hidden="true">
              3
            </span>
            <div className="checkout-step__body">
              <h2 className="checkout-step__title" id={`${prefix}-delivery-title`}>
                Delivery
              </h2>
              <p>
                <strong>Standard U.S. shipping</strong> — {shippingCents === 0 ? "Free" : formatCents(shippingCents)}
              </p>
              <p className="checkout-step__meta">
                Orders leave our warehouse in {siteConfig.commerce.dispatchEstimate}. Standard delivery takes about{" "}
                {siteConfig.commerce.deliveryEstimate} after dispatch. Free on merchandise subtotals of{" "}
                {formatCents(Math.round(siteConfig.commerce.freeShippingThreshold * 100))} or more.
              </p>
            </div>
            <span className="checkout-step__state">Standard</span>
          </section>

          {/* 4 — Payment */}
          <section className="checkout-step" aria-labelledby={`${prefix}-payment-title`}>
            <span className="checkout-step__num" aria-hidden="true">
              4
            </span>
            <div className="checkout-step__body">
              <h2 className="checkout-step__title" id={`${prefix}-payment-title`}>
                Payment
              </h2>
              <label className="checkout-payment">
                <input type="radio" name="paymentMethod" value="cod" checked readOnly />
                <span>
                  <strong>Cash on delivery (COD)</strong>
                  <span className="checkout-payment__note">
                    Pay in cash when your order arrives. No card details are collected online.
                  </span>
                </span>
              </label>
              <p className="checkout-step__meta">
                <LockIcon width={14} height={14} aria-hidden="true" style={{ verticalAlign: "-2px", marginRight: 6 }} />
                This is the only payment method available right now. Please have{" "}
                <strong>{formatCents(totalCents)}</strong> ready on delivery.
              </p>
            </div>
            <span className="checkout-step__state">COD</span>
          </section>

          {/* Notes */}
          <section className="checkout-step" aria-labelledby={`${prefix}-notes-title`}>
            <span className="checkout-step__num" aria-hidden="true">
              +
            </span>
            <div className="checkout-step__body">
              <h2 className="checkout-step__title" id={`${prefix}-notes-title`}>
                Order notes
              </h2>
              <div className="field">
                <label htmlFor={idFor("notes")} className="field__label">
                  Delivery notes or special instructions <span className="field__optional">(optional)</span>
                </label>
                <textarea
                  {...fieldProps("notes")}
                  rows={3}
                  maxLength={600}
                  className={`input textarea admin-textarea--short ${errors.notes ? "is-invalid" : ""}`}
                  placeholder="Gate code, safe place to leave the parcel, gift note…"
                />
                {renderError("notes")}
              </div>
            </div>
            <span className="checkout-step__state">Optional</span>
          </section>

          {serverMessage ? (
            <p className="form-msg form-msg--error checkout-server-msg" role="alert">
              {serverMessage}{" "}
              <Link href="/cart" className="text-link">
                Review your bag
              </Link>
            </p>
          ) : null}

          <div className="checkout-submit">
            <button type="submit" className="btn btn--primary btn--lg btn--full" disabled={submitting}>
              <LockIcon width={17} height={17} aria-hidden="true" />
              {submitting ? "Placing your order…" : `Place order · ${formatCents(totalCents)}`}
            </button>
            <p className="summary__fineprint checkout-submit__note">
              By placing your order you agree to our{" "}
              <Link href="/policies/terms" className="text-link">
                Terms &amp; Conditions
              </Link>
              ,{" "}
              <Link href="/policies/returns" className="text-link">
                Returns &amp; Refunds Policy
              </Link>{" "}
              and{" "}
              <Link href="/policies/privacy" className="text-link">
                Privacy Policy
              </Link>
              . Payment is collected in cash on delivery.
            </p>
          </div>
        </form>

        <aside className="summary" aria-labelledby={`${prefix}-summary-title`}>
          <h2 className="summary__title" id={`${prefix}-summary-title`}>
            Order Summary
          </h2>

          {hasUnavailable ? (
            <div className="notice notice--warn" role="note">
              <p>
                Some pieces in your bag are unavailable and won&apos;t be included in this order.{" "}
                <Link href="/cart" className="text-link">
                  Review your bag
                </Link>
                .
              </p>
            </div>
          ) : null}

          <ul className="summary__items" aria-label="Order items">
            {availableLines.map((view) => {
              const product = view.product!;
              const image = product.images[0];
              return (
                <li key={view.key} className="summary-item">
                  <div className="summary-item__media">
                    <Image
                      src={image?.src ?? "/og-image.jpg"}
                      alt=""
                      fill
                      sizes="56px"
                      unoptimized={image ? isRemoteImage(image.src) : false}
                    />
                    <span className="summary-item__qty" aria-label={`Quantity ${view.quantity}`}>
                      {view.quantity}
                    </span>
                  </div>
                  <div className="summary-item__text">
                    <span className="summary-item__name">{product.name}</span>
                    {view.optionsLabel ? <span className="summary-item__meta">{view.optionsLabel}</span> : null}
                  </div>
                  <span className="summary-item__price">{formatCents(view.lineTotalCents)}</span>
                </li>
              );
            })}
          </ul>

          <dl className="summary__rows">
            <div>
              <dt>
                Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
              </dt>
              <dd>{formatCents(subtotalCents)}</dd>
            </div>
            <div>
              <dt>Standard shipping</dt>
              <dd>{shippingCents === 0 ? "Free" : formatCents(shippingCents)}</dd>
            </div>
            <div className="summary__total">
              <dt>Total due on delivery</dt>
              <dd>{formatCents(totalCents)}</dd>
            </div>
          </dl>

          <p className="summary__fineprint">
            Prices in U.S. dollars. This is the full amount you&apos;ll pay in cash when your order arrives — no online
            payment is taken.
          </p>

          <p className="summary__paynote">
            <InfoIcon width={14} height={14} aria-hidden="true" />
            Need to change something?{" "}
            <Link href="/cart" className="text-link">
              Edit your bag
            </Link>{" "}
            before placing the order.
          </p>
        </aside>
      </div>
    </div>
  );
}
