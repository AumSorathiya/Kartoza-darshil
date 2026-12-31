"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SearchIcon } from "@/components/ui/Icons";
import { ORDER_STATUSES, orderStatusLabel, paymentStatusLabel } from "@/lib/order-constants";
import { formatOrderDate, orderStatusTone } from "@/lib/order-format";
import { formatCents } from "@/lib/cart";
import type { OrderRecord, OrderStatus } from "@/types/commerce";

/** Admin orders table with in-place search and status filter. */
export function OrderTable({ orders }: { orders: OrderRecord[] }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) return false;
      if (!needle) return true;
      const haystack = [
        order.orderNumber,
        order.customer.firstName,
        order.customer.lastName,
        order.customer.email,
        order.customer.city,
        order.customer.state,
        order.customer.postalCode,
        ...order.items.map((item) => item.name),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [orders, query, statusFilter]);

  return (
    <section className="admin-table-section" aria-label="Orders">
      <div className="admin-toolbar">
        <div className="admin-toolbar__search">
          <SearchIcon width={16} height={16} aria-hidden="true" />
          <input
            type="search"
            className="input admin-search"
            placeholder="Search order number, name, email or city"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search orders"
          />
        </div>
        <div className="admin-toolbar__filters">
          <label htmlFor="order-status-filter" className="sr-only">
            Filter by status
          </label>
          <div className="select-wrap">
            <select
              id="order-status-filter"
              className="select"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as "all" | OrderStatus)}
            >
              <option value="all">All statuses</option>
              {ORDER_STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <p className="admin-toolbar__count" role="status" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "order" : "orders"}
        {orders.length !== filtered.length ? ` of ${orders.length}` : ""}
      </p>

      {orders.length === 0 ? (
        <div className="admin-empty">
          <h2 className="admin-empty__title">No orders yet.</h2>
          <p className="muted">
            Orders placed through the storefront checkout will appear here. Share the store link to get started.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="admin-empty">
          <h2 className="admin-empty__title">No orders match.</h2>
          <p className="muted">Try a different search or status filter.</p>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Order</th>
                <th scope="col">Customer</th>
                <th scope="col">Items</th>
                <th scope="col">Total</th>
                <th scope="col">Payment</th>
                <th scope="col">Status</th>
                <th scope="col">View</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => {
                const units = order.items.reduce((total, item) => total + item.quantity, 0);
                const firstItem = order.items[0]?.name ?? "—";
                return (
                  <tr key={order.orderNumber}>
                    <td>
                      <span className="admin-cell-main">{order.orderNumber}</span>
                      <span className="admin-cell-sub">{formatOrderDate(order.createdAt, false)}</span>
                    </td>
                    <td>
                      <span className="admin-cell-main">
                        {order.customer.firstName} {order.customer.lastName}
                      </span>
                      <span className="admin-cell-sub">{order.customer.email}</span>
                    </td>
                    <td>
                      <span className="admin-cell-main">
                        {units} {units === 1 ? "item" : "items"}
                      </span>
                      <span className="admin-cell-sub">
                        {firstItem}
                        {order.items.length > 1 ? ` +${order.items.length - 1} more` : ""}
                      </span>
                    </td>
                    <td>
                      <span className="admin-cell-main">{formatCents(order.totalCents)}</span>
                      <span className="admin-cell-sub">{order.shippingCents === 0 ? "Free shipping" : "Standard shipping"}</span>
                    </td>
                    <td>
                      <span className={`admin-pill admin-pill--${order.paymentStatus === "paid" ? "live" : "pending"}`}>
                        {paymentStatusLabel(order.paymentStatus)} · COD
                      </span>
                    </td>
                    <td>
                      <span className={`admin-pill admin-pill--${orderStatusTone(order.status)}`}>
                        {orderStatusLabel(order.status)}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <Link
                          href={`/admin/orders/${encodeURIComponent(order.orderNumber)}`}
                          className="admin-row-action"
                          aria-label={`View order ${order.orderNumber}`}
                        >
                          View
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
