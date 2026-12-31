"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowRightIcon, CloseIcon, SearchIcon } from "@/components/ui/Icons";
import { departmentMap } from "@/data/departments";
import { isRemoteImage, formatPrice, searchProducts } from "@/lib/products";
import { useBodyScrollLock, useEscapeKey } from "@/lib/client-hooks";
import type { Product } from "@/types/commerce";

const POPULAR_SEARCHES = ["Dog car seat cover", "Seat gap organizer", "Water bottle", "Road trip", "Grooming"];

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
  products: Product[];
}

/** Full-screen search dialog with live, client-side results across the catalog. */
export function SearchOverlay({ open, onClose, products }: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const results = useMemo(() => searchProducts(query, products), [query, products]);
  const preview = results.slice(0, 6);
  const trimmed = query.trim();
  const hasQuery = trimmed.length > 0;

  useBodyScrollLock(open);
  useEscapeKey(open, onClose);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    // Focus after the dialog paints.
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      cancelAnimationFrame(frame);
      previouslyFocused?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!hasQuery) return;
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    onClose();
  }

  function searchFor(term: string) {
    router.push(`/search?q=${encodeURIComponent(term)}`);
    onClose();
    setQuery("");
  }

  return (
    <div className="search-layer" role="dialog" aria-modal="true" aria-label="Search KARTOZA">
      <div className="search-panel">
        <div className="search-panel__top container">
          <span className="eyebrow">Search KARTOZA</span>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close search">
            <CloseIcon />
          </button>
        </div>

        <form className="search-form container" role="search" onSubmit={submit}>
          <SearchIcon width={24} height={24} className="search-form__icon" />
          <input
            ref={inputRef}
            type="search"
            className="search-form__input"
            placeholder="Search for seat covers, organizers, travel kits…"
            aria-label="Search products"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className="btn btn--primary search-form__submit" disabled={!hasQuery}>
            Search
          </button>
        </form>

        <div className="search-panel__body container">
          {!hasQuery ? (
            <div className="search-suggest">
              <p className="eyebrow">Popular searches</p>
              <ul className="chip-list">
                {POPULAR_SEARCHES.map((term) => (
                  <li key={term}>
                    <button type="button" className="chip" onClick={() => searchFor(term)}>
                      {term}
                    </button>
                  </li>
                ))}
              </ul>
              <p className="search-suggest__hint muted">
                Or browse the collections:{" "}
                {(["pet", "auto", "travel"] as const).map((id, index) => (
                  <span key={id}>
                    {index > 0 ? " · " : ""}
                    <Link href={departmentMap[id].href} onClick={onClose} className="text-link">
                      {departmentMap[id].name}
                    </Link>
                  </span>
                ))}
              </p>
            </div>
          ) : preview.length === 0 ? (
            <div className="search-empty">
              <p className="search-empty__title">No matches for &ldquo;{trimmed}&rdquo;.</p>
              <p className="muted">
                Try a broader word like &ldquo;organizer&rdquo; or &ldquo;dog&rdquo;, or browse{" "}
                <Link href="/shop" onClick={onClose} className="text-link">
                  all products
                </Link>
                .
              </p>
            </div>
          ) : (
            <div className="search-results">
              <p className="eyebrow">
                {results.length} {results.length === 1 ? "match" : "matches"}
              </p>
              <ul className="search-results__list">
                {preview.map((product) => (
                  <li key={product.id}>
                    <Link href={`/products/${product.slug}`} className="search-hit" onClick={onClose}>
                      <span className="search-hit__media">
                        <Image
                          src={product.images[0].src}
                          alt=""
                          width={64}
                          height={64}
                          sizes="64px"
                          unoptimized={isRemoteImage(product.images[0].src)}
                        />
                      </span>
                      <span className="search-hit__text">
                        <span className="search-hit__name">{product.name}</span>
                        <span className="search-hit__meta">
                          {departmentMap[product.department].name} · {product.category}
                        </span>
                      </span>
                      <span className="search-hit__price">{formatPrice(product.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {results.length > preview.length ? (
                <button type="button" className="btn btn--ghost search-results__all" onClick={() => searchFor(trimmed)}>
                  View all {results.length} results
                  <ArrowRightIcon width={16} height={16} />
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
