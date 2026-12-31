import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ArrowRightIcon, CheckIcon, InfoIcon } from "@/components/ui/Icons";
import { siteConfig } from "@/config/site";
import { stateName } from "@/data/us-states";
import { formatCents } from "@/lib/cart";
import { ORDER_PROGRESS_STEPS, ORDER_STATUSES, orderStatusLabel } from "@/lib/order-constants";
import { getOrderByNumber } from "@/lib/orders";
import { isRemoteImage } from "@/lib/products";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Order Confirmed | KARTOZA",
  description: "Your KARTOZA order confirmation.",
  path: "/order",
  noIndex: true,
});

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  }).format(date);
}

interface OrderPageProps {
  params: Promise<{ number: string }>;
}

export default async function OrderConfirmationPage({ params }: OrderPageProps) {
  const { number } = await params;
  const order = await getOrderByNumber(decodeURIComponent(number));
  if (!order) notFound();

  const { customer } = order;
  const fullName = `${customer.firstName} ${customer.lastName}`.trim();
  const cancelled = order.status === "cancelled";
  const currentStepIndex = ORDER_PROGRESS_STEPS.findIndex((step) => step.status === order.status);
  const statusDescription = ORDER_STATUSES.find((status) => status.value === order.status)?.description ?? "";
  const paymentIsCod = order.paymentMethod === "cod";
  const amountDue = order.paymentStatus === "paid" ? 0 : order.totalCents;

  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="container">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Order", href: `/order/${order.orderNumber}` },
            ]}
          />
          <p className="eyebrow">Thank you</p>
          <h1 className="page-title">Order confirmed</h1>
          <p className="page-lede">
            We&apos;ve received order <strong>{order.orderNumber}</strong>. A summary is below — keep this page or note
            your order number for tracking.
          </p>
        </div>
      </section>

      <section className="section section--flush-top" aria-label="Order details">
        <div className="container">
          <div className="checkout-layout">
            <div className="checkout-main">
              {cancelled ? (
                <div className="notice notice--warn" role="note">
                  <p>
                    <strong>This order was cancelled.</strong> It will not be shipped and no payment is due. If you have
                    questions, please contact us with your order number.
                  </p>
                </div>
              ) : paymentIsCod && amountDue > 0 ? (
                <div className="notice notice--soft" role="note">
                  <span className="notice__icon" aria-hidden="true">
                    <InfoIcon width={20} height={20} />
                  </span>
                  <div>
                    <p className="notice__title">Cash on delivery</p>
                    <p>
                      Please have <strong>{formatCents(amountDue)}</strong> ready in cash when your order arrives. We
                      don&apos;t collect any payment online for this order.
                    </p>
                  </div>
                </div>
              ) : null}

              <section className="order-card" aria-labelledby="order-status-title">
                <div className="order-card__head">
                  <h2 className="order-card__title" id="order-status-title">
                    Order status
                  </h2>
                  <span className={`order-pill ${cancelled ? "order-pill--cancelled" : "order-pill--active"}`}>
                    {orderStatusLabel(order.status)}
                  </span>
                </div>
                <p className="order-card__copy">{statusDescription}</p>
                {!cancelled ? (
                  <ol className="order-timeline" aria-label="Order progress">
                    {ORDER_PROGRESS_STEPS.map((step, index) => {
                      const complete = currentStepIndex >= index;
                      const current = currentStepIndex === index;
                      const description = ORDER_STATUSES.find((item) => item.value === step.status)?.description;
                      return (
                        <li
                          key={step.status}
                          className={`order-timeline__step ${complete ? "is-complete" : ""} ${current ? "is-current" : ""}`}
                          aria-current={current ? "step" : undefined}
                        >
                          <span className="order-timeline__dot" aria-hidden="true">
                            {complete ? <CheckIcon width={13} height={13} /> : null}
                          </span>
                          <div>
                            <p className="order-timeline__label">{step.label}</p>
                            {description ? <p className="order-timeline__meta">{description}</p> : null}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                ) : null}
                <p className="order-card__meta">
                  Placed {formatDate(order.createdAt)} · Last updated {formatDate(order.updatedAt)}
                </p>
              </section>

              <section className="order-card" aria-labelledby="order-items-title">
                <h2 className="order-card__title" id="order-items-title">
                  Items in this order
                </h2>
                <ul className="order-items">
                  {order.items.map((item, index) => {
                    const optionsLabel = Object.values(item.options).join(" / ");
                    return (
                      <li key={`${item.productId}-${index}`} className="order-item">
                        <div className="order-item__media">
                          <Image
                            src={item.image ?? "/og-image.jpg"}
                            alt=""
                            fill
                            sizes="72px"
                            unoptimized={item.image ? isRemoteImage(item.image) : false}
                          />
                        </div>
                        <div className="order-item__body">
                          <Link href={`/products/${item.slug}`} className="order-item__name">
                            {item.name}
                          </Link>
                          {optionsLabel ? <p className="order-item__meta">{optionsLabel}</p> : null}
                          <p className="order-item__meta">
                            Qty {item.quantity} · {formatCents(item.unitPriceCents)} each
                          </p>
                        </div>
                        <span className="order-item__price">{formatCents(item.lineTotalCents)}</span>
                      </li>
                    );
                  })}
                </ul>
              </section>

              <section className="order-card" aria-labelledby="order-delivery-title">
                <h2 className="order-card__title" id="order-delivery-title">
                  Delivery &amp; payment
                </h2>
                <div className="order-info-grid">
                  <div>
                    <h3 className="order-info__label">Shipping address</h3>
                    <address className="order-info__value">
                      {fullName}
                      <br />
                      {customer.address1}
                      {customer.address2 ? (
                        <>
                          <br />
                          {customer.address2}
                        </>
                      ) : null}
                      <br />
                      {customer.city}, {customer.state} {customer.postalCode}
                      <br />
                      United States
                    </address>
                  </div>
                  <div>
                    <h3 className="order-info__label">Contact</h3>
                    <p className="order-info__value">
                      {customer.email}
                      {customer.phone ? (
                        <>
                          <br />
                          {customer.phone}
                        </>
                      ) : null}
                    </p>
                  </div>
                  <div>
                    <h3 className="order-info__label">Payment method</h3>
                    <p className="order-info__value">
                      Cash on delivery (COD)
                      <br />
                      {order.paymentStatus === "paid"
                        ? "Paid"
                        : cancelled
                          ? "No payment due"
                          : "Payment due on delivery"}
                    </p>
                  </div>
                  <div>
                    <h3 className="order-info__label">Delivery estimate</h3>
                    <p className="order-info__value">
                      Dispatches in {siteConfig.commerce.dispatchEstimate}
                      <br />
                      Delivery in about {siteConfig.commerce.deliveryEstimate} after dispatch
                    </p>
                  </div>
                  {order.notes ? (
                    <div className="order-info__wide">
                      <h3 className="order-info__label">Order notes</h3>
                      <p className="order-info__value">{order.notes}</p>
                    </div>
                  ) : null}
                </div>
              </section>
            </div>

            <aside className="summary" aria-labelledby="order-summary-title">
              <h2 className="summary__title" id="order-summary-title">
                Order summary
              </h2>
              <dl className="summary__rows">
                <div>
                  <dt>
                    Subtotal (
                    {order.items.reduce((total, item) => total + item.quantity, 0)}{" "}
                    {order.items.reduce((total, item) => total + item.quantity, 0) === 1 ? "item" : "items"})
                  </dt>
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
              <p className="summary__fineprint">
                Order {order.orderNumber} · Placed {formatDate(order.createdAt)}. Prices in U.S. dollars.
              </p>

              <Link href="/track" className="btn btn--ghost btn--full">
                Track this order
              </Link>
              <Link href="/shop" className="btn btn--primary btn--full">
                Continue shopping
                <ArrowRightIcon width={16} height={16} aria-hidden="true" />
              </Link>
              <p className="summary__paynote">
                <InfoIcon width={14} height={14} aria-hidden="true" />
                Questions about this order? Reach us through the{" "}
                <Link href="/contact" className="text-link">
                  contact page
                </Link>{" "}
                with your order number. Shipping to {stateName(customer.state)}.
              </p>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
