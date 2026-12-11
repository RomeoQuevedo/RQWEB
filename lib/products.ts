// Store catalog (server-only). Products live in the data store (lib/server/dataStore.ts) and are
// managed from the admin panel at /admin. Also the source of truth for server-side price checks.

import "server-only";
import { readProducts } from "@/lib/server/productStore";
import type { Product } from "./productTypes";

export { categories, isSoldOut, productIcons, sizeOptions, stockFor } from "./productTypes";
export type { Category, Product, ProductIcon } from "./productTypes";

export function getProducts(): Promise<Product[]> {
  return readProducts();
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  return (await readProducts()).find((p) => p.slug === slug);
}

export async function getFeaturedProducts(limit = 4): Promise<Product[]> {
  return (await readProducts()).filter((p) => p.featured).slice(0, limit);
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const products = await readProducts();
  const sameCategory = products.filter((p) => p.category === product.category && p.id !== product.id);
  const others = products.filter((p) => p.category !== product.category);
  return [...sameCategory, ...others].slice(0, limit);
}
