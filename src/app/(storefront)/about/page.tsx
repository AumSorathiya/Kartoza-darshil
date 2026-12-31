import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { JsonLd } from "@/components/ui/JsonLd";
import { Logo, Tagline } from "@/components/ui/Logo";
import { Reveal } from "@/components/ui/Reveal";
import { images } from "@/config/images";
import { departments } from "@/data/departments";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "About KARTOZA — Everyday Things Deserve a Little More Thought",
  description:
    "KARTOZA is a curated edit of lifestyle essentials built around three connected departments — Pet, Auto and Travel — sold and shipped directly across the United States. Discover the idea behind More to Explore, More to Adore.",
  path: "/about",
  image: images.aboutDogWindow,
});

const principles = [
  {
    number: "01",
    title: "Chosen on purpose",
    copy: "We keep the edit small. Every piece has to solve something real before it earns a place in the collection — no filler, no passing trends.",
  },
  {
    number: "02",
    title: "Quietly useful",
    copy: "Good design should not shout. Our pieces are made to sit calmly in your home and your car, and to make an ordinary task a little easier.",
  },
  {
    number: "03",
    title: "Made to be lived with",
    copy: "Muddy paws, sandy trunks, busy weeks. We look for materials and finishes that are easy to clean, easy to store and ready for daily use.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="about-hero">
        <div className="container">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />
          <div className="about-hero__grid">
            <div className="about-hero__copy">
              <p className="eyebrow">Our story</p>
              <h1 className="page-title about-hero__title">Everyday Things Deserve a Little More Thought.</h1>
              <p className="page-lede">
                KARTOZA is a curated shop for the companions beside you and the journeys ahead. We gather thoughtful,
                practical essentials across three connected departments — Pet, Auto and Travel — and ship them directly to
                your door anywhere in the United States.
              </p>
              <div className="about-hero__mark">
                <Tagline width={250} />
              </div>
            </div>
            <div className="about-hero__media">
              <Image
                src={images.aboutDogWindow.src}
                alt={images.aboutDogWindow.alt}
                fill
                priority
                sizes="(min-width: 980px) 42vw, 100vw"
                className="about-hero__img"
              />
              <p className="about-hero__caption">For the window seat, the trailhead and the long way home.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="about-idea-title">
        <div className="container about-idea">
          <Reveal className="about-idea__media">
            <Image
              src={images.packaging.src}
              alt={images.packaging.alt}
              width={images.packaging.width}
              height={images.packaging.height}
              sizes="(min-width: 980px) 50vw, 100vw"
              className="about-idea__img"
            />
          </Reveal>
          <Reveal className="about-idea__copy" delay={100}>
            <p className="eyebrow">Why KARTOZA exists</p>
            <h2 id="about-idea-title" className="section-title">
              A small edit, chosen with care.
            </h2>
            <p className="about-idea__text">
              KARTOZA began with a simple observation: the things we use every day — the leash by the door, the seat
              cover under a muddy dog, the tray that keeps coins from vanishing into the console — are rarely given much
              thought. They are functional, forgettable and often a little disappointing.
            </p>
            <p className="about-idea__text">
              We think the opposite should be true. So we search for essentials that feel considered: useful materials,
              simple installation, sensible care and a finish that fits the rest of your life. Then we present them in one
              calm, easy-to-browse place, with clear descriptions and honest detail.
            </p>
            <p className="about-idea__text">
              We sell directly — no affiliate links, no middlemen. When you order, we pack and ship your parcel ourselves,
              shipping is free on orders of $50 or more, and you can pay in cash on delivery. You can read how we source
              and price our pieces in our{" "}
              <Link href="/policies/affiliate" className="text-link">
                sourcing &amp; pricing policy
              </Link>
              .
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="principles-title">
        <div className="container">
          <div className="section-head section-head--center">
            <p className="eyebrow">What we look for</p>
            <h2 id="principles-title" className="section-title">
              Three things every piece has in common.
            </h2>
          </div>
          <ul className="principles">
            {principles.map((principle, index) => (
              <li key={principle.number} className="principle">
                <Reveal delay={index * 90}>
                  <span className="principle__num">{principle.number}</span>
                  <h3 className="principle__title">{principle.title}</h3>
                  <p className="principle__copy">{principle.copy}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="about-depts-title">
        <div className="container">
          <div className="section-head section-head--center">
            <p className="eyebrow">Three departments</p>
            <h2 id="about-depts-title" className="section-title">
              One brand, three ways to explore.
            </h2>
            <p className="section-lede">
              Each department has its own focus, and Travel is where Pet and Auto meet. Start wherever your day begins.
            </p>
          </div>
          <ul className="about-depts">
            {departments.map((department) => (
              <li key={department.id} className="about-dept">
                <Logo word={department.word} href={department.href} size={24} />
                <p className="about-dept__tagline">{department.tagline}</p>
                <Link href={department.href} className="text-link">
                  Explore {department.name}
                  <ArrowRightIcon width={15} height={15} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="cta-band" aria-labelledby="about-cta-title">
        <div className="container cta-band__inner">
          <div>
            <p className="eyebrow eyebrow--light">More to explore</p>
            <h2 id="about-cta-title" className="section-title section-title--light">
              Find something for your next everyday.
            </h2>
          </div>
          <div className="cta-band__actions">
            <Link href="/shop" className="btn btn--light btn--lg">
              Shop all pieces
              <ArrowRightIcon width={16} height={16} />
            </Link>
            <Link href="/contact" className="btn btn--outline-light btn--lg">
              Get in touch
            </Link>
          </div>
        </div>
      </section>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "About", href: "/about" },
        ])}
      />
    </>
  );
}
