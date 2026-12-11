import type { Metadata } from "next";
import Link from "next/link";
import { ClearCart } from "@/components/ClearCart";

export const metadata: Metadata = {
  title: "Order confirmed",
  robots: { index: false, follow: false },
};

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ method?: string; ref?: string }>;
}) {
  const { method, ref } = await searchParams;
  const athReference = method === "athmovil" && ref ? ref.replace(/[^\w-]/g, "").slice(0, 40) : null;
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
      {athReference && (
        <p className="muted">
          ATH Móvil reference: <strong>{athReference}</strong>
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
