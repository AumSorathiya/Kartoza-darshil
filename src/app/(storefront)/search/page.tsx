import { Suspense } from "react";
import { SearchResults } from "@/components/search/SearchResults";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { getPublishedProducts } from "@/lib/product-store";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Search | KARTOZA",
  description: "Search KARTOZA for pet essentials, car accessories and travel kits.",
  path: "/search",
  noIndex: true,
});

export default async function SearchPage() {
  const products = await getPublishedProducts();

  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="container">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Search" }]} />
          <p className="eyebrow">Find your piece</p>
          <h1 className="page-title">Search KARTOZA</h1>
        </div>
      </section>

      <section className="catalog" aria-label="Search">
        <div className="container">
          <Suspense fallback={<p className="loading-note">Loading search…</p>}>
            <SearchResults products={products} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
