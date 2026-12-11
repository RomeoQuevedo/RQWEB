import { NextResponse, type NextRequest } from "next/server";
import { athConfig, createPayment, sealTicket } from "@/lib/server/athmovil";
import { allowAttempt, clientKey, parseCustomer, type AthTicket } from "@/lib/server/athOrder";
import { eventLabel, priceCart } from "@/lib/server/cart";
import { ATHM_MAX_CENTS, ATHM_MIN_CENTS, ATHM_TIMEOUT_SECONDS } from "@/lib/shop";

/** Starts an ATH Móvil payment. The buyer then approves it in the ATH Móvil app on their phone. */
export async function POST(req: NextRequest) {
  const config = athConfig();
  if (!config) {
    return NextResponse.json({ error: "ATH Móvil payments aren't set up yet. Please try again soon." }, { status: 501 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const priced = await priceCart(body);
  if (!priced.ok) return NextResponse.json({ error: priced.error }, { status: 400 });
  const cart = priced.cart;

  const parsed = parseCustomer((body as { customer?: unknown }).customer, cart.fulfillment === "ship");
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const customer = parsed.customer;

  if (cart.total < ATHM_MIN_CENTS || cart.total > ATHM_MAX_CENTS) {
    return NextResponse.json({ error: "ATH Móvil payments must be between $1.00 and $1,500.00." }, { status: 400 });
  }
  if (!allowAttempt(clientKey(req))) {
    return NextResponse.json({ error: "Too many payment attempts. Please wait a few minutes." }, { status: 429 });
  }

  const a = customer.address;
  const order: AthTicket["order"] = {
    customer: { name: customer.name, email: customer.email, phone: customer.phone },
    lines: cart.lines.map((l) => ({
      productId: l.product.id,
      slug: l.product.slug,
      name: l.product.name,
      ...(l.size ? { size: l.size } : {}),
      qty: l.qty,
      unitPrice: l.product.price,
    })),
    subtotal: cart.subtotal,
    shipping: cart.shipping,
    total: cart.total,
    delivery:
      cart.fulfillment === "pickup" && cart.pickupEvent
        ? { kind: "pickup", event: eventLabel(cart.pickupEvent) }
        : {
            kind: "ship",
            address: [
              customer.name,
              a?.line1 ?? "",
              ...(a?.line2 ? [a.line2] : []),
              `${a?.city ?? ""}${a?.state ? `, ${a.state}` : ""} ${a?.zip ?? ""}`.trim(),
              a?.country === "US" ? "United States" : "Puerto Rico",
            ],
          },
  };

  try {
    const payment = await createPayment({
      publicToken: config.publicToken,
      phoneNumber: customer.phone,
      totalCents: cart.total,
      // Shipping is sent as its own item, so ATH's subtotal is the whole amount (no tax)
      subtotalCents: cart.total,
      timeoutSeconds: ATHM_TIMEOUT_SECONDS,
      metadata1: customer.name,
      metadata2: `${cart.fulfillment === "ship" ? "Ship" : "Pickup"} ${customer.phone}`,
      items: [
        ...cart.lines.map((l) => ({
          name: l.product.name.slice(0, 60),
          description: (l.size ? `Size ${l.size}` : l.product.category).slice(0, 60),
          quantity: String(l.qty),
          price: (l.product.price / 100).toFixed(2),
        })),
        ...(cart.shipping > 0
          ? [{ name: "Shipping", description: "Flat rate", quantity: "1", price: (cart.shipping / 100).toFixed(2) }]
          : []),
      ],
    });
    const ticket = sealTicket<AthTicket>(config.privateToken, { ...payment, order });
    return NextResponse.json({ ticket, total: cart.total, timeoutSeconds: ATHM_TIMEOUT_SECONDS });
  } catch (err) {
    console.error("[athmovil] start failed:", err);
    return NextResponse.json(
      { error: "Couldn't start the ATH Móvil payment. Check the phone number and try again." },
      { status: 502 },
    );
  }
}
