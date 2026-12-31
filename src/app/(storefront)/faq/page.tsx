import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ChevronDownIcon } from "@/components/ui/Icons";
import { JsonLd } from "@/components/ui/JsonLd";
import { faqCategories, faqs } from "@/data/faqs";
import { breadcrumbJsonLd, buildMetadata, faqJsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Frequently Asked Questions | KARTOZA",
  description:
    "Answers to common questions about ordering from KARTOZA, cash on delivery, shipping, returns, product care and how KARTOZA works.",
  path: "/faq",
});

export default function FaqPage() {
  let first = true;

  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="container">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "FAQ" }]} />
          <p className="eyebrow">Good to know</p>
          <h1 className="page-title">Frequently Asked Questions</h1>
          <p className="page-lede">
            Straight answers about ordering, payment, shipping and returns, plus product care and how KARTOZA works.
            Can&apos;t find what you need?{" "}
            <Link href="/contact" className="text-link">
              Contact us
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="section section--flush-top" aria-label="FAQ">
        <div className="container faq-layout">
          <nav className="faq-nav" aria-label="FAQ categories">
            <p className="eyebrow">Jump to</p>
            <ul>
              {faqCategories.map((category, index) => (
                <li key={category}>
                  <a href={`#faq-${index}`} className="faq-nav__link">
                    {category}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="faq-groups">
            {faqCategories.map((category, categoryIndex) => (
              <section key={category} id={`faq-${categoryIndex}`} className="faq-group" aria-labelledby={`faq-heading-${categoryIndex}`}>
                <h2 id={`faq-heading-${categoryIndex}`} className="faq-group__title">
                  {category}
                </h2>
                <div className="faq-list">
                  {faqs
                    .filter((faq) => faq.category === category)
                    .map((faq) => {
                      const isFirst = first;
                      first = false;
                      return (
                        <details key={faq.question} className="acc faq-item" open={isFirst}>
                          <summary className="acc__summary">
                            <span>{faq.question}</span>
                            <ChevronDownIcon className="acc__chevron" width={18} height={18} />
                          </summary>
                          <div className="acc__body">
                            <p>{faq.answer}</p>
                          </div>
                        </details>
                      );
                    })}
                </div>
              </section>
            ))}

            <div className="faq-help">
              <div>
                <h2 className="faq-help__title">Still have a question?</h2>
                <p className="muted">Send us a note and we&apos;ll aim to reply within two business days.</p>
              </div>
              <Link href="/contact" className="btn btn--primary">
                Contact us
              </Link>
            </div>
          </div>
        </div>
      </section>

      <JsonLd
        data={[
          faqJsonLd(faqs.map((faq) => ({ question: faq.question, answer: faq.answer }))),
          breadcrumbJsonLd([
            { name: "Home", href: "/" },
            { name: "FAQ", href: "/faq" },
          ]),
        ]}
      />
    </>
  );
}
