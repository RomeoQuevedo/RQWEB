import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { StoreGrid } from "@/components/StoreGrid";
import { getProducts } from "@/lib/products";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Store",
  description: `Official ${site.name} merch — apparel, accessories, collectibles and signed items.`,
  alternates: { canonical: "/store" },
  openGraph: { title: `Store · ${site.name}`, url: "/store" },
};

export default async function StorePage() {
  const products = await getProducts();
  return (
    <>
      <PageHeader title="Official store" script="Tienda oficial">
        <p>Apparel, accessories, collectibles and signed pieces, named for the streets of La Habana and Miami.</p>
      </PageHeader>
      <section className="section">
        <div className="container">
          <StoreGrid products={products} />
        </div>
      </section>
    </>
  );
}
