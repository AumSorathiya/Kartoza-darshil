import { TrackOrderForm } from "@/components/orders/TrackOrderForm";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Track Your Order | KARTOZA",
  description: "Check the status of a KARTOZA order with your order number and checkout email.",
  path: "/track",
  noIndex: true,
});

export default function TrackOrderPage() {
  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="container">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Track Your Order" }]} />
          <p className="eyebrow">Order status</p>
          <h1 className="page-title">Track Your Order</h1>
          <p className="page-lede">
            Enter your order number and the email you used at checkout to see the latest status of your parcel.
          </p>
        </div>
      </section>

      <section className="section section--flush-top" aria-label="Track your order">
        <TrackOrderForm />
      </section>
    </>
  );
}
