import { NextResponse, type NextRequest } from "next/server";
import Stripe from "stripe";
import { eventLabel, priceCart } from "@/lib/server/cart";
import { SHIPPING_COUNTRIES } from "@/lib/shop";

/**
 * Creates a Stripe Checkout Session (card, Apple Pay, Google Pay…) from the cart.
 * Prices and shipping are recalculated on the server; the browser only sends slugs, sizes, quantities
 * and the shipping/pickup choice.
 */
export async function POST(req: NextRequest) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json(
      { error: "Card payments aren't set up yet. Please try again soon." },
      { status: 501 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const priced = await priceCart(body);
  if (!priced.ok) return NextResponse.json({ error: priced.error }, { status: 400 });
  const { lines, shipping, fulfillment, pickupEvent } = priced.cart;

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = lines.map((l) => ({
    quantity: l.qty,
    price_data: {
      currency: "usd",
      unit_amount: l.product.price,
      product_data: {
        name: l.size ? `${l.product.name} — Size ${l.size}` : l.product.name,
        description: l.product.description.slice(0, 500),
        metadata: { product_id: l.product.id, slug: l.product.slug, ...(l.size ? { size: l.size } : {}) },
      },
    },
  }));

  const shippingName =
    fulfillment === "pickup" && pickupEvent
      ? `Free pickup: ${eventLabel(pickupEvent)}`.slice(0, 100)
      : shipping === 0
        ? "Free shipping"
        : "Standard shipping";

  const origin = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || req.nextUrl.origin;
  const stripe = new Stripe(secretKey);

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cart`,
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: shippingName,
            fixed_amount: { amount: shipping, currency: "usd" },
          },
        },
      ],
      ...(fulfillment === "ship"
        ? { shipping_address_collection: { allowed_countries: [...SHIPPING_COUNTRIES] } }
        : {}),
      phone_number_collection: { enabled: true },
      billing_address_collection: "auto",
      allow_promotion_codes: true,
      metadata: {
        fulfillment,
        ...(pickupEvent ? { pickup_event: eventLabel(pickupEvent).slice(0, 500) } : {}),
      },
    });

    if (!session.url) throw new Error("Stripe did not return a checkout URL");
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[checkout] Stripe error:", err);
    return NextResponse.json({ error: "Couldn't start checkout. Please try again." }, { status: 502 });
  }
}
