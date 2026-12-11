import { type NextRequest } from "next/server";
import { guardAdminRequest } from "@/lib/server/adminGuard";
import { readOrders } from "@/lib/server/orderStore";

export const dynamic = "force-dynamic";

/** Quote a CSV cell; a leading = + - @ is neutralized so spreadsheets don't run it as a formula. */
function cell(v: unknown): string {
  let s = v === undefined || v === null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

/** All orders as a spreadsheet (one row per order). */
export async function GET(req: NextRequest) {
  const blocked = await guardAdminRequest(req, { mutating: false });
  if (blocked) return blocked;

  const header = ["Order", "Date (UTC)", "Status", "Payment", "Payment ref", "Name", "Email", "Phone", "Items",
    "Subtotal", "Shipping", "Total", "Delivery", "Address / event", "Tracking", "Note"];
  const rows = (await readOrders()).map((o) => [
    o.id,
    o.createdAt,
    o.status,
    o.method === "athmovil" ? "ATH Móvil" : "Card",
    o.paymentRef,
    o.customer.name,
    o.customer.email,
    o.customer.phone,
    o.lines.map((l) => `${l.qty} x ${l.name}${l.size ? ` (${l.size})` : ""}`).join("; "),
    (o.subtotal / 100).toFixed(2),
    (o.shipping / 100).toFixed(2),
    (o.total / 100).toFixed(2),
    o.delivery.kind === "ship" ? "Ship" : "Pickup",
    o.delivery.kind === "ship" ? o.delivery.address.join(", ") : o.delivery.event,
    o.tracking,
    o.note,
  ]);
  const csv = "﻿" + [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="orders-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
