import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { OrderTable } from "@/components/admin/OrderTable";
import { requireAdmin } from "@/lib/admin-guard";
import { listOrders } from "@/lib/orders";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Orders",
};

export default async function AdminOrdersPage() {
  const session = await requireAdmin();
  const orders = await listOrders();

  const pending = orders.filter((order) => order.status === "pending").length;
  const inProgress = orders.filter((order) => order.status === "processing" || order.status === "shipped").length;
  const delivered = orders.filter((order) => order.status === "delivered").length;
  const awaitingPayment = orders
    .filter((order) => order.paymentStatus === "unpaid" && order.status !== "cancelled")
    .reduce((total, order) => total + order.totalCents, 0);

  return (
    <>
      <AdminHeader email={session.email} active="orders" />

      <main className="admin-main">
        <div className="container">
          <p className="admin-back">
            <Link href="/admin" className="text-link">
              ← Back to catalogue
            </Link>
          </p>

          <div className="admin-page-head">
            <div>
              <p className="eyebrow">Admin portal</p>
              <h1 className="admin-title">Orders</h1>
              <p className="admin-lede">
                Every order placed through checkout appears here. Update the fulfilment status as parcels are packed and
                dispatched, and mark cash-on-delivery orders paid once payment is collected.
              </p>
            </div>
          </div>

          <dl className="admin-stats" aria-label="Order summary">
            <div className="admin-stat">
              <dt className="admin-stat__label">All orders</dt>
              <dd className="admin-stat__value">{orders.length}</dd>
              <p className="admin-stat__hint">Placed through the storefront checkout.</p>
            </div>
            <div className={`admin-stat ${pending > 0 ? "admin-stat--warn" : ""}`}>
              <dt className="admin-stat__label">Pending</dt>
              <dd className="admin-stat__value">{pending}</dd>
              <p className="admin-stat__hint">Received and waiting to be processed.</p>
            </div>
            <div className="admin-stat">
              <dt className="admin-stat__label">Processing / shipped</dt>
              <dd className="admin-stat__value">{inProgress}</dd>
              <p className="admin-stat__hint">Being prepared or on the way to the customer.</p>
            </div>
            <div className="admin-stat">
              <dt className="admin-stat__label">Delivered</dt>
              <dd className="admin-stat__value">{delivered}</dd>
              <p className="admin-stat__hint">
                Cash still to collect: ${(awaitingPayment / 100).toFixed(2)} on unpaid, active orders.
              </p>
            </div>
          </dl>

          <OrderTable orders={orders} />
        </div>
      </main>
    </>
  );
}
