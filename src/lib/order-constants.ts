import type { OrderStatus, PaymentStatus } from "@/types/commerce";

export const ORDER_STATUSES: ReadonlyArray<{ value: OrderStatus; label: string; description: string }> = [
  { value: "pending", label: "Pending", description: "Order received and waiting to be processed." },
  { value: "processing", label: "Processing", description: "We are preparing your items for dispatch." },
  { value: "shipped", label: "Shipped", description: "Your parcel has left our warehouse and is on its way." },
  { value: "delivered", label: "Delivered", description: "The order has been delivered." },
  { value: "cancelled", label: "Cancelled", description: "The order was cancelled and will not be shipped." },
];

export const PAYMENT_STATUSES: ReadonlyArray<{ value: PaymentStatus; label: string }> = [
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
];

const statusMap = new Map(ORDER_STATUSES.map((status) => [status.value, status]));
const paymentMap = new Map(PAYMENT_STATUSES.map((status) => [status.value, status]));

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === "string" && statusMap.has(value as OrderStatus);
}

export function isPaymentStatus(value: unknown): value is PaymentStatus {
  return typeof value === "string" && paymentMap.has(value as PaymentStatus);
}

export function orderStatusLabel(status: OrderStatus): string {
  return statusMap.get(status)?.label ?? status;
}

export function paymentStatusLabel(status: PaymentStatus): string {
  return paymentMap.get(status)?.label ?? status;
}

/** Ordered steps used for the customer-facing progress timeline. */
export const ORDER_PROGRESS_STEPS: ReadonlyArray<{ status: OrderStatus; label: string }> = [
  { status: "pending", label: "Order placed" },
  { status: "processing", label: "Processing" },
  { status: "shipped", label: "Shipped" },
  { status: "delivered", label: "Delivered" },
];
