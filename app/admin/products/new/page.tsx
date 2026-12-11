import Link from "next/link";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/server/adminSession";

export default async function NewProductPage() {
  await requireAdmin("/admin/products/new");
  return (
    <section className="section" style={{ paddingTop: "clamp(32px, 5vw, 56px)" }}>
      <div className="container">
        <nav aria-label="Breadcrumb">
          <ol className="breadcrumbs">
            <li>
              <Link href="/admin/products">Products</Link>
            </li>
            <li aria-current="page">New product</li>
          </ol>
        </nav>
        <h1 className="admin-heading" style={{ marginBottom: 32 }}>
          New product
        </h1>
        <ProductForm />
      </div>
    </section>
  );
}
