// Store catalog. The products themselves live in data/products.json and are managed
// from the admin panel at /admin (local development only). This module is also the
// source of truth for server-side price validation in app/api/checkout/route.ts.

import data from "@/data/products.json";
import type { Product } from "./productTypes";

export { categories, productIcons, sizeOptions } from "./productTypes";
export type { Category, Product, ProductIcon } from "./productTypes";

export const products = data as Product[];

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getFeaturedProducts(limit = 4): Product[] {
  return products.filter((p) => p.featured).slice(0, limit);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const sameCategory = products.filter((p) => p.category === product.category && p.id !== product.id);
  const others = products.filter((p) => p.category !== product.category);
  return [...sameCategory, ...others].slice(0, limit);
}
