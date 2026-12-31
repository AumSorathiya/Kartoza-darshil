import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/ui/JsonLd";
import { siteConfig } from "@/config/site";
import { isPolicySlug, policies, policyMap } from "@/data/policies";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";

interface PolicyPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return policies.map((policy) => ({ slug: policy.slug }));
}

export async function generateMetadata({ params }: PolicyPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!isPolicySlug(slug)) return {};
  const policy = policyMap[slug];
  return buildMetadata({
    title: policy.seoTitle,
    description: policy.seoDescription,
    path: `/policies/${policy.slug}`,
  });
}

export default async function PolicyPage({ params }: PolicyPageProps) {
  const { slug } = await params;
  if (!isPolicySlug(slug)) notFound();
  const policy = policyMap[slug];

  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="container">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: policy.title }]} />
          <p className="eyebrow">Policies · Last updated {siteConfig.legal.lastUpdated}</p>
          <h1 className="page-title">{policy.title}</h1>
          <p className="page-lede">{policy.summary}</p>
        </div>
      </section>

      <section className="section section--flush-top" aria-label={policy.title}>
        <div className="container policy-layout">
          <nav className="policy-nav" aria-label="Policies">
            <p className="eyebrow">All policies</p>
            <ul>
              {policies.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/policies/${item.slug}`}
                    className={`policy-nav__link ${item.slug === policy.slug ? "is-active" : ""}`}
                    aria-current={item.slug === policy.slug ? "page" : undefined}
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="policy-nav__help">
              <p className="muted">Questions about this policy?</p>
              <Link href="/contact" className="text-link">
                Contact us
              </Link>
            </div>
          </nav>

          <article className="policy-body">
            {policy.sections.map((section, index) => (
              <section key={section.heading} className="policy-section" aria-labelledby={`policy-section-${index}`}>
                <h2 id={`policy-section-${index}`}>{section.heading}</h2>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph.slice(0, 48)}>{paragraph}</p>
                ))}
                {section.bullets ? (
                  <ul>
                    {section.bullets.map((bullet) => (
                      <li key={bullet.slice(0, 48)}>{bullet}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </article>
        </div>
      </section>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: policy.title, href: `/policies/${policy.slug}` },
        ])}
      />
    </>
  );
}
