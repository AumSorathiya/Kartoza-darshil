"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MobileNav } from "@/components/layout/MobileNav";
import { SearchOverlay } from "@/components/layout/SearchOverlay";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { BagIcon, HeartIcon, MenuIcon, SearchIcon } from "@/components/ui/Icons";
import { Logo } from "@/components/ui/Logo";
import { mainNav } from "@/config/site";
import type { Product } from "@/types/commerce";

/** Sticky site header: wordmark, primary nav, search, saved pieces and bag. */
export function Header({ products }: { products: Product[] }) {
  const pathname = usePathname();
  const { hydrated, wishlist, cartTotals, cartOpen, openCart } = useCommerce();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close transient panels whenever the route changes.
  useEffect(() => {
    setSearchOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const wishlistLabel =
    hydrated && wishlist.length > 0
      ? `Wishlist, ${wishlist.length} saved ${wishlist.length === 1 ? "item" : "items"}`
      : "Wishlist";
  const bagCount = hydrated ? cartTotals.itemCount : 0;
  const bagLabel =
    bagCount > 0 ? `Open shopping bag, ${bagCount} ${bagCount === 1 ? "item" : "items"}` : "Open shopping bag, empty";

  return (
    <>
      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <div className="container site-header__inner">
          <button
            type="button"
            className="icon-btn site-header__menu"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <MenuIcon />
          </button>

          <Logo href="/" size={30} priority className="site-header__logo" />

          <nav className="site-nav" aria-label="Primary">
            <ul>
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`site-nav__link ${isActive(item.href) ? "is-active" : ""}`}
                    aria-current={isActive(item.href) ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-header__actions">
            <button
              type="button"
              className="icon-btn icon-btn--search"
              onClick={() => setSearchOpen(true)}
              aria-label="Search KARTOZA"
            >
              <SearchIcon />
            </button>
            <Link href="/wishlist" className="icon-btn icon-btn--wishlist" aria-label={wishlistLabel}>
              <HeartIcon filled={hydrated && wishlist.length > 0} />
              {hydrated && wishlist.length > 0 ? (
                <span className="icon-count" aria-hidden="true">
                  {wishlist.length > 99 ? "99+" : wishlist.length}
                </span>
              ) : null}
            </Link>
            <button
              type="button"
              className="icon-btn icon-btn--bag"
              onClick={openCart}
              aria-label={bagLabel}
              aria-haspopup="dialog"
              aria-expanded={cartOpen}
              aria-controls="cart-drawer"
            >
              <BagIcon />
              {bagCount > 0 ? (
                <span className="icon-count" aria-hidden="true">
                  {bagCount > 99 ? "99+" : bagCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} products={products} />
      <MobileNav open={menuOpen} onClose={() => setMenuOpen(false)} onOpenSearch={() => setSearchOpen(true)} />
    </>
  );
}
