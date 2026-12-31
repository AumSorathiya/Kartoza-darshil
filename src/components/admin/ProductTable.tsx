"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowUpRightIcon, SearchIcon, TrashIcon } from "@/components/ui/Icons";
import { departmentMap } from "@/data/departments";
import { stockStatusLabel } from "@/lib/cart";
import { formatPrice } from "@/lib/products";
import type { Product } from "@/types/commerce";

/**
 * Admin catalogue table. Search filters in place; deleting asks for
 * confirmation, calls DELETE /api/admin/products/[id] and refreshes the server
 * data so the list and summary counts update.
 */
export function ProductTable({ products }: { products: Product[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((product) => {
      const haystack = [
        product.name,
        product.slug,
        product.id,
        product.category,
        product.department,
        product.sku,
        product.badge ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return q.split(/\s+/).every((token) => haystack.includes(token));
    });
  }, [products, query]);

  async function onDelete(product: Product) {
    if (pendingId) return;
    const confirmed = window.confirm(
      `Delete “${product.name}”?\n\nThis permanently removes the product from the storefront and cannot be undone.`,
    );
    if (!confirmed) return;
    setError("");
    setPendingId(product.id);
    try {
      const response = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, { method: "DELETE" });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; message?: string };
      if (response.status === 401) {
        router.replace("/admin/login");
        router.refresh();
        return;
      }
      if (!response.ok || !data.ok) {
        setError(data.message || "We couldn't delete that product. Please try again.");
        setPendingId(null);
        return;
      }
      router.refresh();
    } catch {
      setError("We couldn't reach the server. Check your connection and try again.");
    }
    setPendingId(null);
  }

  return (
    <section className="admin-table-section" aria-labelledby="admin-products-title">
      <div className="admin-toolbar">
        <h2 id="admin-products-title" className="admin-card__title">
          All products
        </h2>
        <div className="admin-toolbar__search">
          <SearchIcon width={16} height={16} aria-hidden="true" />
          <label htmlFor="admin-product-search" className="sr-only">
            Search products
          </label>
          <input
            id="admin-product-search"
            type="search"
            className="input admin-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, ID, category or SKU"
          />
        </div>
      </div>
      <p className="admin-toolbar__count muted" aria-live="polite">
        {query.trim()
          ? `Showing ${filtered.length} of ${products.length} ${products.length === 1 ? "product" : "products"}.`
          : `${products.length} ${products.length === 1 ? "product" : "products"} in the catalogue, newest first.`}
      </p>

      {error ? (
        <p className="form-msg form-msg--error" role="alert">
          {error}
        </p>
      ) : null}

      {products.length === 0 ? (
        <div className="admin-empty">
          <p className="admin-empty__title">No products yet.</p>
          <p className="muted">Add your first piece with a name, a price and at least one image.</p>
          <Link href="/admin/products/new" className="btn btn--primary">
            Add product
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="admin-empty">
          <p className="admin-empty__title">No products match &ldquo;{query.trim()}&rdquo;.</p>
          <button type="button" className="btn btn--ghost" onClick={() => setQuery("")}>
            Clear search
          </button>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <caption className="sr-only">Products in the KARTOZA catalogue</caption>
            <thead>
              <tr>
                <th scope="col">Product</th>
                <th scope="col">Department</th>
                <th scope="col">Price</th>
                <th scope="col">Stock</th>
                <th scope="col">Status</th>
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => {
                const image = product.images[0];
                const deleting = pendingId === product.id;
                return (
                  <tr key={product.id}>
                    <td>
                      <div className="admin-product-cell">
                        <span className="admin-thumb" aria-hidden="true">
                          {image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={image.src} alt="" loading="lazy" />
                          ) : null}
                        </span>
                        <span className="admin-product-cell__text">
                          <Link href={`/admin/products/${encodeURIComponent(product.id)}/edit`} className="admin-product-cell__name">
                            {product.name}
                          </Link>
                          <span className="admin-product-cell__meta">
                            {product.id}
                            {product.featured ? <span className="admin-pill admin-pill--featured">Featured</span> : null}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="admin-cell-main">{departmentMap[product.department].name}</span>
                      <span className="admin-cell-sub">{product.category}</span>
                    </td>
                    <td>
                      <span className="admin-cell-main">{formatPrice(product.price)}</span>
                    </td>
                    <td>
                      <span
                        className={`admin-pill ${
                          product.stockStatus === "in_stock"
                            ? "admin-pill--live"
                            : product.stockStatus === "low_stock"
                              ? "admin-pill--pending"
                              : "admin-pill--draft"
                        }`}
                      >
                        {stockStatusLabel(product.stockStatus)}
                      </span>
                    </td>
                    <td>
                      <span className={`admin-pill ${product.published ? "admin-pill--live" : "admin-pill--draft"}`}>
                        {product.published ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <Link
                          href={`/admin/products/${encodeURIComponent(product.id)}/edit`}
                          className="admin-row-action"
                        >
                          Edit
                        </Link>
                        {product.published ? (
                          <a
                            href={`/products/${product.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="admin-row-action"
                          >
                            View
                            <ArrowUpRightIcon width={12} height={12} aria-hidden="true" />
                          </a>
                        ) : null}
                        <button
                          type="button"
                          className="admin-row-action admin-row-action--danger"
                          onClick={() => onDelete(product)}
                          disabled={deleting || pendingId !== null}
                        >
                          <TrashIcon width={14} height={14} aria-hidden="true" />
                          {deleting ? "Deleting…" : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
