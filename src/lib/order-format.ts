/** Date formatting for order pages and admin tables (UTC for stable SSR output). */
export function formatOrderDate(iso: string, withTime = true): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit", timeZoneName: "short" } : {}),
    timeZone: "UTC",
  }).format(date);
}

/** Status pill modifier used by admin tables and order pages. */
export function orderStatusTone(status: string): "live" | "pending" | "featured" | "draft" {
  switch (status) {
    case "delivered":
      return "live";
    case "pending":
      return "pending";
    case "processing":
    case "shipped":
      return "featured";
    case "cancelled":
    default:
      return "draft";
  }
}
