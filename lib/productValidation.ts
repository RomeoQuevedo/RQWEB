// Shared product validation, used by the admin form (instant feedback) and the admin API (authoritative).

import {
  categories,
  productIcons,
  productScenes,
  sizeOptions,
  type Category,
  type Product,
  type ProductIcon,
  type ProductScene,
} from "./productTypes";

export type ProductInput = Omit<Product, "id">;
export type ProductField =
  | "name"
  | "slug"
  | "price"
  | "compareAtPrice"
  | "category"
  | "description"
  | "details"
  | "sizes"
  | "badge"
  | "colors"
  | "image";
export type ProductErrors = Partial<Record<ProductField, string>>;

export type ValidationResult = { ok: true; product: ProductInput } | { ok: false; errors: ProductErrors };

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const IMAGE_RE = /^\/products\/[A-Za-z0-9._-]+\.(?:jpe?g|png|webp|avif)$/;

/** Stripe's minimum charge is $0.50 */
export const MIN_PRICE = 50;
export const MAX_PRICE = 1_000_000;

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** "32.5" → 3250. Returns NaN for anything that isn't a plain money amount. */
export function dollarsToCents(value: string): number {
  const trimmed = value.trim().replace(/^\$/, "");
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return NaN;
  return Math.round(parseFloat(trimmed) * 100);
}

export function centsToDollars(cents: number | undefined): string {
  return cents === undefined ? "" : (cents / 100).toFixed(2);
}

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

export function validateProductInput(
  raw: unknown,
  opts: { existing?: Product[]; selfId?: string } = {},
): ValidationResult {
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const errors: ProductErrors = {};

  const name = str(input.name);
  if (name.length < 2 || name.length > 80) errors.name = "Name must be 2–80 characters.";

  const slug = str(input.slug);
  if (!SLUG_RE.test(slug) || slug.length > 80) {
    errors.slug = "Use lowercase letters, numbers and dashes (e.g. el-campeon-tee).";
  } else if (opts.existing?.some((p) => p.slug === slug && p.id !== opts.selfId)) {
    errors.slug = "Another product already uses this URL.";
  }

  const price = input.price;
  if (typeof price !== "number" || !Number.isInteger(price) || price < MIN_PRICE || price > MAX_PRICE) {
    errors.price = "Enter a price between $0.50 and $10,000.";
  }

  let compareAtPrice: number | undefined;
  if (input.compareAtPrice !== undefined && input.compareAtPrice !== null) {
    const c = input.compareAtPrice;
    if (typeof c !== "number" || !Number.isInteger(c) || c > MAX_PRICE) {
      errors.compareAtPrice = "Enter a valid amount or leave it empty.";
    } else if (typeof price === "number" && c <= price) {
      errors.compareAtPrice = "Must be higher than the price (it's shown struck through).";
    } else {
      compareAtPrice = c;
    }
  }

  const category = str(input.category) as Category;
  if (!categories.includes(category)) errors.category = "Choose a category.";

  const description = str(input.description);
  if (description.length < 10 || description.length > 2000) {
    errors.description = "Description must be 10–2,000 characters.";
  }

  const details = Array.isArray(input.details) ? input.details.map(str).filter(Boolean) : [];
  if (details.length > 10 || details.some((d) => d.length > 120)) {
    errors.details = "Up to 10 lines, 120 characters each.";
  }

  const rawSizes = Array.isArray(input.sizes) ? input.sizes.map(str) : [];
  const sizes = sizeOptions.filter((s) => rawSizes.includes(s));
  if (sizes.length !== rawSizes.length) errors.sizes = "Unknown size selected.";

  const badge = str(input.badge);
  if (badge.length > 16) errors.badge = "Keep the badge to 16 characters or fewer.";

  const colorsIn = (input.colors && typeof input.colors === "object" ? input.colors : {}) as Record<string, unknown>;
  const bg = str(colorsIn.bg);
  const accent = str(colorsIn.accent);
  const icon = str(colorsIn.icon) as ProductIcon;
  const scene = (str(colorsIn.scene) || "sunset") as ProductScene;
  if (!HEX_RE.test(bg) || !HEX_RE.test(accent) || !productIcons.includes(icon) || !productScenes.includes(scene)) {
    errors.colors = "Pick a scene, an item shape and two colors for the illustration.";
  }

  const image = str(input.image);
  if (image && !IMAGE_RE.test(image)) errors.image = "Photo must be an uploaded file in /products/.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  // Build a clean object with only known keys; optional fields are omitted when empty.
  const product: ProductInput = {
    slug,
    name,
    price: price as number,
    ...(compareAtPrice !== undefined ? { compareAtPrice } : {}),
    category,
    description,
    ...(details.length ? { details } : {}),
    ...(sizes.length ? { sizes: [...sizes] } : {}),
    ...(badge ? { badge } : {}),
    ...(input.featured === true ? { featured: true } : {}),
    colors: { bg: bg.toUpperCase(), accent: accent.toUpperCase(), icon, scene },
    ...(image ? { image } : {}),
  };
  return { ok: true, product };
}
