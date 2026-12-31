"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { CloseIcon, FilterIcon } from "@/components/ui/Icons";
import { departments, departmentMap, isDepartmentId } from "@/data/departments";
import {
  SORT_OPTIONS,
  isProductSort,
  slugifyCategory,
  sortProducts,
  type CategoryOption,
  type ProductSort,
} from "@/lib/products";
import type { DepartmentId, Product } from "@/types/commerce";

export const PRICE_BANDS = [
  { id: "under-25", label: "Under $25", min: 0, max: 24.99 },
  { id: "25-40", label: "$25 – $40", min: 25, max: 40 },
  { id: "over-40", label: "Over $40", min: 40.01, max: Number.POSITIVE_INFINITY },
] as const;

type PriceBandId = (typeof PRICE_BANDS)[number]["id"];

interface ProductExplorerProps {
  /** Products in scope for this page (all products on /shop, department products on /pet etc.). */
  products: Product[];
  /** Category options available in scope. */
  categories: CategoryOption[];
  /** Base route used when syncing filters to the URL, e.g. "/shop". */
  basePath: string;
  /** When false the department filter is hidden (department pages are pre-scoped). */
  allowDepartmentFilter?: boolean;
}

/**
 * Catalogue browser: AND-combined filters + sort, fully reflected in the URL so
 * filtered views can be shared, bookmarked and navigated with Back/Forward.
 */
