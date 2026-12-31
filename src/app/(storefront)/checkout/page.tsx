import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Checkout | KARTOZA",
  description: "Complete your KARTOZA order. Shipping within the United States; cash on delivery.",
  path: "/checkout",
  noIndex: true,
});

export default function CheckoutPage() {
  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="container">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Your Bag", href: "/cart" },
              { label: "Checkout" },
            ]}
          />
          <p className="eyebrow">Almost there</p>
          <h1 className="page-title">Checkout</h1>
          <p className="page-lede">
            Enter your U.S. shipping details below. Payment is cash on delivery — you&apos;ll pay when your order arrives.
          </p>
        </div>
      </section>

      <section className="section section--flush-top" aria-label="Checkout">
        <CheckoutForm />
      </section>
    </>
  );
}
