import Link from "next/link";
import { ContactForm } from "@/components/forms/ContactForm";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/ui/JsonLd";
import { policyLinks, siteConfig } from "@/config/site";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Contact Us | KARTOZA",
  description:
    "Questions about a piece in the KARTOZA edit, your order or a return? Send us a message and we'll aim to reply within two business days.",
  path: "/contact",
});

export default function ContactPage() {
  const { contact } = siteConfig;

  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="container">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
          <p className="eyebrow">We&apos;re listening</p>
          <h1 className="page-title">Contact Us</h1>
          <p className="page-lede">
            A question about a piece, a fit, an order or a return? Tell us what you need and we&apos;ll do our best to
            help. Have your order number handy if your question is about an order you&apos;ve already placed.
          </p>
        </div>
      </section>

      <section className="section section--flush-top" aria-label="Contact options">
        <div className="container contact-grid">
          <div className="contact-info">
            <h2 className="contact-info__title">A real reply, from a real person.</h2>
            <p className="contact-info__text">
              Every message is read by our small team. To help us answer quickly, include the product name and any detail
              that might matter — for example your vehicle&apos;s make, model and year for fit questions, or your order
              number for delivery and return questions. You can also check the latest status of an order yourself on our{" "}
              <Link href="/track" className="text-link">
                Track Your Order
              </Link>{" "}
              page.
            </p>

            <dl className="contact-facts">
              <div>
                <dt>Support hours</dt>
                <dd>{contact.hours}</dd>
              </div>
              <div>
                <dt>Response time</dt>
                <dd>{contact.responseNote}</dd>
              </div>
              {contact.supportEmail ? (
                <div>
                  <dt>Email</dt>
                  <dd>
                    <a className="text-link" href={`mailto:${contact.supportEmail}`}>
                      {contact.supportEmail}
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>

            <div className="notice notice--soft">
              <p>
                <strong>Looking for a quick answer?</strong> Many questions about payment, shipping, returns, product
                care and sizing are already covered in our{" "}
                <Link href="/faq" className="text-link">
                  FAQ
                </Link>
                .
              </p>
            </div>

            <ul className="contact-links" aria-label="Helpful policies">
              {policyLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="contact-card">
            <h2 className="contact-card__title">Send a message</h2>
            <ContactForm />
          </div>
        </div>
      </section>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Contact", href: "/contact" },
        ])}
      />
    </>
  );
}