export function ProductExplorer({
  products,
  categories,
  basePath,
  allowDepartmentFilter = true,
}: ProductExplorerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const departmentParam = searchParams.get("department");
  const departmentFilter: DepartmentId | null =
    allowDepartmentFilter && departmentParam && isDepartmentId(departmentParam) ? departmentParam : null;

  const scopeCategories = useMemo(
    () => (departmentFilter ? categories.filter((c) => c.department === departmentFilter) : categories),
    [categories, departmentFilter],
  );

  const categoryParam = searchParams.get("category");
  const categoryFilter = scopeCategories.some((c) => c.slug === categoryParam) ? categoryParam : null;

  const priceParam = searchParams.get("price");
  const priceBand = PRICE_BANDS.find((band) => band.id === priceParam) ?? null;

  const sortParam = searchParams.get("sort");
  const sort: ProductSort = isProductSort(sortParam) ? sortParam : "featured";

  const updateParams = useCallback(
    (changes: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(changes)) {
        if (value === null || value === "") next.delete(key);
        else next.set(key, value);
      }
      const qs = next.toString();
      router.replace(`${basePath}${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [basePath, router, searchParams],
  );

  const activeFilterCount = (departmentFilter ? 1 : 0) + (categoryFilter ? 1 : 0) + (priceBand ? 1 : 0);

  function clearFilters() {
    updateParams({
      department: null,
      category: null,
      price: null,
      ...(sort !== "featured" ? {} : { sort: null }),
    });
  }

  const results = useMemo(() => {
    let list = products;
    if (departmentFilter) list = list.filter((product) => product.department === departmentFilter);
    if (categoryFilter) list = list.filter((product) => slugifyCategory(product.category) === categoryFilter);
    if (priceBand) list = list.filter((product) => product.price >= priceBand.min && product.price <= priceBand.max);
    return sortProducts(list, sort);
  }, [products, departmentFilter, categoryFilter, priceBand, sort]);

  const departmentCounts = useMemo(() => {
    const base = categoryFilter
      ? products.filter((product) => slugifyCategory(product.category) === categoryFilter)
      : products;
    const counts: Record<DepartmentId, number> = { pet: 0, auto: 0, travel: 0 };
    for (const product of base) counts[product.department] += 1;
    return counts;
  }, [products, categoryFilter]);

  const headingId = "filters-heading";

  return (
    <div className="explorer">
      <div className="explorer__bar">
        <div className="explorer__bar-left">
          <button
            type="button"
            className="btn btn--ghost btn--sm explorer__toggle"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="explorer-filters"
          >
            {mobileOpen ? <CloseIcon width={16} height={16} /> : <FilterIcon width={16} height={16} />}
            {mobileOpen ? "Hide filters" : "Filters"}
            {activeFilterCount > 0 ? <span className="pill-count">{activeFilterCount}</span> : null}
          </button>
          <p className="explorer__count" role="status" aria-live="polite">
            {results.length} {results.length === 1 ? "piece" : "pieces"}
            {activeFilterCount > 0 ? <span className="explorer__count-note"> · {activeFilterCount} {activeFilterCount === 1 ? "filter" : "filters"} applied</span> : null}
          </p>
        </div>

        <div className="explorer__sort">
          <label htmlFor="sort-select" className="explorer__sort-label">
            Sort by
          </label>
          <div className="select-wrap">
            <select
              id="sort-select"
              className="select"
              value={sort}
              onChange={(event) => updateParams({ sort: event.target.value === "featured" ? null : event.target.value })}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="explorer__layout">
        <aside
          id="explorer-filters"
          className={`filters ${mobileOpen ? "is-open" : ""}`}
          aria-labelledby={headingId}
        >
          <div className="filters__head">
            <h2 id={headingId} className="filters__title">
              Refine
            </h2>
            {activeFilterCount > 0 ? (
              <button type="button" className="text-btn filters__clear" onClick={clearFilters}>
                Clear all
              </button>
            ) : null}
          </div>

          {allowDepartmentFilter ? (
            <div className="filter-group">
              <h3 className="filter-group__title">Department</h3>
              <ul className="filter-list">
                <li>
                  <button
                    type="button"
                    className={`filter-option ${departmentFilter === null ? "is-active" : ""}`}
                    aria-pressed={departmentFilter === null}
                    onClick={() => updateParams({ department: null, category: null })}
                  >
                    <span>All departments</span>
                    <span className="filter-option__count">
                      {categoryFilter
                        ? products.filter((product) => slugifyCategory(product.category) === categoryFilter).length
                        : products.length}
                    </span>
                  </button>
                </li>
                {departments.map((department) => {
                  const count = categoryFilter
                    ? products.filter(
                        (product) =>
                          product.department === department.id && slugifyCategory(product.category) === categoryFilter,
                      ).length
                    : departmentCounts[department.id];
                  return (
                    <li key={department.id}>
                      <button
                        type="button"
                        className={`filter-option ${departmentFilter === department.id ? "is-active" : ""}`}
                        aria-pressed={departmentFilter === department.id}
                        onClick={() =>
                          updateParams({
                            department: departmentFilter === department.id ? null : department.id,
                            category: null,
                          })
                        }
                      >
                        <span>{department.name}</span>
                        <span className="filter-option__count">{count}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}

          <div className="filter-group">
            <h3 className="filter-group__title">Category</h3>
            <ul className="filter-list">
              <li>
                <button
                  type="button"
                  className={`filter-option ${categoryFilter === null ? "is-active" : ""}`}
                  aria-pressed={categoryFilter === null}
                  onClick={() => updateParams({ category: null })}
                >
                  <span>All categories</span>
                </button>
              </li>
              {scopeCategories.map((category) => {
                const isActive = categoryFilter === category.slug;
                return (
                  <li key={category.slug}>
                    <button
                      type="button"
                      className={`filter-option ${isActive ? "is-active" : ""}`}
                      aria-pressed={isActive}
                      onClick={() => updateParams({ category: isActive ? null : category.slug })}
                    >
                      <span>{category.label}</span>
                      <span className="filter-option__count">{category.count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="filter-group">
            <h3 className="filter-group__title">Price</h3>
            <ul className="filter-list">
              <li>
                <button
                  type="button"
                  className={`filter-option ${priceBand === null ? "is-active" : ""}`}
                  aria-pressed={priceBand === null}
                  onClick={() => updateParams({ price: null })}
                >
                  <span>Any price</span>
                </button>
              </li>
              {PRICE_BANDS.map((band) => {
                const isActive = priceBand?.id === band.id;
                return (
                  <li key={band.id}>
                    <button
                      type="button"
                      className={`filter-option ${isActive ? "is-active" : ""}`}
                      aria-pressed={isActive}
                      onClick={() => updateParams({ price: isActive ? null : (band.id as PriceBandId) })}
                    >
                      <span>{band.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {mobileOpen ? (
            <div className="filters__mobile-apply">
              <button
                type="button"
                className="btn btn--primary btn--full"
                onClick={() => {
                  setMobileOpen(false);
                  document.getElementById("explorer-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
              >
                Show {results.length} {results.length === 1 ? "piece" : "pieces"}
              </button>
            </div>
          ) : null}
        </aside>

        <div className="explorer__results" id="explorer-results">
          {results.length > 0 ? (
            <ul className="product-grid product-grid--explorer" aria-label="Products">
              {results.map((product, index) => (
                <li key={product.id} className="product-grid__item">
                  <ProductCard
                    product={product}
                    priority={index < 3}
                    sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 28vw, (min-width: 640px) 44vw, 100vw"
                  />
                </li>
              ))}
            </ul>
          ) : products.length === 0 ? (
            <div className="empty-state empty-state--inline">
              <p className="empty-state__title">No pieces published yet.</p>
              <p className="muted">
                The KARTOZA edit is being prepared. New pieces appear here as soon as they are published.
              </p>
            </div>
          ) : (
            <div className="empty-state empty-state--inline">
              <p className="empty-state__title">No pieces match these filters.</p>
              <p className="muted">
                Try widening your price range or clearing a filter. {departmentFilter ? `You are browsing ${departmentMap[departmentFilter].name}.` : ""}
              </p>
              {activeFilterCount > 0 ? (
                <button type="button" className="btn btn--primary" onClick={clearFilters}>
                  Clear all filters
                </button>
              ) : null}
            </div>
          )}

          {results.length > 0 ? (
            <p className="explorer__foot-note muted">
              Prices in U.S. dollars. Standard U.S. shipping is free on orders of $50 or more; otherwise a flat $5.95
              applies. Cash on delivery is currently the only payment option at checkout.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
