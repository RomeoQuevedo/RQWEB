import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderEditor } from "@/components/admin/OrderEditor";
import { formatPrice } from "@/lib/format";
import { requireAdmin } from "@/lib/server/adminSession";
import { getOrder } from "@/lib/server/orderStore";

const dateFmt = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Puerto_Rico",
});

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdmin(`/admin/orders/${id}`);
  const order = await getOrder(id);
  if (!order) notFound();

  return (
    <section className="section" style={{ paddingTop: "clamp(32px, 5vw, 56px)" }}>
      <div className="container">
        <nav aria-label="Breadcrumb">
          <ol className="breadcrumbs">
            <li>
              <Link href="/admin">Orders</Link>
            </li>
            <li aria-current="page">{order.id}</li>
          </ol>
        </nav>
        <h1 className="admin-heading" style={{ marginBottom: 8 }}>
          Order {order.id}
        </h1>
        <p className="muted" style={{ marginBottom: 32 }}>
          {dateFmt.format(new Date(order.createdAt))} (Puerto Rico time) · Paid with{" "}
          {order.method === "athmovil" ? "ATH Móvil" : "card (Stripe)"} · ref. {order.paymentRef}
        </p>

        <div className="admin-form">
          <div className="admin-form__fields">
            <div className="admin-fieldset">
              <h2 className="admin-subheading">Items</h2>
              <ul className="order-lines">
                {order.lines.map((l, i) => (
                  <li key={i}>
                    <span>
                      {l.qty} × {l.slug ? <Link href={`/store/${l.slug}`}>{l.name}</Link> : l.name}
                      {l.size ? ` · Size ${l.size}` : ""}
                    </span>
                    <span>{formatPrice(l.unitPrice * l.qty)}</span>
                  </li>
                ))}
              </ul>
              <div className="order-totals">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
                <span>Shipping</span>
                <span>{order.shipping === 0 ? "Free" : formatPrice(order.shipping)}</span>
                <strong>Total paid</strong>
                <strong>{formatPrice(order.total)}</strong>
              </div>
            </div>

            <div className="admin-fieldset">
              <h2 className="admin-subheading">{order.delivery.kind === "ship" ? "Ship to" : "Pickup at event"}</h2>
              {order.delivery.kind === "ship" ? (
                <address className="order-address">
                  {order.delivery.address.map((line, i) => (
                    <span key={i}>{line}</span>
                  ))}
                </address>
              ) : (
                <p>{order.delivery.event}</p>
              )}
            </div>

            <div className="admin-fieldset">
              <h2 className="admin-subheading">Buyer</h2>
              <p className="order-address">
                <span>{order.customer.name}</span>
                {order.customer.email && (
                  <a href={`mailto:${order.customer.email}?subject=${encodeURIComponent(`Your order ${order.id}`)}`}>
                    {order.customer.email}
                  </a>
                )}
                {order.customer.phone && <a href={`tel:${order.customer.phone}`}>{order.customer.phone}</a>}
              </p>
            </div>
          </div>

          <div className="admin-form__side">
            <OrderEditor
              id={order.id}
              status={order.status}
              tracking={order.tracking ?? ""}
              note={order.note ?? ""}
              shipping={order.delivery.kind === "ship"}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
