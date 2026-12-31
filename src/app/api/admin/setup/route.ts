import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_COOKIE,
  MIN_PASSWORD_LENGTH,
  createSessionToken,
  hashPassword,
  hasValidOrigin,
  isValidEmail,
  sessionCookieOptions,
} from "@/lib/admin-auth";
import { readJsonObject, serverError } from "@/lib/admin-api";
import { createAdminRow, getAdminRow } from "@/lib/db";

/** GET /api/admin/setup — tells the UI whether first-run setup is still needed. */
export async function GET() {
  try {
    const admin = await getAdminRow();
    return NextResponse.json({ ok: true, needsSetup: admin === null });
  } catch (error) {
    return serverError("setup status", error);
  }
}

/**
 * POST /api/admin/setup — creates the single admin account. Refuses to run if
 * an admin already exists, so it cannot be used to overwrite credentials.
 */
export async function POST(request: NextRequest) {
  if (!hasValidOrigin(request)) {
    return NextResponse.json({ ok: false, message: "Request origin could not be verified." }, { status: 403 });
  }
  const body = await readJsonObject(request);
  if (!body) return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const confirmPassword = typeof body.confirmPassword === "string" ? body.confirmPassword : "";

  const errors: Record<string, string> = {};
  if (!isValidEmail(email)) errors.email = "Enter a valid email address.";
  if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  } else if (password.length > 200) {
    errors.password = "That password is too long.";
  }
  if (confirmPassword !== password) errors.confirmPassword = "The two passwords do not match.";
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, message: "Please fix the highlighted fields.", errors }, { status: 400 });
  }

  try {
    const created = await createAdminRow(email, hashPassword(password));
    if (!created) {
      return NextResponse.json(
        { ok: false, alreadyConfigured: true, message: "An admin account already exists. Please sign in instead." },
        { status: 409 },
      );
    }
    const token = await createSessionToken(email);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE, token, sessionCookieOptions(request));
    return response;
  } catch (error) {
    return serverError("setup", error);
  }
}
