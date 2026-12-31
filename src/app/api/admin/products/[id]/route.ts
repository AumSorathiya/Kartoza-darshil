import { NextResponse, type NextRequest } from "next/server";
import { guardAdminApi, readJsonObject, serverError } from "@/lib/admin-api";
import { deleteProductById, updateProductFromInput } from "@/lib/product-store";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/** PUT /api/admin/products/[id] — updates an existing product. */
export async function PUT(request: NextRequest, { params }: RouteContext) {
  const denied = await guardAdminApi(request, { mutation: true });
  if (denied) return denied;

  const { id } = await params;
  const body = await readJsonObject(request);
  if (!body) return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });

  try {
    const result = await updateProductFromInput(id, body);
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, message: result.message, errors: result.errors ?? {} },
        { status: result.status },
      );
    }
    return NextResponse.json({ ok: true, product: result.product });
  } catch (error) {
    return serverError(`update product ${id}`, error);
  }
}

/** DELETE /api/admin/products/[id] — permanently removes a product. */
export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const denied = await guardAdminApi(request, { mutation: true });
  if (denied) return denied;

  const { id } = await params;
  try {
    const deleted = await deleteProductById(id);
    if (!deleted) {
      return NextResponse.json({ ok: false, message: "That product no longer exists." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError(`delete product ${id}`, error);
  }
}
