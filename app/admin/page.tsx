import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { requireAdmin } from "@/lib/server/adminSession";
import { ORDER_STATUSES, readOrders, type OrderStatus } from "@/lib/server/orderStore";

const dateFmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/Puerto_Rico",
});

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin("/admin");
  const { status } = await searchParams;
  const all = await readOrders();
  const filter = ORDER_STATUSES.find((s) => s.value === status)?.value;
  const orders = filter ? all.filter((o) => o.status === filter) : all;

  const count = (s: OrderStatus) => all.filter((o) => o.status === s).length;
  const sales = all.filter((o) => o.status !== "canceled").reduce((sum, o) => sum + o.total, 0);

  return (
    <section className="section" style={{ paddingTop: "clamp(32px, 5vw, 56px)" }}>
      <div className="container">
        <div className="section-title">
          <div>
            <h1 className="admin-heading">Orders</h1>
            <p>
              {count("new")} to fulfill · {all.length} total · {formatPrice(sales)} in sales
            </p>
          </div>
          <a href="/api/admin/orders/export" className="btn btn--sand" download>
            Download CSV
          </a>
        </div>

        <nav className="admin-filters" aria-label="Filter orders">
          <Link href="/admin" aria-current={!filter ? "page" : undefined}>
            All ({all.length})
          </Link>
          {ORDER_STATUSES.map((s) => (
            <Link key={s.value} href={`/admin?status=${s.value}`} aria-current={filter === s.value ? "page" : undefined}>
              {s.label} ({count(s.value)})
            </Link>
          ))}
        </nav>

        {orders.length === 0 ? (
          <p className="muted">{all.length === 0 ? "No orders yet. Paid orders show up here automatically." : "No orders here."}</p>
        ) : (
          <ul className="admin-list">
            {orders.map((o) => {
              const units = o.lines.reduce((n, l) => n + l.qty, 0);
              return (
                <li key={o.id} className="admin-row admin-row--order">
                  <div className="admin-row__main">
                    <Link href={`/admin/orders/${o.id}`} className="admin-row__name">
                      {o.id} · {o.customer.name || "No name"}
                    </Link>
                    <span className="admin-row__meta">
                      {dateFmt.format(new Date(o.createdAt))} · {units} item{units === 1 ? "" : "s"} ·{" "}
                      {o.method === "athmovil" ? "ATH Móvil" : "Card"} ·{" "}
                      {o.delivery.kind === "ship" ? "Ship" : "Event pickup"}
                    </span>
                  </div>
                  <span className={`tag status status--${o.status}`}>
                    {ORDER_STATUSES.find((s) => s.value === o.status)?.label}
                  </span>
                  <span className="price admin-row__price">{formatPrice(o.total)}</span>
                  <div className="admin-row__actions">
                    <Link href={`/admin/orders/${o.id}`} className="btn btn--sand btn--sm">
                      Open<span className="visually-hidden"> order {o.id}</span>
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
