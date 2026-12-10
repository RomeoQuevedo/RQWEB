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
  /** Path to a real photo in /public/products (e.g. "/products/tee.jpg"). When set, it replaces the placeholder art. */
  image?: string;
};
