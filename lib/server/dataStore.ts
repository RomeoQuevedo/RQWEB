// Server-only: small JSON-file database for products, stock and orders.
//
// Files live in DATA_DIR, which must be OUTSIDE the deployed app folder so redeploys don't wipe it.
// Default: "<home folder>/rq-store-data" on the live server, "./.data" when running `npm run dev`.
// On first use the catalog is seeded from data/products.json (the copy kept in Git).

import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";

export function dataDir(): string {
  if (process.env.DATA_DIR?.trim()) return path.resolve(process.env.DATA_DIR.trim());
  return process.env.NODE_ENV === "production"
    ? path.join(os.homedir(), "rq-store-data")
    : path.join(process.cwd(), ".data");
}

export const uploadsDir = () => path.join(dataDir(), "uploads");

type Cache = { files: Map<string, unknown>; queue: Promise<unknown>; ready?: Promise<void> };
const g = globalThis as typeof globalThis & { __rqStore?: Cache };
const cache: Cache = (g.__rqStore ??= { files: new Map(), queue: Promise.resolve() });

async function ensureReady(): Promise<void> {
  cache.ready ??= (async () => {
    await fs.mkdir(uploadsDir(), { recursive: true });
    const products = path.join(dataDir(), "products.json");
    try {
      await fs.access(products);
    } catch {
      const seed = await fs.readFile(path.join(process.cwd(), "data", "products.json"), "utf8");
      await fs.writeFile(products, seed, "utf8");
    }
  })().catch((err) => {
    cache.ready = undefined;
    throw err;
  });
  return cache.ready;
}

/** Reads a JSON file from DATA_DIR (cached in memory; this server is the only writer). */
export async function readJson<T>(name: string, fallback: T): Promise<T> {
  await ensureReady();
  if (cache.files.has(name)) return structuredClone(cache.files.get(name) as T);
  let value: T;
  try {
    value = JSON.parse(await fs.readFile(path.join(dataDir(), name), "utf8")) as T;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
    value = fallback;
  }
  cache.files.set(name, value);
  return structuredClone(value);
}

async function writeJson(name: string, value: unknown): Promise<void> {
  const file = path.join(dataDir(), name);
  const json = `${JSON.stringify(value, null, 2)}\n`;
  const tmp = `${file}.${process.pid}.tmp`;
  try {
    await fs.writeFile(tmp, json, "utf8");
    await fs.rename(tmp, file);
  } catch {
    // Sync tools (e.g. OneDrive) can briefly lock a file and block the rename; fall back to a direct write.
    await fs.writeFile(file, json, "utf8");
    await fs.rm(tmp, { force: true });
  }
  cache.files.set(name, structuredClone(value));
}

/** Runs read-modify-write changes one at a time, so two quick saves can never interleave. */
export function transact<T>(fn: (io: { read: typeof readJson; write: typeof writeJson }) => Promise<T>): Promise<T> {
  const run = cache.queue.then(() => fn({ read: readJson, write: writeJson }));
  cache.queue = run.catch(() => undefined);
  return run;
}

/** A random secret created once and kept in DATA_DIR (signs admin sessions). */
export async function storeSecret(name: string): Promise<Buffer> {
  await ensureReady();
  const file = path.join(dataDir(), `${name}.key`);
  try {
    return Buffer.from((await fs.readFile(file, "utf8")).trim(), "hex");
  } catch {
    const key = randomBytes(32);
    await fs.writeFile(file, key.toString("hex"), { encoding: "utf8", mode: 0o600 });
    return key;
  }
}
