import type { ReactNode } from "react";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ToastRegion } from "@/components/layout/ToastRegion";
import { CommerceProvider } from "@/components/providers/CommerceProvider";
import { getPublishedProducts } from "@/lib/product-store";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo";

// Catalogue data is managed live in the admin portal, so storefront pages are
// rendered on each request instead of being baked at build time.
export const dynamic = "force-dynamic";

export default async function StorefrontLayout({ children }: { children: ReactNode }) {
  const products = await getPublishedProducts();

  return (
    <CommerceProvider products={products}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <AnnouncementBar />
      <Header products={products} />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <Footer />
      <CartDrawer />
      <ToastRegion />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([organizationJsonLd(), websiteJsonLd()]) }}
      />
    </CommerceProvider>
  );
}
