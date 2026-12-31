"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { SearchIcon } from "@/components/ui/Icons";
import { departmentMap } from "@/data/departments";
import { searchProducts } from "@/lib/products";
import type { Product } from "@/types/commerce";

const SUGGESTIONS = ["Seat cover", "Seat gap organizer", "Water bottle", "Trunk organizer", "Road trip", "Grooming"];

/** Search results page body; reads `?q=` from the URL and updates it on submit. */
export function SearchResults({ products }: { products: Product[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = (searchParams.get("q") ?? "").trim();
  const [draft, setDraft] = useState(query);

  useEffect(() => {
    setDraft(query);
  }, [query]);

  const results = useMemo(() => searchProducts(query, products), [query, products]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = draft.trim();
    router.push(next ? `/search?q=${encodeURIComponent(next)}` : "/search");
  }

  return (
    <div className="container">
      <form className="search-page-form" role="search" onSubmit={onSubmit}>
        <label htmlFor="search-page-input" className="sr-only">
          Search KARTOZA products
        </label>
        <SearchIcon width={20} height={20} className="search-page-form__icon" aria-hidden="true" />
        <input
          id="search-page-input"
          type="search"
          className="search-page-form__input"
          placeholder="Search for seat covers, organizers, travel kits…"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          autoComplete="off"
        />
        <button type="submit" className="btn btn--primary">
          Search
        </button>
      </form>

      {!query ? (
        <div className="search-blank">
          <p className="search-blank__lead">What are you looking for today?</p>
          <p className="muted">
            {products.length > 0
              ? `Search across all ${products.length} ${products.length === 1 ? "piece" : "pieces"} in KARTOZA Pet, KARTOZA Auto and KARTOZA Travel.`
              : "The KARTOZA edit is being prepared. New pieces will be searchable here as soon as they are published."}
          </p>
          <div className="search-blank__group">
            <p className="eyebrow">Try searching for</p>
            <ul className="chip-list">
              {SUGGESTIONS.map((term) => (
                <li key={term}>
                  <Link href={`/search?q=${encodeURIComponent(term)}`} className="chip chip--link">
                    {term}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="search-blank__group">
            <p className="eyebrow">Or browse a department</p>
            <ul className="chip-list">
              {(["pet", "auto", "travel"] as const).map((id) => (
                <li key={id}>
                  <Link href={departmentMap[id].href} className="chip chip--link">
                    {departmentMap[id].name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : results.length === 0 ? (
        <div className="empty-state empty-state--inline">
          <p className="empty-state__title">No pieces match &ldquo;{query}&rdquo;.</p>
          <p className="empty-state__copy">
            Check the spelling or try a broader word like &ldquo;organizer&rdquo;, &ldquo;dog&rdquo; or &ldquo;travel&rdquo;.
          </p>
          <ul className="chip-list chip-list--center">
            {SUGGESTIONS.slice(0, 4).map((term) => (
              <li key={term}>
                <Link href={`/search?q=${encodeURIComponent(term)}`} className="chip chip--link">
                  {term}
                </Link>
              </li>
            ))}
          </ul>
          <div className="empty-state__actions">
            <Link href="/shop" className="btn btn--primary">
              Browse all pieces
            </Link>
          </div>
        </div>
      ) : (
        <>
          <p className="search-count" role="status" aria-live="polite">
            {results.length} {results.length === 1 ? "result" : "results"} for <strong>&ldquo;{query}&rdquo;</strong>
          </p>
          <ul className="product-grid product-grid--search" aria-label={`Search results for ${query}`}>
            {results.map((product, index) => (
              <li key={product.id} className="product-grid__item">
                <ProductCard
                  product={product}
                  priority={index < 4}
                  sizes="(min-width: 1200px) 25vw, (min-width: 760px) 33vw, 50vw"
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
