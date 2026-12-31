import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ProductForm } from "@/components/admin/ProductForm";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { requireAdmin } from "@/lib/admin-guard";
import { stockStatusLabel } from "@/lib/cart";
import { getAdminProductById, getAllProductsForAdmin } from "@/lib/product-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit product",
};

interface EditProductPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}

export default async function AdminEditProductPage({ params, searchParams }: EditProductPageProps) {
  const { id } = await params;
  const { saved } = await searchParams;
  const session = await requireAdmin();
  const product = await getAdminProductById(id);
  if (!product) notFound();

  const all = await getAllProductsForAdmin();
  const categoryOptions = [...new Set(all.map((item) => item.category))].sort((a, b) => a.localeCompare(b));

  return (
    <>
      <AdminHeader email={session.email} active="products" />

      <main className="admin-main">
        <div className="container">
          <p className="admin-back">
            <Link href="/admin" className="text-link">
              ← Back to catalogue
            </Link>
          </p>

          <div className="admin-page-head">
            <div>
              <p className="eyebrow">
                {product.id} · {product.slug}
              </p>
              <h1 className="admin-title">Edit product</h1>
              <p className="admin-lede">
                {product.name}
                <span className="admin-head-status">
                  <span className={`admin-pill ${product.published ? "admin-pill--live" : "admin-pill--draft"}`}>
                    {product.published ? "Published" : "Draft"}
                  </span>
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
                </span>
              </p>
            </div>
            {product.published ? (
              <a
                href={`/products/${product.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--ghost btn--lg"
              >
                View on storefront
                <ArrowUpRightIcon width={15} height={15} aria-hidden="true" />
              </a>
            ) : null}
          </div>

          {saved ? (
            <div className="admin-callout admin-callout--success" role="status">
              <div>
                <p className="admin-callout__title">Product saved.</p>
                <p>
                  {product.published
                    ? "The storefront now shows the latest version of this listing."
                    : "This listing is still a draft, so it stays hidden from the storefront until you tick Published."}

                </p>
              </div>
            </div>
          ) : null}

          <ProductForm product={product} categoryOptions={categoryOptions} />
        </div>
      </main>
    </>
  );
}
