import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { Logo } from "@/components/ui/Logo";
import { getAdminSession } from "@/lib/admin-auth";
import { getAdminRow } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
};

export default async function AdminLoginPage() {
  const [session, admin] = await Promise.all([getAdminSession(), getAdminRow()]);
  if (session) redirect("/admin");
  // No account yet: send the visitor to the one-time setup screen instead of
  // showing a login form that can never succeed.
  if (!admin) redirect("/admin/setup");

  return (
    <main className="admin-auth">
      <div className="admin-auth__card">
        <div className="admin-auth__brand">
          <Logo href="/" size={26} />
        </div>
        <p className="eyebrow">Admin portal</p>
        <h1 className="admin-auth__title">Welcome back.</h1>
        <p className="admin-auth__lede">
          Sign in to manage products, prices and orders on the KARTOZA storefront.
        </p>
        <LoginForm />
        <p className="admin-auth__foot">
          <Link href="/" className="text-link">
            ← Back to kartoza.com
          </Link>
        </p>
      </div>
    </main>
  );
}
