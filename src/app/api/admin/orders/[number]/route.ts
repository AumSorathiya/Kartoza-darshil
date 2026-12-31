import { NextResponse, type NextRequest } from "next/server";
import { guardAdminApi, readJsonObject, serverError } from "@/lib/admin-api";
import { updateOrderStatus } from "@/lib/orders";

interface RouteContext {
  params: Promise<{ number: string }>;
}

/** PATCH /api/admin/orders/[number] — updates fulfilment and payment status. */
export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const denied = await guardAdminApi(request, { mutation: true });
  if (denied) return denied;

  const { number } = await params;
  const body = await readJsonObject(request);
  if (!body) return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });

  try {
    const result = await updateOrderStatus(decodeURIComponent(number), body);
    if (!result.ok) {
      return NextResponse.json({ ok: false, message: result.message }, { status: result.status });
    }
    return NextResponse.json({ ok: true, order: result.order });
  } catch (error) {
    return serverError(`update order ${number}`, error);
  }
}
