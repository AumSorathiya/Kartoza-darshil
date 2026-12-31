import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, hasValidOrigin, isSecureRequest } from "@/lib/admin-auth";

/** POST /api/admin/logout — clears the admin session cookie. */
export async function POST(request: NextRequest) {
  if (!hasValidOrigin(request)) {
    return NextResponse.json({ ok: false, message: "Request origin could not be verified." }, { status: 403 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(request),
    path: "/",
    maxAge: 0,
  });
  return response;
}
