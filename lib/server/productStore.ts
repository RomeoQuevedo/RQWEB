// Server-only: reads and writes data/products.json and product photos in public/products.
// Used by the admin panel, which only runs in local development.

import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Product } from "@/lib/productTypes";
import type { ProductInput } from "@/lib/productValidation";

const DATA_FILE = path.join(process.cwd(), "data", "products.json");
export const UPLOAD_DIR = path.join(process.cwd(), "public", "products");

/** The admin panel edits files on disk, so it only exists while running `npm run dev` locally. */
export function adminEnabled(): boolean {
  return process.env.NODE_ENV === "development";
}

export async function readProducts(): Promise<Product[]> {
  const raw = await fs.readFile(DATA_FILE, "utf8");
  return JSON.parse(raw) as Product[];
}

// Serialize writes so two quick saves can't interleave.
let queue: Promise<unknown> = Promise.resolve();

function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

async function writeProducts(list: Product[]): Promise<void> {
  const json = `${JSON.stringify(list, null, 2)}\n`;
  const tmp = `${DATA_FILE}.tmp`;
  try {
    await fs.writeFile(tmp, json, "utf8");
    await fs.rename(tmp, DATA_FILE);
  } catch {
    // Sync tools (e.g. OneDrive) can briefly lock the file and block the rename; fall back to a direct write.
    await fs.writeFile(DATA_FILE, json, "utf8");
    await fs.rm(tmp, { force: true });
  }
}

/** Delete a previously uploaded photo if no remaining product uses it. */
async function removeUnusedImage(image: string | undefined, remaining: Product[]) {
  if (!image || !image.startsWith("/products/")) return;
  if (remaining.some((p) => p.image === image)) return;
  const file = path.join(UPLOAD_DIR, path.basename(image));
  await fs.rm(file, { force: true }).catch(() => undefined);
}

export function createProduct(input: ProductInput): Promise<Product> {
  return withLock(async () => {
    const list = await readProducts();
    const product: Product = { id: `p-${randomUUID().slice(0, 8)}`, ...input };
    await writeProducts([...list, product]);
    return product;
  });
}

export function updateProduct(id: string, input: ProductInput): Promise<Product | null> {
  return withLock(async () => {
    const list = await readProducts();
    const index = list.findIndex((p) => p.id === id);
    if (index === -1) return null;
    const previous = list[index];
    const product: Product = { id, ...input };
    const next = list.map((p, i) => (i === index ? product : p));
    await writeProducts(next);
    if (previous.image !== product.image) await removeUnusedImage(previous.image, next);
    return product;
  });
}

export function deleteProduct(id: string): Promise<boolean> {
  return withLock(async () => {
    const list = await readProducts();
    const target = list.find((p) => p.id === id);
    if (!target) return false;
    const next = list.filter((p) => p.id !== id);
    await writeProducts(next);
    await removeUnusedImage(target.image, next);
    return true;
  });
}
