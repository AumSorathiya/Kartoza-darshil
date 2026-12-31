import { NextResponse, type NextRequest } from "next/server";
import { guardAdminApi, readJsonObject, serverError } from "@/lib/admin-api";
import { createProductFromInput, getAllProductsForAdmin } from "@/lib/product-store";

/** GET /api/admin/products — full catalogue including drafts (admin only). */
export async function GET(request: NextRequest) {
  const denied = await guardAdminApi(request);
  if (denied) return denied;
  try {
    const products = await getAllProductsForAdmin();
    return NextResponse.json({ ok: true, products });
  } catch (error) {
    return serverError("list products", error);
  }
}

/** POST /api/admin/products — creates a product from the admin form payload. */
export async function POST(request: NextRequest) {
  const denied = await guardAdminApi(request, { mutation: true });
  if (denied) return denied;

  const body = await readJsonObject(request);
  if (!body) return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });

  try {
    const result = await createProductFromInput(body);
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, message: result.message, errors: result.errors ?? {} },
        { status: result.status },
      );
    }
    return NextResponse.json({ ok: true, product: result.product }, { status: 201 });
  } catch (error) {
    return serverError("create product", error);
  }
}
