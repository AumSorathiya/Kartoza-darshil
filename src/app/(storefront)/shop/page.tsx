import { Suspense } from "react";
import { ProductExplorer } from "@/components/shop/ProductExplorer";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/ui/JsonLd";
import { getCategoryOptions } from "@/lib/products";
import { getPublishedProducts } from "@/lib/product-store";
import { absoluteUrl, breadcrumbJsonLd, buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Shop All — Pet, Auto & Travel Essentials | KARTOZA",
  description:
    "Shop every piece in the KARTOZA edit: dog car seat covers, pet grooming tools, car organizers, cleaning kits and travel essentials, shipped across the United States.",
  path: "/shop",
});

const crumbs = [
  { name: "Home", href: "/" },
  { name: "Shop All", href: "/shop" },
];

export default async function ShopPage() {
  const products = await getPublishedProducts();
  const categories = getCategoryOptions(products);

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "KARTOZA — Shop All",
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: product.name,
      url: absoluteUrl(`/products/${product.slug}`),
    })),
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Shop All" }]} />
          <div className="page-hero__grid">
            <div>
              <p className="eyebrow">The Collection</p>
              <h1 className="page-title">Shop All</h1>
            </div>
            <p className="page-lede">
              Every piece in the KARTOZA edit, across Pet, Auto and Travel. Add your favourites to your bag and check out
              right here — we ship across the United States. Filter by department, category or price to find what fits
              your day.
            </p>
          </div>
        </div>
      </section>

      <section className="catalog" aria-label="Product catalogue">
        <div className="container">
          <Suspense fallback={<p className="loading-note">Loading the collection…</p>}>
            <ProductExplorer products={products} categories={categories} basePath="/shop" allowDepartmentFilter />
          </Suspense>
        </div>
      </section>

      <JsonLd data={[breadcrumbJsonLd(crumbs), itemList]} />
    </>
  );
}
