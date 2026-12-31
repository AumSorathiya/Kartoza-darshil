"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/order-constants";
import type { OrderRecord, OrderStatus, PaymentStatus } from "@/types/commerce";

type Message = { tone: "success" | "error"; text: string } | null;

/** Fulfilment + payment status controls for an order. */
export function OrderStatusForm({ order }: { order: OrderRecord }) {
  const router = useRouter();
  const prefix = useId();
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(order.paymentStatus);
  const [saved, setSaved] = useState<{ status: OrderStatus; paymentStatus: PaymentStatus }>({
    status: order.status,
    paymentStatus: order.paymentStatus,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  const dirty = status !== saved.status || paymentStatus !== saved.paymentStatus;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !dirty) return;
    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/orders/${encodeURIComponent(order.orderNumber)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, paymentStatus }),
      });
      const result = (await response.json().catch(() => ({}))) as { ok?: boolean; message?: string };
      if (response.ok && result.ok) {
        setSaved({ status, paymentStatus });
        setMessage({ tone: "success", text: "Order updated." });
        router.refresh();
      } else {
        setMessage({
          tone: "error",
          text: result.message || "We couldn't update this order. Please try again.",
        });
      }
    } catch {
      setMessage({ tone: "error", text: "We couldn't reach the server. Check your connection and try again." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="admin-form" onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor={`${prefix}-status`} className="field__label">
          Fulfilment status
        </label>
        <div className="select-wrap">
          <select
            id={`${prefix}-status`}
            className="select admin-select"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as OrderStatus);
              if (message) setMessage(null);
            }}
          >
            {ORDER_STATUSES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <p className="field__hint">{ORDER_STATUSES.find((item) => item.value === status)?.description}</p>
      </div>

      <div className="field">
        <label htmlFor={`${prefix}-payment`} className="field__label">
          Payment status
        </label>
        <div className="select-wrap">
          <select
            id={`${prefix}-payment`}
            className="select admin-select"
            value={paymentStatus}
            onChange={(event) => {
              setPaymentStatus(event.target.value as PaymentStatus);
              if (message) setMessage(null);
            }}
          >
            {PAYMENT_STATUSES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <p className="field__hint">
          Cash on delivery orders start as unpaid. Mark them paid once the carrier collects payment.
        </p>
      </div>

      {message ? (
        <p
          className={`form-msg ${message.tone === "success" ? "form-msg--success" : "form-msg--error"} admin-form__msg`}
          role={message.tone === "error" ? "alert" : "status"}
        >
          {message.text}
        </p>
      ) : null}

      <div className="admin-form-actions">
        <button type="submit" className="btn btn--primary" disabled={saving || !dirty}>
          {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
        </button>
      </div>
    </form>
  );
}
