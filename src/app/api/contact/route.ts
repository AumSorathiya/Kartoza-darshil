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
 * Contact form endpoint.
 *
 * Without CONTACT_WEBHOOK_URL this returns HTTP 503 with `configured: false`;
 * the form then tells the visitor clearly that nothing was sent or stored.
 * With a webhook configured, the message is forwarded server-side (to a form
 * service, helpdesk or CRM) and success is only reported on a 2xx response.
 */
export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const record = (payload ?? {}) as Record<string, unknown>;
  const text = (key: string, max: number) =>
    typeof record[key] === "string" ? (record[key] as string).trim().slice(0, max) : "";

  const name = text("name", 100);
  const email = text("email", 254);
  const orderNumber = text("orderNumber", 40);
  const topic = text("topic", 60) || "General question";
  const message = text("message", 4000);

  if (name.length < 2) {
    return NextResponse.json({ ok: false, message: "Please tell us your name." }, { status: 400 });
  }
  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ ok: false, message: "Please provide a valid email address." }, { status: 400 });
  }
  if (message.length < 10) {
    return NextResponse.json({ ok: false, message: "Please add a little more detail to your message." }, { status: 400 });
  }

  const webhook = process.env.CONTACT_WEBHOOK_URL;
  if (!isHttpUrl(webhook)) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        message:
          "Our contact form isn't connected to an inbox yet, so your message was not sent or stored. Please check back soon.",
      },
      { status: 503 },
    );
  }

  try {
    const upstream = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ name, email, orderNumber, topic, message, source: "kartoza.com", submittedAt: new Date().toISOString() }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!upstream.ok) throw new Error(`Upstream responded ${upstream.status}`);
    return NextResponse.json({
      ok: true,
      message: "Thanks — your message has been received. We aim to reply to every message within two business days.",
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        configured: true,
        message: "Our contact service didn't respond just now. Your message was not sent — please try again shortly.",
      },
      { status: 502 },
    );
  }
}

export function GET() {
  return NextResponse.json({ ok: false, message: "Use POST to send a message." }, { status: 405 });
}
