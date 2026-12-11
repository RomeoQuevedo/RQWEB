import Stripe from "stripe";
import { sendOrderEmails } from "./orderEmail";
import { recordOrder, type Delivery, type Order, type OrderLine } from "./orderStore";

export function stripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  return key ? new Stripe(key) : null;
}

/**
 * Saves a paid Stripe Checkout session as a store order (once), takes the items out of stock and
 * emails it. Called by the Stripe webhook and, as a backup, by the thank-you page.
 */
export async function recordStripeSession(stripe: Stripe, sessionId: string): Promise<Order | null> {
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.payment_status !== "paid") return null;

  const items = await stripe.checkout.sessions.listLineItems(sessionId, {
    limit: 100,
    expand: ["data.price.product"],
  });
  const lines: OrderLine[] = items.data.map((li) => {
    const product = li.price?.product;
    const meta = product && typeof product === "object" && !("deleted" in product && product.deleted) ? product.metadata : {};
    return {
      productId: meta.product_id ?? "",
      slug: meta.slug ?? "",
      name: (li.description ?? "Item").replace(/ — Size .+$/, ""),
      ...(meta.size ? { size: meta.size } : {}),
      qty: li.quantity ?? 1,
      unitPrice: li.price?.unit_amount ?? Math.round(li.amount_total / (li.quantity || 1)),
    };
  });

  const details = session.customer_details;
  const ship = session.collected_information?.shipping_details;
  const delivery: Delivery =
    session.metadata?.fulfillment === "pickup"
      ? { kind: "pickup", event: session.metadata.pickup_event ?? "Event pickup" }
      : {
          kind: "ship",
          address: [
            ship?.name ?? details?.name ?? "",
            ship?.address.line1 ?? "",
            ...(ship?.address.line2 ? [ship.address.line2] : []),
            [ship?.address.city, ship?.address.state, ship?.address.postal_code].filter(Boolean).join(", "),
            ship?.address.country === "PR" ? "Puerto Rico" : ship?.address.country === "US" ? "United States" : (ship?.address.country ?? ""),
          ].filter(Boolean),
        };

  const shipping = session.total_details?.amount_shipping ?? 0;
  const { order, created } = await recordOrder({
    key: `stripe:${session.id}`,
    method: "card",
    paymentRef: typeof session.payment_intent === "string" ? session.payment_intent : (session.payment_intent?.id ?? session.id),
    customer: { name: details?.name ?? "", email: details?.email ?? "", phone: details?.phone ?? "" },
    delivery,
    lines,
    subtotal: session.amount_subtotal ?? 0,
    shipping,
    total: session.amount_total ?? 0,
  });
  if (created) await sendOrderEmails(order);
  return order;
}
