import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ProductTable } from "@/components/admin/ProductTable";
import { ArrowRightIcon, PlusIcon } from "@/components/ui/Icons";
import { requireAdmin } from "@/lib/admin-guard";
import { formatCents } from "@/lib/cart";
import { listOrders } from "@/lib/orders";
import { catalogStats, getAllProductsForAdmin } from "@/lib/product-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catalogue",
};

export default async function AdminDashboardPage() {
  const session = await requireAdmin();
  const [products, orders] = await Promise.all([getAllProductsForAdmin(), listOrders()]);
  const stats = catalogStats(products);
  // Newest additions first so freshly created products are easy to find.
  const newestFirst = [...products].reverse();

  const pendingOrders = orders.filter((order) => order.status === "pending").length;
  const activeOrders = orders.filter((order) => order.status !== "cancelled");
  const revenueCents = activeOrders.reduce((total, order) => total + order.totalCents, 0);
  const latestOrders = orders.slice(0, 5);

  return (
    <>
      <AdminHeader email={session.email} active="products" />

      <main className="admin-main">
        <div className="container">
          <div className="admin-page-head">
            <div>
              <p className="eyebrow">Admin portal</p>
              <h1 className="admin-title">Catalogue</h1>
              <p className="admin-lede">
                Add pieces, keep prices and stock up to date, and publish. Storefront pages read the database on every
                request, so changes go live immediately — no rebuild needed. Incoming orders are under{" "}
                <Link href="/admin/orders" className="text-link">
                  Orders
                </Link>
                .
              </p>
            </div>
            <div className="admin-page-head__actions">
              <Link href="/admin/orders" className="btn btn--ghost btn--lg">
                View orders
                <ArrowRightIcon width={16} height={16} aria-hidden="true" />
              </Link>
              <Link href="/admin/products/new" className="btn btn--primary btn--lg">
                <PlusIcon width={16} height={16} aria-hidden="true" />
                Add product
              </Link>
            </div>
          </div>

          <dl className="admin-stats" aria-label="Store summary">
            <div className="admin-stat">
              <dt className="admin-stat__label">All products</dt>
              <dd className="admin-stat__value">{stats.total}</dd>
              <p className="admin-stat__hint">Saved in the database, including drafts.</p>
            </div>
            <div className="admin-stat">
              <dt className="admin-stat__label">Published</dt>
              <dd className="admin-stat__value">{stats.published}</dd>
              <p className="admin-stat__hint">Visible on the storefront right now.</p>
            </div>
            <div className="admin-stat">
              <dt className="admin-stat__label">Drafts</dt>
              <dd className="admin-stat__value">{stats.drafts}</dd>
              <p className="admin-stat__hint">Only visible here in the admin portal.</p>
            </div>
            <div className={`admin-stat ${pendingOrders > 0 ? "admin-stat--warn" : ""}`}>
              <dt className="admin-stat__label">Orders</dt>
              <dd className="admin-stat__value">
                {orders.length}
                {pendingOrders > 0 ? <span className="admin-stat__of"> · {pendingOrders} pending</span> : null}
              </dd>
              <p className="admin-stat__hint">
                {activeOrders.length > 0
                  ? `${formatCents(revenueCents)} across active orders (cash on delivery).`
                  : "Orders placed through checkout will appear here."}
              </p>
            </div>
          </dl>

          {latestOrders.length > 0 ? (
            <section className="admin-callout" aria-labelledby="admin-latest-orders">
              <div>
                <p className="admin-callout__title" id="admin-latest-orders">
                  Latest orders
                </p>
                <p>
                  {latestOrders
                    .map((order) => `${order.orderNumber} (${order.customer.firstName} ${order.customer.lastName})`)
                    .join(" · ")}
                </p>
                <p>
                  <Link href="/admin/orders" className="text-link">
                    Open the orders queue
                    <ArrowRightIcon width={12} height={12} aria-hidden="true" />
                  </Link>
                </p>
              </div>
            </section>
          ) : null}

          <ProductTable products={newestFirst} />
        </div>
      </main>
    </>
  );
}
