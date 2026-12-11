import { NextResponse, type NextRequest } from "next/server";
import { recordStripeSession, stripeClient } from "@/lib/server/stripeOrders";

/**
 * Stripe webhook: saves card orders as soon as they're paid, even if the buyer closes the tab before
 * returning to the site. Point a Stripe webhook at https://<your-domain>/api/stripe/webhook with the
 * events checkout.session.completed and checkout.session.async_payment_succeeded, and put its signing
 * secret in STRIPE_WEBHOOK_SECRET.
 */
export async function POST(req: NextRequest) {
  const stripe = stripeClient();
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!stripe || !secret) return NextResponse.json({ error: "Not configured" }, { status: 501 });

  const signature = req.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  let event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    try {
      await recordStripeSession(stripe, event.data.object.id);
    } catch (err) {
      console.error("[stripe] Couldn't save order from webhook:", err);
      // A non-2xx answer makes Stripe retry later
      return NextResponse.json({ error: "Couldn't save order" }, { status: 500 });
    }
  }
  return NextResponse.json({ received: true });
}
