import { NextResponse, type NextRequest } from "next/server";
import { athConfig, cancelPayment, openTicket } from "@/lib/server/athmovil";
import type { AthTicket } from "@/lib/server/athOrder";

/** Cancels an ATH Móvil payment the buyer hasn't approved yet. */
export async function POST(req: NextRequest) {
  const config = athConfig();
  if (!config) return NextResponse.json({ ok: false }, { status: 501 });
  const body = (await req.json().catch(() => ({}))) as { ticket?: unknown };
  const ticket = openTicket<AthTicket>(config.privateToken, body.ticket);
  if (!ticket) return NextResponse.json({ ok: true });
  try {
    await cancelPayment(config.publicToken, ticket.ecommerceId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[athmovil] cancel failed:", err);
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
