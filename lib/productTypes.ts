// Product types and fixed option lists. No data or Node APIs here, so it's safe to import anywhere.

export type Category = "Apparel" | "Accessories" | "Collectibles" | "Signed";

export const categories: Category[] = ["Apparel", "Accessories", "Collectibles", "Signed"];

export const productIcons = [
  "tee",
  "hoodie",
  "tank",
  "cap",
  "lanyard",
  "band",
  "ring",
  "pin",
  "photo",
  "poster",
] as const;

export type ProductIcon = (typeof productIcons)[number];

/** Background scene for the placeholder art */
export const productScenes = ["sunset", "night", "beach", "havana"] as const;

export type ProductScene = (typeof productScenes)[number];

export const sizeOptions =["XS", "S", "M", "L", "XL", "XXL", "3XL"] as const;

export type Product = {
  id: string;
  slug: string;
  name: string;
  /** Price in cents */
  price: number;
  /** Optional original price in cents, shown struck through */
  compareAtPrice?: number;
  category: Category;
  description: string;
  details?: string[];
  sizes?: string[];
  badge?: string;
  featured?: boolean;
  /**
   * Placeholder art, used until a real photo exists: the item silhouette (`icon`) in `accent`,
   * with details (like the "RQ" print) in `bg`, over a Miami/Havana `scene`.
   */
  colors: { bg: string; accent: string; icon: ProductIcon; scene?: ProductScene };
  /**
   * Path to a real photo: "/products/…" (kept in Git) or "/media/…" (uploaded in the admin panel).
   * When set, it replaces the placeholder art.
   */
  image?: string;
  /**
   * Units in stock, per size (or under "one" for products without sizes). A size that isn't listed
   * isn't tracked and is always available. Edited on the admin Inventory page.
   */
  inventory?: Record<string, number>;
};

/** Key used in `inventory` for products without sizes */
export const ONE_SIZE = "one";

/** Units left for a size, or `undefined` when that size isn't tracked (always available). */
export function stockFor(product: Pick<Product, "inventory">, size?: string): number | undefined {
  const n = product.inventory?.[size ?? ONE_SIZE];
  return typeof n === "number" ? Math.max(0, n) : undefined;
}

/** True when every size (or the single item) is tracked and at zero. */
export function isSoldOut(product: Pick<Product, "inventory" | "sizes">): boolean {
  const keys = product.sizes?.length ? product.sizes : [ONE_SIZE];
  return keys.every((k) => stockFor(product, k === ONE_SIZE ? undefined : k) === 0);
}
