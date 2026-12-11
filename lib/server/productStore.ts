// Server-only: the product catalog, stored in DATA_DIR/products.json (see dataStore.ts).
// Uploaded photos are stored in DATA_DIR/uploads and served at /media/<file>.

import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { revalidatePath } from "next/cache";
import type { Product } from "@/lib/productTypes";
import type { ProductInput } from "@/lib/productValidation";
import { readJson, transact, uploadsDir } from "./dataStore";

const FILE = "products.json";

export function readProducts(): Promise<Product[]> {
  return readJson<Product[]>(FILE, []);
}

/** Rebuild the store pages after the catalog or stock changes. */
export function refreshStorePages() {
  try {
    revalidatePath("/", "layout");
  } catch {
    // Outside a request (e.g. a script): nothing to refresh
  }
}

/** Delete a previously uploaded photo if no remaining product uses it. */
async function removeUnusedImage(image: string | undefined, remaining: Product[]) {
  if (!image || !image.startsWith("/media/")) return;
  if (remaining.some((p) => p.image === image)) return;
  await fs.rm(path.join(uploadsDir(), path.basename(image)), { force: true }).catch(() => undefined);
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const product = await transact(async ({ read, write }) => {
    const list = await read<Product[]>(FILE, []);
    const created: Product = { id: `p-${randomUUID().slice(0, 8)}`, ...input };
    await write(FILE, [...list, created]);
    return created;
  });
  refreshStorePages();
  return product;
}

export async function updateProduct(id: string, input: ProductInput): Promise<Product | null> {
  const product = await transact(async ({ read, write }) => {
    const list = await read<Product[]>(FILE, []);
    const index = list.findIndex((p) => p.id === id);
    if (index === -1) return null;
    const previous = list[index];
    // Stock is edited on the Inventory page, so keep it (dropping sizes that no longer exist)
    const inventory = keepInventory(previous.inventory, input.sizes);
    const updated: Product = { id, ...input, ...(inventory ? { inventory } : {}) };
    const next = list.map((p, i) => (i === index ? updated : p));
    await write(FILE, next);
    if (previous.image !== updated.image) await removeUnusedImage(previous.image, next);
    return updated;
  });
  refreshStorePages();
  return product;
}

function keepInventory(inv: Product["inventory"], sizes: string[] | undefined) {
  if (!inv) return undefined;
  const keys = sizes?.length ? sizes : ["one"];
  const kept = Object.fromEntries(Object.entries(inv).filter(([k]) => keys.includes(k)));
  return Object.keys(kept).length ? kept : undefined;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const deleted = await transact(async ({ read, write }) => {
    const list = await read<Product[]>(FILE, []);
    const target = list.find((p) => p.id === id);
    if (!target) return false;
    const next = list.filter((p) => p.id !== id);
    await write(FILE, next);
    await removeUnusedImage(target.image, next);
    return true;
  });
  refreshStorePages();
  return deleted;
}

/** Saves stock counts from the Inventory page. `counts[productId][sizeOrOne]` = units, or null to stop tracking. */
export async function setInventory(counts: Record<string, Record<string, number | null>>): Promise<void> {
  await transact(async ({ read, write }) => {
    const list = await read<Product[]>(FILE, []);
    const next = list.map((p) => {
      const change = counts[p.id];
      if (!change) return p;
      const keys = p.sizes?.length ? p.sizes : ["one"];
      const inv: Record<string, number> = { ...(p.inventory ?? {}) };
      for (const k of keys) {
        if (!(k in change)) continue;
        const v = change[k];
        if (v === null) delete inv[k];
        else inv[k] = v;
      }
      const rest: Product = { ...p };
      delete rest.inventory;
      return Object.keys(inv).length ? { ...rest, inventory: inv } : rest;
    });
    await write(FILE, next);
  });
  refreshStorePages();
}

/** Takes sold units out of stock (only for sizes that are tracked). Can go below zero if oversold. */
export async function deductStock(lines: { productId: string; size?: string; qty: number }[]): Promise<void> {
  await transact(async ({ read, write }) => {
    const list = await read<Product[]>(FILE, []);
    let changed = false;
    for (const l of lines) {
      const p = list.find((x) => x.id === l.productId);
      const key = l.size ?? "one";
      if (p?.inventory && typeof p.inventory[key] === "number") {
        p.inventory[key] -= l.qty;
        changed = true;
      }
    }
    if (changed) await write(FILE, list);
  });
  refreshStorePages();
}
