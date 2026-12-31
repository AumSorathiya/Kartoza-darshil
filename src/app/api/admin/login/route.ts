import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_COOKIE,
  checkLoginThrottle,
  clearLoginFailures,
  clientKey,
  createSessionToken,
  hasValidOrigin,
  recordLoginFailure,
  sessionCookieOptions,
  verifyPassword,
} from "@/lib/admin-auth";
import { readJsonObject, serverError } from "@/lib/admin-api";
import { getAdminRow } from "@/lib/db";

/** POST /api/admin/login — verifies credentials against the stored admin row. */
export async function POST(request: NextRequest) {
  if (!hasValidOrigin(request)) {
    return NextResponse.json({ ok: false, message: "Request origin could not be verified." }, { status: 403 });
  }
  const body = await readJsonObject(request);
  if (!body) return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) {
    return NextResponse.json({ ok: false, message: "Enter your email and password." }, { status: 400 });
  }

  const throttleKey = `login:${clientKey(request)}`;
  const throttle = checkLoginThrottle(throttleKey);
  if (!throttle.allowed) {
    return NextResponse.json(
      {
        ok: false,
        message: `Too many attempts. Please wait ${Math.ceil(throttle.retryAfterSeconds / 60)} minute(s) and try again.`,
      },
      { status: 429 },
    );
  }

  try {
    const admin = await getAdminRow();
    if (!admin) {
      return NextResponse.json(
        { ok: false, needsSetup: true, message: "No admin account exists yet. Create one first." },
        { status: 409 },
      );
    }

    const emailMatches = admin.email.toLowerCase() === email;
    const passwordMatches = verifyPassword(password, admin.passwordHash);
    if (!emailMatches || !passwordMatches) {
      recordLoginFailure(throttleKey);
      return NextResponse.json({ ok: false, message: "Email or password is incorrect." }, { status: 401 });
    }

    clearLoginFailures(throttleKey);
    const token = await createSessionToken(admin.email);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE, token, sessionCookieOptions(request));
    return response;
  } catch (error) {
    return serverError("login", error);
  }
}
