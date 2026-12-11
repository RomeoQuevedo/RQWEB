import { InventoryEditor } from "@/components/admin/InventoryEditor";
import { requireAdmin } from "@/lib/server/adminSession";
import { readProducts } from "@/lib/server/productStore";

export default async function AdminInventoryPage() {
  await requireAdmin("/admin/inventory");
  const products = await readProducts();

  return (
    <section className="section" style={{ paddingTop: "clamp(32px, 5vw, 56px)" }}>
      <div className="container">
        <h1 className="admin-heading">Inventory</h1>
        <p className="muted" style={{ marginBottom: 24, maxWidth: "70ch" }}>
          Units in stock for each product and size. Paid orders take units out automatically, and a size at 0 shows as
          sold out in the store. Leave a box empty to not track that size (always available).
        </p>
        <InventoryEditor
          products={products.map((p) => ({
            id: p.id,
            name: p.name,
            keys: p.sizes?.length ? p.sizes : ["one"],
            inventory: p.inventory ?? {},
          }))}
        />
      </div>
    </section>
  );
}
