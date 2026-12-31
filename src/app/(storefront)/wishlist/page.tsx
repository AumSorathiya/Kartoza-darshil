import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { WishlistView } from "@/components/wishlist/WishlistView";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Wishlist | KARTOZA",
  description: "Pieces you've saved from the KARTOZA Pet, Auto and Travel collections.",
  path: "/wishlist",
  noIndex: true,
});

export default function WishlistPage() {
  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="container">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Wishlist" }]} />
          <p className="eyebrow">Saved for later</p>
          <h1 className="page-title">Wishlist</h1>
        </div>
      </section>

      <section className="section section--flush-top" aria-label="Wishlist">
        <WishlistView />
      </section>
    </>
  );
}
