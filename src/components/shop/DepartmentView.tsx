import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ProductExplorer } from "@/components/shop/ProductExplorer";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { JsonLd } from "@/components/ui/JsonLd";
import { Logo } from "@/components/ui/Logo";
import { departments, type Department } from "@/data/departments";
import { getCategoryOptions, getProductsByDepartment } from "@/lib/products";
import { getPublishedProducts } from "@/lib/product-store";
import { breadcrumbJsonLd } from "@/lib/seo";

/** Shared editorial header + filterable catalogue for /pet, /auto and /travel. */
export async function DepartmentView({ department }: { department: Department }) {
  const catalog = await getPublishedProducts();
  const products = getProductsByDepartment(catalog, department.id);
  const categories = getCategoryOptions(catalog, [department.id]);
  const others = departments.filter((item) => item.id !== department.id);

  const crumbs = [
    { label: "Home", href: "/" },
    { label: department.name },
  ];

  return (
    <>
      <section className="dept-hero">
        <div className="container">
          <Breadcrumbs items={crumbs} />
          <div className="dept-hero__grid">
            <div className="dept-hero__copy">
              <p className="eyebrow">Department {department.number} of 03</p>
              <h1 className="dept-hero__title">
                <Logo word={department.word} size={44} href={null} />
              </h1>
              <p className="dept-hero__tagline">{department.tagline}</p>
              <p className="dept-hero__intro">{department.intro}</p>
              <p className="dept-hero__story">{department.story}</p>
              <p className="dept-hero__meta">
                <span>
                  {products.length} {products.length === 1 ? "piece" : "pieces"}
                </span>
                <span aria-hidden="true">·</span>
                <span>Ships across the United States — cash on delivery available</span>
              </p>
            </div>
            <div className="dept-hero__media">
              <Image
                src={department.image.src}
                alt={department.image.alt}
                fill
                priority
                sizes="(min-width: 980px) 44vw, 100vw"
                className="dept-hero__img"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="catalog" aria-label={`${department.name} products`}>
        <div className="container">
          <Suspense fallback={<p className="loading-note">Loading {department.name}…</p>}>
            <ProductExplorer
              products={products}
              categories={categories}
              basePath={department.href}
              allowDepartmentFilter={false}
            />
          </Suspense>
        </div>
      </section>

      <section className="section section--tint dept-more" aria-labelledby="dept-more-title">
        <div className="container">
          <div className="section-head section-head--row">
            <div>
              <p className="eyebrow">Keep exploring</p>
              <h2 id="dept-more-title" className="section-title section-title--sm">
                More from KARTOZA
              </h2>
            </div>
            <Link href="/shop" className="text-link section-head__link">
              Shop all pieces
              <ArrowRightIcon width={15} height={15} />
            </Link>
          </div>

          <ul className="dept-more__grid">
            {others.map((item) => (
              <li key={item.id}>
                <Link href={item.href} className="dept-more__card">
                  <span className="dept-more__media">
                    <Image src={item.image.src} alt="" fill sizes="(min-width: 760px) 18vw, 40vw" />
                  </span>
                  <span className="dept-more__body">
                    <Logo word={item.word} size={20} href={null} />
                    <span className="dept-more__tagline">{item.tagline}</span>
                    <span className="text-link">
                      Explore {item.name}
                      <ArrowRightIcon width={15} height={15} />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <JsonLd
        data={[
          breadcrumbJsonLd(
            crumbs.map((crumb) => ({ name: crumb.label, href: crumb.href ?? department.href })),
          ),
        ]}
      />
    </>
  );
}
