import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/server/adminSession";
import { readProducts } from "@/lib/server/productStore";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdmin(`/admin/products/${id}`);
  const product = (await readProducts()).find((p) => p.id === id);
  if (!product) notFound();

  return (
    <section className="section" style={{ paddingTop: "clamp(32px, 5vw, 56px)" }}>
      <div className="container">
        <nav aria-label="Breadcrumb">
          <ol className="breadcrumbs">
            <li>
              <Link href="/admin/products">Products</Link>
            </li>
            <li aria-current="page">{product.name}</li>
          </ol>
        </nav>
        <h1 className="admin-heading" style={{ marginBottom: 32 }}>
          Edit product
        </h1>
        {/* key resets the form if you navigate between products */}
        <ProductForm key={product.id} product={product} />
      </div>
    </section>
  );
}
