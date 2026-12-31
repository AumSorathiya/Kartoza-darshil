import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";

/**
 * Page-level auth guard for admin server components. Redirects to the sign-in
 * screen when there is no valid session. (API routes use `guardAdminApi`.)
 */
export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}
