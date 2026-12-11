import type { Metadata } from "next";
import { Suspense } from "react";
import { AthMovilCheckout } from "@/components/AthMovilCheckout";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Pay with ATH Móvil",
  robots: { index: false, follow: false },
};

export default function AthMovilPage() {
  return (
    <>
      <PageHeader title="Pay with ATH Móvil" script="Paga con ATH Móvil">
        <p>Enter your details and approve the payment in the ATH Móvil app on your phone.</p>
      </PageHeader>
      <section className="section">
        <div className="container">
          <Suspense fallback={<p className="muted">Loading…</p>}>
            <AthMovilCheckout />
          </Suspense>
        </div>
      </section>
    </>
  );
}
