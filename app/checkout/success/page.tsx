import type { Metadata } from "next";
import Link from "next/link";
import { ClearCart } from "@/components/ClearCart";
import { recordStripeSession, stripeClient } from "@/lib/server/stripeOrders";

export const metadata: Metadata = {
  title: "Order confirmed",
  robots: { index: false, follow: false },
};

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ method?: string; ref?: string; session_id?: string }>;
}) {
  const { method, ref, session_id } = await searchParams;
  let orderNumber = method === "athmovil" && ref ? ref.replace(/[^\w-]/g, "").slice(0, 40) : null;

  // Card payments: save the order now in case the Stripe webhook hasn't (it's a no-op if it has)
  const stripe = stripeClient();
  if (stripe && session_id && /^cs_[A-Za-z0-9_]+$/.test(session_id)) {
    try {
      orderNumber = (await recordStripeSession(stripe, session_id))?.id ?? orderNumber;
    } catch (err) {
      console.error("[stripe] Couldn't save order from the thank-you page:", err);
    }
  }
  return (
    <div className="container center-page">
      <ClearCart />
      <span className="script neon-pink" lang="es">
        ¡Gracias!
      </span>
      <h1>Order confirmed</h1>
      <p>
        Thanks for supporting Romeo. A receipt is on its way to your email. We&apos;ll send tracking details when your
        order ships, or bring the receipt to the event if you chose pickup.
      </p>
      {orderNumber && (
        <p className="muted">
          Order number: <strong>{orderNumber}</strong>
        </p>
      )}
      <div className="btn-row">
        <Link href="/store" className="btn btn--pink">
          Keep shopping
        </Link>
        <Link href="/events" className="btn btn--sand">
          See upcoming events
        </Link>
      </div>
    </div>
  );
}
