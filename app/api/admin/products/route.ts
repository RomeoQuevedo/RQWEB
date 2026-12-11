import { NextResponse, type NextRequest } from "next/server";
import { validateProductInput } from "@/lib/productValidation";
import { guardAdminRequest } from "@/lib/server/adminGuard";
import { createProduct, readProducts } from "@/lib/server/productStore";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const blocked = await guardAdminRequest(req, { mutating: false });
  if (blocked) return blocked;
  return NextResponse.json({ products: await readProducts() });
}

export async function POST(req: NextRequest) {
  const blocked = await guardAdminRequest(req, { mutating: true });
  if (blocked) return blocked;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const result = validateProductInput(body, { existing: await readProducts() });
  if (!result.ok) {
    return NextResponse.json({ error: "Please fix the highlighted fields.", errors: result.errors }, { status: 400 });
  }

  const product = await createProduct(result.product);
  return NextResponse.json({ product }, { status: 201 });
}
