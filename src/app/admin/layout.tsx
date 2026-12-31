import type { Metadata } from "next";
import type { ReactNode } from "react";

/**
 * Admin portal shell. Deliberately separate from the storefront chrome: no
 * site header, footer, search overlay or wishlist provider. Auth is enforced
 * per page (`requireAdmin`) so the sign-in and first-run setup screens can
 * live under the same segment.
 */
export const metadata: Metadata = {
  title: { default: "Admin | KARTOZA", template: "%s | KARTOZA Admin" },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div className="admin-shell">{children}</div>;
}
