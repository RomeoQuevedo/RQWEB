import Link from "next/link";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";
import { ProductArt } from "@/components/ProductArt";
import { formatPrice } from "@/lib/format";
import { isSoldOut } from "@/lib/productTypes";
import { requireAdmin } from "@/lib/server/adminSession";
import { readProducts } from "@/lib/server/productStore";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  await requireAdmin("/admin/products");
  const [products, { saved, deleted }] = await Promise.all([readProducts(), searchParams]);

  return (
    <section className="section" style={{ paddingTop: "clamp(32px, 5vw, 56px)" }}>
      <div className="container">
        <div className="section-title">
          <div>
            <h1 className="admin-heading">Products</h1>
            <p>
              {products.length} product{products.length === 1 ? "" : "s"} in the store. Changes show on the store right
              away. Stock counts are on the Inventory page.
            </p>
          </div>
          <Link href="/admin/products/new" className="btn btn--pink">
            Add product
          </Link>
        </div>

        <div role="status" aria-live="polite">
          {saved && <p className="notice notice--success admin-flash">Saved “{saved}”.</p>}
          {deleted && <p className="notice notice--success admin-flash">Deleted “{deleted}”.</p>}
        </div>

        {products.length === 0 ? (
          <div className="empty-state">
            <p className="muted">No products yet.</p>
            <Link href="/admin/products/new" className="btn btn--sand">
              Add your first product
            </Link>
          </div>
        ) : (
          <ul className="admin-list">
            {products.map((p) => (
              <li key={p.id} className="admin-row">
                <Link href={`/admin/products/${p.id}`} className="admin-row__thumb" tabIndex={-1} aria-hidden="true">
                  <ProductArt product={p} sizes="72px" />
                </Link>
                <div className="admin-row__main">
                  <Link href={`/admin/products/${p.id}`} className="admin-row__name">
                    {p.name}
                  </Link>
                  <span className="admin-row__meta">
                    {p.category} · /store/{p.slug}
                  </span>
                  <span className="admin-row__tags">
                    {p.featured && <span className="tag tag--gold">Featured</span>}
                    {p.badge && <span className="tag">{p.badge}</span>}
                    {!p.image && <span className="tag tag--muted">No photo</span>}
                    {isSoldOut(p) && <span className="tag tag--danger">Sold out</span>}
                  </span>
                </div>
                <span className="price admin-row__price">{formatPrice(p.price)}</span>
                <div className="admin-row__actions">
                  <Link href={`/admin/products/${p.id}`} className="btn btn--sand btn--sm">
                    Edit<span className="visually-hidden"> {p.name}</span>
                  </Link>
                  <DeleteProductButton id={p.id} name={p.name} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
