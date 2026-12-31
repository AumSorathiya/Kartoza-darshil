import { NextResponse, type NextRequest } from "next/server";
import { createOrder } from "@/lib/orders";

/**
 * POST /api/orders — places a cash-on-delivery order.
 *
 * Only product IDs, option selections and quantities are accepted from the
 * client. Prices, shipping and totals are recalculated from the live catalogue
 * by `createOrder`, which also validates stock and clamps quantities.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  try {
    const result = await createOrder(body);
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, message: result.message, errors: result.errors ?? {} },
        { status: result.status },
      );
    }
    return NextResponse.json(
      {
        ok: true,
        order: {
          orderNumber: result.order.orderNumber,
          totalCents: result.order.totalCents,
          status: result.order.status,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[orders] create order failed:", error);
    return NextResponse.json(
      { ok: false, message: "We couldn't place your order just now. Please try again." },
      { status: 500 },
    );
  }
}
