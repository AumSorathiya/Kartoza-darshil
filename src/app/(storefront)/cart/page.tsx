import { CartView } from "@/components/cart/CartView";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Your Bag | KARTOZA",
  description: "Review the pieces in your KARTOZA bag before checking out.",
  path: "/cart",
  noIndex: true,
});

export default function CartPage() {
  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="container">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Your Bag" }]} />
          <p className="eyebrow">Your selections</p>
          <h1 className="page-title">Your Bag</h1>
        </div>
      </section>

      <section className="section section--flush-top" aria-label="Shopping bag">
        <CartView />
      </section>
    </>
  );
}
