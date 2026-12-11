import { NextResponse, type NextRequest } from "next/server";
import { guardAdminRequest } from "@/lib/server/adminGuard";
import { readProducts, setInventory } from "@/lib/server/productStore";

export const dynamic = "force-dynamic";

/** Saves stock counts: { counts: { [productId]: { [size or "one"]: number | null } } } */
export async function PUT(req: NextRequest) {
  const blocked = await guardAdminRequest(req, { mutating: true });
  if (blocked) return blocked;

  const body = (await req.json().catch(() => ({}))) as { counts?: unknown };
  if (!body.counts || typeof body.counts !== "object") {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const products = await readProducts();
  const counts: Record<string, Record<string, number | null>> = {};
  for (const [id, change] of Object.entries(body.counts as Record<string, unknown>)) {
    const product = products.find((p) => p.id === id);
    if (!product || !change || typeof change !== "object") continue;
    const keys = product.sizes?.length ? product.sizes : ["one"];
    for (const [key, value] of Object.entries(change as Record<string, unknown>)) {
      if (!keys.includes(key)) continue;
      if (value !== null && !(typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 99999)) {
        return NextResponse.json({ error: `Invalid stock for ${product.name}.` }, { status: 400 });
      }
      (counts[id] ??= {})[key] = value as number | null;
    }
  }

  await setInventory(counts);
  return NextResponse.json({ ok: true });
}
