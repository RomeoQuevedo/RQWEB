import { NextResponse, type NextRequest } from "next/server";
import { athConfig, authorizePayment, findPayment, openTicket } from "@/lib/server/athmovil";
import type { AthTicket } from "@/lib/server/athOrder";
import { sendOrderEmails } from "@/lib/server/orderEmail";
import { recordOrder } from "@/lib/server/orderStore";

// Payments this server process is charging right now, so two quick polls never authorize twice.
const authorizing = new Map<string, ReturnType<typeof authorizePayment>>();

/**
 * Polled by the ATH Móvil checkout page. When the buyer approves the payment in the app (CONFIRM),
 * the server completes it (/authorization), saves the order and emails it.
 */
export async function POST(req: NextRequest) {
  const config = athConfig();
  if (!config) return NextResponse.json({ error: "ATH Móvil isn't set up." }, { status: 501 });

  const body = (await req.json().catch(() => ({}))) as { ticket?: unknown };
  const ticket = openTicket<AthTicket>(config.privateToken, body.ticket);
  if (!ticket) return NextResponse.json({ status: "EXPIRED" });

  try {
    let { status, referenceNumber } = await findPayment(config.publicToken, ticket.ecommerceId, ticket.authToken);

    if (status === "CONFIRM") {
      let pending = authorizing.get(ticket.ecommerceId);
      if (!pending) {
        pending = authorizePayment(ticket.authToken);
        authorizing.set(ticket.ecommerceId, pending);
      }
      const result = await pending;
      status = result.status ?? "COMPLETED";
      referenceNumber = result.referenceNumber ?? referenceNumber;
    }

    let orderId: string | undefined;
    if (status === "COMPLETED") {
      const { order, created } = await recordOrder({
        ...ticket.order,
        key: `athm:${ticket.ecommerceId}`,
        method: "athmovil",
        paymentRef: referenceNumber ?? ticket.ecommerceId,
      });
      orderId = order.id;
      if (created) await sendOrderEmails(order);
    }

    return NextResponse.json({ status: status ?? "OPEN", ...(orderId ? { reference: orderId } : {}) });
  } catch (err) {
    authorizing.delete(ticket.ecommerceId);
    console.error("[athmovil] status check failed:", err);
    return NextResponse.json({ status: "UNKNOWN" });
  }
}
