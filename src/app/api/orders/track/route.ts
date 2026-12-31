import { NextResponse, type NextRequest } from "next/server";
import { findOrderForTracking } from "@/lib/orders";

/**
 * POST /api/orders/track — looks up an order by order number + email.
 * Returns a reduced view of the order so the endpoint can't be used to harvest
 * full customer addresses.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }
  const source = body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : {};
  const orderNumber = typeof source.orderNumber === "string" ? source.orderNumber : "";
  const email = typeof source.email === "string" ? source.email : "";

  if (!orderNumber.trim() || !email.trim()) {
    return NextResponse.json(
      { ok: false, message: "Enter both your order number and the email used at checkout." },
      { status: 400 },
    );
  }

  try {
    const order = await findOrderForTracking(orderNumber, email);
    if (!order) {
      return NextResponse.json(
        { ok: false, message: "We couldn't find an order with that number and email. Check both and try again." },
        { status: 404 },
      );
    }
    return NextResponse.json({
      ok: true,
      order: {
        orderNumber: order.orderNumber,
        status: order.status,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        subtotalCents: order.subtotalCents,
        shippingCents: order.shippingCents,
        totalCents: order.totalCents,
        items: order.items.map((item) => ({
          productId: item.productId,
          name: item.name,
          slug: item.slug,
          options: item.options,
          quantity: item.quantity,
          lineTotalCents: item.lineTotalCents,
        })),
        customer: {
          firstName: order.customer.firstName,
          city: order.customer.city,
          state: order.customer.state,
        },
      },
    });
  } catch (error) {
    console.error("[orders/track] lookup failed:", error);
    return NextResponse.json(
      { ok: false, message: "We couldn't look up that order just now. Please try again." },
      { status: 500 },
    );
  }
}
