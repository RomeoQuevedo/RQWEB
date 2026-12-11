import { NextResponse, type NextRequest } from "next/server";
import { validateProductInput } from "@/lib/productValidation";
import { guardAdminRequest } from "@/lib/server/adminGuard";
import { deleteProduct, readProducts, updateProduct } from "@/lib/server/productStore";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, { params }: Ctx) {
  const blocked = await guardAdminRequest(req, { mutating: true });
  if (blocked) return blocked;
  const { id } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const result = validateProductInput(body, { existing: await readProducts(), selfId: id });
  if (!result.ok) {
    return NextResponse.json({ error: "Please fix the highlighted fields.", errors: result.errors }, { status: 400 });
  }

  const product = await updateProduct(id, result.product);
  if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  return NextResponse.json({ product });
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const blocked = await guardAdminRequest(req, { mutating: true });
  if (blocked) return blocked;
  const { id } = await params;

  const deleted = await deleteProduct(id);
  if (!deleted) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
