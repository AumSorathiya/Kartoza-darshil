import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { getAdminRow, getSessionSecret } from "@/lib/db";

/**
 * Single-admin authentication for the KARTOZA admin portal.
 *
 * - There are no built-in or default credentials. The first admin account is
 *   created at `/admin/setup` and stored (hashed with scrypt) in the database.
 * - Sessions are signed, HttpOnly, SameSite=Lax cookies valid for 12 hours.
 * - The signing secret is generated once and stored in the database.
 */

export const ADMIN_COOKIE = "kartoza_admin";
export const SESSION_DURATION_SECONDS = 60 * 60 * 12;
export const MIN_PASSWORD_LENGTH = 10;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const KEY_LENGTH = 64;

/* -------------------------------- Passwords -------------------------------- */

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const derived = scryptSync(password, salt, KEY_LENGTH);
  return `scrypt$${salt.toString("base64url")}$${derived.toString("base64url")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  try {
    const salt = Buffer.from(parts[1], "base64url");
    const expected = Buffer.from(parts[2], "base64url");
    const actual = scryptSync(password, salt, expected.length);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value) && value.length <= 254;
}

/* -------------------------------- Sessions --------------------------------- */

interface SessionPayload {
  sub: string;
  role: "admin";
  iat: number;
  exp: number;
}

function sign(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export async function createSessionToken(email: string): Promise<string> {
  const secret = await getSessionSecret();
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: email.toLowerCase(),
    role: "admin",
    iat: now,
    exp: now + SESSION_DURATION_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${encoded}.${sign(encoded, secret)}`;
}

export async function verifySessionToken(token: string | undefined | null): Promise<SessionPayload | null> {
  if (!token) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;
  try {
    const secret = await getSessionSecret();
    const expected = sign(encoded, secret);
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (payload.role !== "admin" || typeof payload.exp !== "number" || payload.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    const admin = await getAdminRow();
    if (!admin || admin.email.toLowerCase() !== payload.sub.toLowerCase()) return null;
    return payload;
  } catch {
    return null;
  }
}

export interface AdminSession {
  email: string;
}

/** Returns the signed-in admin for the current request, or null. */
export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const payload = await verifySessionToken(store.get(ADMIN_COOKIE)?.value);
  return payload ? { email: payload.sub } : null;
}

/** True when the request is an authenticated admin API call. */
export async function isAdminRequest(request: NextRequest): Promise<boolean> {
  const payload = await verifySessionToken(request.cookies.get(ADMIN_COOKIE)?.value);
  return payload !== null;
}

export function isSecureRequest(request: NextRequest): boolean {
  const forwarded = request.headers.get("x-forwarded-proto");
  if (forwarded) return forwarded.split(",")[0].trim() === "https";
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function sessionCookieOptions(request: NextRequest) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isSecureRequest(request),
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  };
}

/** CSRF guard for mutating admin routes: reject mismatched browser origins. */
export function hasValidOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return false;
  const source = origin ?? (referer ? safeOrigin(referer) : null);
  if (!source) return true; // non-browser client (curl, server-to-server)
  try {
    return new URL(source).host === host;
  } catch {
    return false;
  }
}

function safeOrigin(value: string): string | null {
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

/* ------------------------------ Login throttling ---------------------------- */

interface AttemptRecord {
  count: number;
  resetAt: number;
}

const globalForAuth = globalThis as unknown as { __kartozaLoginAttempts?: Map<string, AttemptRecord> };
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

function attempts(): Map<string, AttemptRecord> {
  if (!globalForAuth.__kartozaLoginAttempts) globalForAuth.__kartozaLoginAttempts = new Map();
  return globalForAuth.__kartozaLoginAttempts;
}

export function checkLoginThrottle(key: string): { allowed: boolean; retryAfterSeconds: number } {
  const map = attempts();
  const record = map.get(key);
  if (!record) return { allowed: true, retryAfterSeconds: 0 };
  const now = Date.now();
  if (record.resetAt <= now) {
    map.delete(key);
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (record.count >= MAX_ATTEMPTS) {
    return { allowed: false, retryAfterSeconds: Math.ceil((record.resetAt - now) / 1000) };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordLoginFailure(key: string): void {
  const map = attempts();
  const now = Date.now();
  const record = map.get(key);
  if (!record || record.resetAt <= now) {
    map.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }
  record.count += 1;
}

export function clearLoginFailures(key: string): void {
  attempts().delete(key);
}

export function clientKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "local";
}
