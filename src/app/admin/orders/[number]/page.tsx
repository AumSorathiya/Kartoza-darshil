import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { OrderStatusForm } from "@/components/admin/OrderStatusForm";
import { stateName } from "@/data/us-states";
import { requireAdmin } from "@/lib/admin-guard";
import { formatCents } from "@/lib/cart";
import { orderStatusLabel, paymentStatusLabel } from "@/lib/order-constants";
import { formatOrderDate, orderStatusTone } from "@/lib/order-format";
import { getOrderByNumber } from "@/lib/orders";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order details",
};

interface AdminOrderPageProps {
  params: Promise<{ number: string }>;
}

export default async function AdminOrderPage({ params }: AdminOrderPageProps) {
  const session = await requireAdmin();
  const { number } = await params;
  const order = await getOrderByNumber(decodeURIComponent(number));
  if (!order) notFound();

  const { customer } = order;
  const fullName = `${customer.firstName} ${customer.lastName}`.trim();
  const units = order.items.reduce((total, item) => total + item.quantity, 0);

  return (
    <>
      <AdminHeader email={session.email} active="orders" />

      <main className="admin-main">
        <div className="container">
          <p className="admin-back">
            <Link href="/admin/orders" className="text-link">
              ← All orders
            </Link>
          </p>

          <div className="admin-page-head">
            <div>
              <p className="eyebrow">Order</p>
              <h1 className="admin-title">
                {order.orderNumber}
                <span className="admin-head-status">
                  <span className={`admin-pill admin-pill--${orderStatusTone(order.status)}`}>
                    {orderStatusLabel(order.status)}
                  </span>
                  <span className={`admin-pill admin-pill--${order.paymentStatus === "paid" ? "live" : "pending"}`}>
                    {paymentStatusLabel(order.paymentStatus)}
                  </span>
                </span>
              </h1>
              <p className="admin-lede">
                Placed {formatOrderDate(order.createdAt)} · {units} {units === 1 ? "item" : "items"} ·{" "}
                {formatCents(order.totalCents)} total · Cash on delivery
              </p>
            </div>
            <Link href="/admin/orders" className="btn btn--ghost">
              Back to orders
            </Link>
          </div>

          <div className="admin-form-layout">
            <div className="admin-form-main">
              <section className="admin-card" aria-labelledby="admin-order-items">
                <div className="admin-card__head">
                  <h2 className="admin-card__title" id="admin-order-items">
                    Items
                  </h2>
                  <span className="admin-card__meta">
                    {units} {units === 1 ? "unit" : "units"}
                  </span>
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table admin-table--orders">
                    <thead>
                      <tr>
                        <th scope="col">Product</th>
                        <th scope="col">Options</th>
                        <th scope="col">Qty</th>
                        <th scope="col">Unit price</th>
                        <th scope="col">Line total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.map((item, index) => {
                        const optionsLabel = Object.values(item.options).join(" / ");
                        return (
                          <tr key={`${item.productId}-${index}`}>
                            <td>
                              <span className="admin-cell-main">{item.name}</span>
                              <span className="admin-cell-sub">
                                {item.productId} · SKU {item.sku}
                              </span>
                            </td>
                            <td>{optionsLabel || "—"}</td>
                            <td>{item.quantity}</td>
                            <td>{formatCents(item.unitPriceCents)}</td>
                            <td>{formatCents(item.lineTotalCents)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <dl className="summary__rows admin-order-totals">
                  <div>
                    <dt>Subtotal</dt>
                    <dd>{formatCents(order.subtotalCents)}</dd>
                  </div>
                  <div>
                    <dt>Standard shipping</dt>
                    <dd>{order.shippingCents === 0 ? "Free" : formatCents(order.shippingCents)}</dd>
                  </div>
                  <div className="summary__total">
                    <dt>Total to collect</dt>
                    <dd>{formatCents(order.totalCents)}</dd>
                  </div>
                </dl>
              </section>

              <section className="admin-card" aria-labelledby="admin-order-customer">
                <div className="admin-card__head">
                  <h2 className="admin-card__title" id="admin-order-customer">
                    Customer &amp; delivery
                  </h2>
                </div>
                <dl className="admin-meta admin-order-meta">
                  <div>
                    <dt>Name</dt>
                    <dd>{fullName}</dd>
                  </div>
                  <div>
                    <dt>Email</dt>
                    <dd>
                      <a href={`mailto:${customer.email}`} className="text-link">
                        {customer.email}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt>Phone</dt>
                    <dd>{customer.phone || "Not provided"}</dd>
                  </div>
                  <div>
                    <dt>Address</dt>
                    <dd>
                      {customer.address1}
                      {customer.address2 ? `, ${customer.address2}` : ""}
                      <br />
                      {customer.city}, {customer.state} {customer.postalCode}
                      <br />
                      {customer.country === "US" ? "United States" : customer.country}
                    </dd>
                  </div>
                  <div>
                    <dt>State</dt>
                    <dd>{stateName(customer.state)}</dd>
                  </div>
                  <div>
                    <dt>Notes</dt>
                    <dd>{order.notes || "No notes from the customer."}</dd>
                  </div>
                </dl>
              </section>
            </div>

            <aside className="admin-form-side">
              <section className="admin-card" aria-labelledby="admin-order-update">
                <h2 className="admin-card__title" id="admin-order-update">
                  Update order
                </h2>
                <p className="admin-form-side__note">
                  Status changes are saved to the database and shown to the customer on the Track Your Order page.
                </p>
                <OrderStatusForm order={order} />
              </section>

              <section className="admin-card" aria-labelledby="admin-order-payment">
                <h2 className="admin-card__title" id="admin-order-payment">
                  Payment
                </h2>
                <dl className="admin-meta">
                  <div>
                    <dt>Method</dt>
                    <dd>Cash on delivery (COD)</dd>
                  </div>
                  <div>
                    <dt>Status</dt>
                    <dd>{paymentStatusLabel(order.paymentStatus)}</dd>
                  </div>
                  <div>
                    <dt>Collect</dt>
                    <dd>{order.paymentStatus === "paid" ? "Collected" : formatCents(order.totalCents)}</dd>
                  </div>
                  <div>
                    <dt>Placed</dt>
                    <dd>{formatOrderDate(order.createdAt)}</dd>
                  </div>
                  <div>
                    <dt>Updated</dt>
                    <dd>{formatOrderDate(order.updatedAt)}</dd>
                  </div>
                  <div>
                    <dt>Customer view</dt>
                    <dd>
                      <Link href={`/order/${encodeURIComponent(order.orderNumber)}`} className="text-link" target="_blank">
                        Open confirmation page
                      </Link>
                    </dd>
                  </div>
                </dl>
              </section>
            </aside>
          </div>
        </div>
      </main>
    </>
  );
}
