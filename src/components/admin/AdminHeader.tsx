"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { Logo } from "@/components/ui/Logo";

interface AdminHeaderProps {
  email: string;
  active?: "products" | "new" | "orders";
}

/** Top bar for signed-in admin pages: navigation, account email and sign out. */
export function AdminHeader({ email, active }: AdminHeaderProps) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {
      // Even if the request fails, send the user back to the sign-in screen.
    }
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <header className="admin-bar">
      <div className="container admin-bar__inner">
        <div className="admin-bar__brand">
          <Logo href="/admin" tone="light" size={22} />
          <span className="admin-bar__tag">Admin</span>
        </div>

        <nav className="admin-bar__nav" aria-label="Admin">
          <Link href="/admin" className={`admin-bar__link ${active === "products" ? "is-active" : ""}`}>
            Products
          </Link>
          <Link href="/admin/products/new" className={`admin-bar__link ${active === "new" ? "is-active" : ""}`}>
            Add product
          </Link>
          <Link href="/admin/orders" className={`admin-bar__link ${active === "orders" ? "is-active" : ""}`}>
            Orders
          </Link>
          <a href="/" target="_blank" rel="noopener noreferrer" className="admin-bar__link">
            View store
            <ArrowUpRightIcon width={13} height={13} aria-hidden="true" />
          </a>
        </nav>

        <div className="admin-bar__user">
          <span className="admin-bar__email" title={email}>
            {email}
          </span>
          <button type="button" className="admin-bar__signout" onClick={signOut} disabled={signingOut}>
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </div>
    </header>
  );
}
