import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductDetails } from "@/components/product/ProductDetails";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductGrid } from "@/components/product/ProductGrid";
import { PurchasePanel } from "@/components/product/PurchasePanel";
import { RecentlyViewed } from "@/components/product/RecentlyViewed";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { JsonLd } from "@/components/ui/JsonLd";
import { departmentMap } from "@/data/departments";
import { getRelatedProducts } from "@/lib/products";
import { getPublishedProductBySlug, getPublishedProducts } from "@/lib/product-store";
import { breadcrumbJsonLd, buildMetadata, productJsonLd } from "@/lib/seo";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

// Products are managed live in the admin portal: new listings, prices and stock
// changes appear on the next request without rebuilding the site.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  if (!product) return {};
  const image = product.images[0];
  return buildMetadata({
    title: product.seoTitle,
    description: product.seoDescription,
    path: `/products/${product.slug}`,
    ...(image ? { image: { src: image.src, alt: image.alt } } : {}),
    type: "product",
  });
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  if (!product) notFound();

  const catalog = await getPublishedProducts();
  const department = departmentMap[product.department];
  const related = getRelatedProducts(product, catalog, 4).filter((item) => item.id !== product.id);
  const images = product.images.length > 0 ? product.images : [{ src: "/og-image.jpg", alt: product.name }];

  const crumbs = [
    { label: "Home", href: "/" },
    { label: department.name, href: department.href },
    { label: product.name, href: `/products/${product.slug}` },
  ];

  return (
    <>
      <article className="pdp">
        <div className="container">
          <Breadcrumbs items={crumbs.map(({ label, href }) => ({ label, href }))} />

          <div className="pdp__grid">
            <div className="pdp__gallery">
              <ProductGallery images={images} productName={product.name} badge={product.badge} />
            </div>

            <div className="pdp__info">
              <p className="pdp__eyebrow">
                <Link href={department.href}>{department.name}</Link>
                <span aria-hidden="true">·</span>
                <span>{product.category}</span>
              </p>
              <h1 className="pdp__title">{product.name}</h1>
              <PurchasePanel product={product} />
              <ProductDetails product={product} />
            </div>
          </div>
        </div>
      </article>

      {related.length > 0 ? (
        <section className="section section--tint related" aria-labelledby="related-title">
          <div className="container">
            <div className="section-head section-head--row">
              <div>
                <p className="eyebrow">Complete the thought</p>
                <h2 id="related-title" className="section-title section-title--sm">
                  You may also like
                </h2>
              </div>
              <Link href={department.href} className="text-link section-head__link">
                Explore {department.name}
                <ArrowRightIcon width={15} height={15} />
              </Link>
            </div>
            <ProductGrid products={related} eagerCount={0} label="Related products" />
          </div>
        </section>
      ) : null}

      <RecentlyViewed
        currentProductId={product.id}
        excludeIds={[product.id, ...related.map((item) => item.id)]}
        products={catalog}
      />

      <JsonLd
        data={[
          productJsonLd(product),
          breadcrumbJsonLd(crumbs.map((crumb) => ({ name: crumb.label, href: crumb.href }))),
        ]}
      />
    </>
  );
}
