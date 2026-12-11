import { NextResponse, type NextRequest } from "next/server";
import { guardAdminRequest } from "@/lib/server/adminGuard";
import { ORDER_STATUSES, updateOrder, type OrderStatus } from "@/lib/server/orderStore";

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const blocked = await guardAdminRequest(req, { mutating: true });
  if (blocked) return blocked;
  const { id } = await params;

  const body = (await req.json().catch(() => ({}))) as { status?: unknown; tracking?: unknown; note?: unknown };
  const status = ORDER_STATUSES.find((s) => s.value === body.status)?.value as OrderStatus | undefined;
  if (body.status !== undefined && !status) return NextResponse.json({ error: "Unknown status." }, { status: 400 });

  const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : undefined);
  const order = await updateOrder(id, { status, tracking: text(body.tracking, 80), note: text(body.note, 1000) });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  return NextResponse.json({ order });
}
