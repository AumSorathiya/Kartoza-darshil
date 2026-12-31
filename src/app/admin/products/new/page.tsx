import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/admin-guard";
import { getAllProductsForAdmin } from "@/lib/product-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Add product",
};

export default async function AdminNewProductPage() {
  const session = await requireAdmin();
  const products = await getAllProductsForAdmin();
  const categoryOptions = [...new Set(products.map((product) => product.category))].sort((a, b) => a.localeCompare(b));

  return (
    <>
      <AdminHeader email={session.email} active="new" />

      <main className="admin-main">
        <div className="container">
          <p className="admin-back">
            <Link href="/admin" className="text-link">
              ← Back to catalogue
            </Link>
          </p>

          <div className="admin-page-head">
            <div>
              <p className="eyebrow">New listing</p>
              <h1 className="admin-title">Add a product</h1>
              <p className="admin-lede">
                Describe the piece, set its price and add at least one image. Save it as a draft first, or publish
                straight away.
              </p>
            </div>
          </div>

          <ProductForm categoryOptions={categoryOptions} />
        </div>
      </main>
    </>
  );
}
