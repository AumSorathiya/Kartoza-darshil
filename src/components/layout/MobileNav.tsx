"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { ArrowRightIcon, CloseIcon, SearchIcon } from "@/components/ui/Icons";
import { Logo, Tagline } from "@/components/ui/Logo";
import { mainNav } from "@/config/site";
import { useBodyScrollLock, useEscapeKey } from "@/lib/client-hooks";

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
}

/** Slide-in navigation panel for small screens. */
export function MobileNav({ open, onClose, onOpenSearch }: MobileNavProps) {
  const pathname = usePathname();
  const { hydrated, wishlist, cartTotals } = useCommerce();
  const closeRef = useRef<HTMLButtonElement>(null);

  useBodyScrollLock(open);
  useEscapeKey(open, onClose);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const frame = requestAnimationFrame(() => closeRef.current?.focus());
    return () => {
      cancelAnimationFrame(frame);
      previouslyFocused?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  const bagCount = hydrated ? cartTotals.itemCount : 0;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <div className="drawer-layer drawer-layer--left">
      <button type="button" className="overlay" onClick={onClose} aria-label="Close menu" tabIndex={-1} />
      <nav className="drawer drawer--menu" id="mobile-menu" role="dialog" aria-modal="true" aria-label="Site menu">
        <div className="drawer__head">
          <Logo href="/" size={24} />
          <button ref={closeRef} type="button" className="icon-btn" onClick={onClose} aria-label="Close menu">
            <CloseIcon />
          </button>
        </div>

        <div className="mobile-nav__scroll">
          <ul className="mobile-nav__primary">
            {mainNav.map((item, index) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`mobile-nav__link ${isActive(item.href) ? "is-active" : ""}`}
                  onClick={onClose}
                  aria-current={isActive(item.href) ? "page" : undefined}
                >
                  <span className="mobile-nav__num">0{index + 1}</span>
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mobile-nav__group">
            <p className="eyebrow">Explore &amp; help</p>
            <ul className="mobile-nav__secondary">
              <li>
                <Link href="/shop" onClick={onClose}>
                  Shop All
                </Link>
              </li>
              <li>
                <Link href="/cart" onClick={onClose}>
                  Your Bag
                  {bagCount > 0 ? <span className="pill-count">{bagCount}</span> : null}
                </Link>
              </li>
              <li>
                <Link href="/wishlist" onClick={onClose}>
                  Saved Pieces
                  {hydrated && wishlist.length > 0 ? <span className="pill-count">{wishlist.length}</span> : null}
                </Link>
              </li>
              <li>
                <Link href="/track" onClick={onClose}>
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/contact" onClick={onClose}>
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/faq" onClick={onClose}>
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <button
            type="button"
            className="mobile-nav__search"
            onClick={() => {
              onClose();
              onOpenSearch();
            }}
          >
            <SearchIcon width={16} height={16} aria-hidden="true" />
            Find something specific — search the collection
            <ArrowRightIcon width={16} height={16} />
          </button>
        </div>

        <div className="mobile-nav__foot">
          <Tagline width={180} />
          <p className="muted">PET · AUTO · TRAVEL</p>
        </div>
      </nav>
    </div>
  );
}
