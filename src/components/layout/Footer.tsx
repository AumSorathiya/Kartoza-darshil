import Link from "next/link";
import {
  FacebookIcon,
  InstagramIcon,
  PinterestIcon,
  TikTokIcon,
} from "@/components/ui/Icons";
import { Logo, Tagline } from "@/components/ui/Logo";
import { footerNav, siteConfig } from "@/config/site";

const socialIcons = {
  instagram: InstagramIcon,
  pinterest: PinterestIcon,
  tiktok: TikTokIcon,
  facebook: FacebookIcon,
} as const;

export function Footer() {
  const year = new Date().getFullYear();
  const socials = siteConfig.social.filter((item) => item.url.trim().length > 0);

  return (
    <footer className="site-footer">
      <div className="container site-footer__top">
        <div className="site-footer__brand">
          <Logo tone="light" href="/" size={34} />
          <Tagline tone="light" width={210} className="site-footer__tagline" />
          <p className="site-footer__blurb">
            Thoughtfully selected essentials for the companions beside you and the journeys ahead.
          </p>
          {socials.length > 0 ? (
            <ul className="site-footer__social" aria-label="KARTOZA on social media">
              {socials.map((item) => {
                const Icon = socialIcons[item.id];
                return (
                  <li key={item.id}>
                    <a href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`${item.label} (opens in a new tab)`}>
                      <Icon width={18} height={18} />
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>

        <nav className="site-footer__nav" aria-label="Footer">
          {footerNav.map((group) => (
            <div key={group.title} className="site-footer__col">
              <h2 className="site-footer__heading">{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="site-footer__link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="container site-footer__disclosure">
        <p>
          <strong>Good to know:</strong> KARTOZA ships within the United States. Standard shipping is free on orders of
          $50 or more and a flat $5.95 below that. Cash on delivery is currently the only payment option at checkout.{" "}
          <Link href="/policies/shipping" className="site-footer__disclosure-link">
            Read our shipping policy
          </Link>{" "}
          or{" "}
          <Link href="/policies/returns" className="site-footer__disclosure-link">
            returns policy
          </Link>
          .
        </p>
      </div>

      <div className="container site-footer__bottom">
        <p>
          © {year} {siteConfig.name}. All rights reserved.
        </p>
        <p className="site-footer__meta">
          <span>{siteConfig.tagline}</span>
          <span aria-hidden="true">·</span>
          <span>Prices in U.S. dollars</span>
        </p>
      </div>
    </footer>
  );
}
