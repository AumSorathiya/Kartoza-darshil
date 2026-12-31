import { NextResponse, type NextRequest } from "next/server";
import { hasValidOrigin, isAdminRequest } from "@/lib/admin-auth";

/**
 * Shared helpers for the admin JSON API. Every mutating handler must call
 * `guardAdminApi(request, { mutation: true })` first so the session cookie and
 * browser origin are both verified.
 */
export async function guardAdminApi(
  request: NextRequest,
  options: { mutation?: boolean } = {},
): Promise<NextResponse | null> {
  if (!(await isAdminRequest(request))) {
    return NextResponse.json(
      { ok: false, message: "Your admin session has ended. Please sign in again." },
      { status: 401 },
    );
  }
  if (options.mutation && !hasValidOrigin(request)) {
    return NextResponse.json({ ok: false, message: "Request origin could not be verified." }, { status: 403 });
  }
  return null;
}

export async function readJsonObject(request: NextRequest): Promise<Record<string, unknown> | null> {
  try {
    const value: unknown = await request.json();
    if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>;
    return null;
  } catch {
    return null;
  }
}

export function serverError(context: string, error: unknown): NextResponse {
  console.error(`[admin-api] ${context}:`, error);
  return NextResponse.json(
    { ok: false, message: "Something went wrong on the server. Please try again." },
    { status: 500 },
  );
}
