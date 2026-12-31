import Image from "next/image";
import Link from "next/link";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { ProductGrid } from "@/components/product/ProductGrid";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { Logo, Tagline } from "@/components/ui/Logo";
import { Reveal } from "@/components/ui/Reveal";
import { images } from "@/config/images";
import { siteConfig } from "@/config/site";
import { departments, departmentMap } from "@/data/departments";
import { formatPrice, getProductsByDepartment } from "@/lib/products";
import { getPublishedProducts } from "@/lib/product-store";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: `${siteConfig.name} — ${siteConfig.tagline}`,
  description: siteConfig.description,
  path: "/",
});

export default async function HomePage() {
  const catalog = await getPublishedProducts();
  const featuredFlagged = catalog.filter((product) => product.featured);
  const featured = (featuredFlagged.length > 0 ? featuredFlagged : catalog).slice(0, 4);
  const travelProducts = getProductsByDepartment(catalog, "travel").slice(0, 5);
  const travel = departmentMap.travel;
  const heroProduct = catalog.find((product) => product.slug === "waterproof-dog-car-seat-cover") ?? catalog[0];

  return (
    <>
      {/* ─────────────────────────────── Hero ─────────────────────────────── */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero__grid">
          <div className="hero__copy">
            <p className="eyebrow">PET · AUTO · TRAVEL</p>
            <h1 id="hero-title" className="hero__title">
              Make Room for <em>More.</em>
            </h1>
            <p className="hero__lede">
              Thoughtfully selected essentials for the companions beside you and the journeys ahead.
            </p>
            <div className="hero__actions">
              <Link href="/shop" className="btn btn--primary btn--lg">
                Explore KARTOZA
                <ArrowRightIcon width={17} height={17} />
              </Link>
              <Link href="#collections" className="btn btn--ghost btn--lg">
                Discover Our Collections
              </Link>
            </div>
            <div className="hero__tagline">
              <Tagline width={236} />
            </div>
          </div>

          <div className="hero__media">
            <Image
              src={images.hero.src}
              alt={images.hero.alt}
              fill
              priority
              sizes="(min-width: 980px) 46vw, 100vw"
              className="hero__img"
            />
            <Link href={heroProduct ? `/products/${heroProduct.slug}` : "/shop"} className="hero__caption">
              <span className="hero__caption-eyebrow">{heroProduct?.badge ?? "The KARTOZA Edit"}</span>
              <span className="hero__caption-title">{heroProduct ? heroProduct.name : "Explore the collection"}</span>
              <span className="hero__caption-link">
                {heroProduct ? "Where two departments meet" : "Pieces worth bringing along"}
                <ArrowRightIcon width={14} height={14} />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ──────────────────────── Department showcase ─────────────────────── */}
      <section className="section collections" id="collections" aria-labelledby="collections-title">
        <div className="container">
          <div className="section-head section-head--center">
            <p className="eyebrow">Three departments, one idea</p>
            <h2 id="collections-title" className="section-title">
              A place for everything you bring along.
            </h2>
            <p className="section-lede">
              Essentials for life with pets, time in the car and the open road between them — each chosen to earn its place.
            </p>
          </div>

          <ul className="dept-grid">
            {departments.map((department, index) => (
              <li key={department.id} className="dept-card">
                <Reveal delay={index * 90}>
                  <Link href={department.href} className="dept-card__media" tabIndex={-1} aria-hidden="true">
                    <Image
                      src={department.image.src}
                      alt=""
                      fill
                      sizes="(min-width: 960px) 30vw, (min-width: 640px) 50vw, 100vw"
                      className="dept-card__img"
                    />
                    <span className="dept-card__index">{department.number}</span>
                  </Link>
                  <div className="dept-card__body">
                    <div className="dept-card__lockup">
                      <Logo word={department.word} href={department.href} size={22} />
                    </div>
                    <p className="dept-card__tagline">{department.tagline}</p>
                    <Link href={department.href} className="text-link dept-card__link">
                      Explore {department.name}
                      <ArrowRightIcon width={15} height={15} />
                    </Link>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─────────────────────────── Featured pieces ──────────────────────── */}
      <section className="section section--tint featured" aria-labelledby="featured-title">
        <div className="container">
          <div className="section-head section-head--row">
            <div>
              <p className="eyebrow">The KARTOZA Edit</p>
              <h2 id="featured-title" className="section-title">
                Considered pieces for every day.
              </h2>
            </div>
            <Link href="/shop" className="text-link section-head__link">
              Shop all pieces
              <ArrowRightIcon width={15} height={15} />
            </Link>
          </div>
          {featured.length > 0 ? (
            <ProductGrid products={featured} label="Featured KARTOZA pieces" />
          ) : (
            <div className="empty-state empty-state--inline home-empty">
              <p className="empty-state__title">The first pieces are on their way.</p>
              <p className="muted">
                KARTOZA is a small, curated edit. New pieces will appear here as soon as they are published.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ───────────────────────────── Travel edit ────────────────────────── */}
      <section className="travel-band" aria-labelledby="travel-title">
        <div className="travel-band__grid">
          <div className="travel-band__copy">
            <Reveal>
              <Logo word="TRAVEL" tone="light" size={22} href="/travel" />
              <h2 id="travel-title" className="section-title section-title--light travel-band__title">
                Where Pet and Auto meet.
              </h2>
              <p className="travel-band__lede">{travel.intro}</p>
              <p className="travel-band__lede travel-band__lede--soft">{travel.story}</p>

              {travelProducts.length > 0 ? (
                <ul className="travel-band__list" aria-label="Pieces in the Travel Edit">
                  {travelProducts.map((product) => (
                    <li key={product.id}>
                      <Link href={`/products/${product.slug}`} className="travel-band__item">
                        <span>{product.name}</span>
                        <span className="travel-band__item-price">{formatPrice(product.price)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}

              <Link href="/travel" className="btn btn--light">
                Explore KARTOZA Travel
                <ArrowRightIcon width={16} height={16} />
              </Link>
            </Reveal>
          </div>
          <div className="travel-band__media">
            <Image
              src={images.travel.src}
              alt={images.travel.alt}
              fill
              sizes="(min-width: 980px) 48vw, 100vw"
              className="travel-band__img"
            />
            <p className="travel-band__caption">For the road ahead — packed, organized, ready.</p>
          </div>
        </div>
      </section>

      {/* ───────────────────────────── Brand story ────────────────────────── */}
      <section className="section story" aria-labelledby="story-title">
        <div className="container story__grid">
          <Reveal className="story__media">
            <Image
              src={images.packaging.src}
              alt={images.packaging.alt}
              width={images.packaging.width}
              height={images.packaging.height}
              sizes="(min-width: 980px) 50vw, 100vw"
              className="story__img"
            />
          </Reveal>
          <Reveal className="story__copy" delay={120}>
            <p className="eyebrow">The KARTOZA way</p>
            <h2 id="story-title" className="section-title">
              Everyday Things Deserve a Little More Thought.
            </h2>
            <p className="story__text">
              Most of what we bring along is ordinary: a leash, a water bottle, the space between two car seats. KARTOZA
              exists for the belief that those ordinary things can be a little better made, a little better considered and
              a lot more pleasant to live with.
            </p>
            <p className="story__text">
              We keep our edit small and deliberate, so every piece has a reason to be there. We stand behind what we sell:
              orders are packed and shipped by us from within the United States, and you can pay in cash when your parcel
              arrives.
            </p>
            <div className="story__actions">
              <Link href="/about" className="btn btn--ghost">
                Read our story
                <ArrowRightIcon width={16} height={16} />
              </Link>
              <span className="story__sig">
                <Tagline width={178} />
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────────────────────────── Newsletter ─────────────────────────── */}
      <section className="newsletter-band" aria-labelledby="newsletter-title">
        <div className="container newsletter-band__inner">
          <div className="newsletter-band__copy">
            <p className="eyebrow eyebrow--light">{siteConfig.newsletter.eyebrow}</p>
            <h2 id="newsletter-title" className="section-title section-title--light">
              {siteConfig.newsletter.heading}
            </h2>
            <p className="newsletter-band__lede">{siteConfig.newsletter.copy}</p>
          </div>
          <div className="newsletter-band__form">
            <NewsletterForm tone="dark" />
          </div>
        </div>
      </section>
    </>
  );
}
