import type { Metadata } from "next";
import { CartView } from "@/components/CartView";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Cart",
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return (
    <>
      <PageHeader title="Your cart" script="Tu carrito" />
      <section className="section">
        <div className="container">
          <CartView />
        </div>
      </section>
    </>
  );
}
