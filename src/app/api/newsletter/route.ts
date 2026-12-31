import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isHttpUrl(value: string | undefined): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Newsletter sign-up endpoint.
 *
 * Without NEWSLETTER_WEBHOOK_URL this returns HTTP 503 with `configured: false`
 * so the interface can say honestly that no sign-up was collected. When a
 * webhook is configured, the address is forwarded server-side and only a
 * successful upstream response is reported as success.
 */
export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const email = typeof (payload as { email?: unknown })?.email === "string" ? (payload as { email: string }).email.trim() : "";
  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ ok: false, message: "Please provide a valid email address." }, { status: 400 });
  }

  const webhook = process.env.NEWSLETTER_WEBHOOK_URL;
  if (!isHttpUrl(webhook)) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        message:
          "Newsletter sign-ups aren't connected yet, so your email was not saved. Please check back soon.",
      },
      { status: 503 },
    );
  }

  try {
    const upstream = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email, source: "kartoza.com", submittedAt: new Date().toISOString() }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!upstream.ok) throw new Error(`Upstream responded ${upstream.status}`);
    return NextResponse.json({ ok: true, message: "You're on the list. Look out for the next KARTOZA Letter." });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        configured: true,
        message: "Our newsletter service didn't respond just now. Nothing was saved — please try again shortly.",
      },
      { status: 502 },
    );
  }
}

export function GET() {
  return NextResponse.json({ ok: false, message: "Use POST to subscribe." }, { status: 405 });
}
