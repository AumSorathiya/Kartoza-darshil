import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SetupForm } from "@/components/admin/SetupForm";
import { Logo } from "@/components/ui/Logo";
import { MIN_PASSWORD_LENGTH } from "@/lib/admin-auth";
import { getAdminRow } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create admin account",
};

/**
 * One-time first-run setup. There are no built-in credentials: whoever
 * reaches this screen first creates the single admin account. Once an admin
 * exists this page permanently redirects to sign-in.
 */
export default async function AdminSetupPage() {
  const admin = await getAdminRow();
  if (admin) redirect("/admin/login");

  return (
    <main className="admin-auth">
      <div className="admin-auth__card">
        <div className="admin-auth__brand">
          <Logo href="/" size={26} />
        </div>
        <p className="eyebrow">First-time setup</p>
        <h1 className="admin-auth__title">Create your admin account.</h1>
        <p className="admin-auth__lede">
          KARTOZA has no default login. This one-time step creates the single administrator account for this site.
        </p>
        <ul className="admin-auth__list">
          <li>Your password is hashed with scrypt before it is stored — never saved as plain text.</li>
          <li>Your email and password live only in the site&apos;s database, never in the code.</li>
          <li>Once created, this screen closes and only the sign-in page remains.</li>
        </ul>
        <SetupForm minPasswordLength={MIN_PASSWORD_LENGTH} />
        <p className="admin-auth__foot">
          <Link href="/" className="text-link">
            ← Back to kartoza.com
          </Link>
        </p>
      </div>
    </main>
  );
}
