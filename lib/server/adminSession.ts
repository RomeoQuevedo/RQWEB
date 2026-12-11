// Server-only: admin login. The admin is open at /admin on the live site and protected by the PIN in
// ADMIN_PIN (set in the hosting environment, and in .env.local on this computer). No PIN = no admin (404).

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { storeSecret } from "./dataStore";

export const ADMIN_COOKIE = "rq_admin";
export const SESSION_HOURS = 12;

export function adminPin(): string | null {
  return process.env.ADMIN_PIN?.trim() || null;
}

export function adminEnabled(): boolean {
  return adminPin() !== null;
}

const g = globalThis as typeof globalThis & { __rqAdminKey?: Promise<Buffer> };
const signingKey = () => (g.__rqAdminKey ??= storeSecret("admin-session"));

// Changing the PIN signs everyone out
const pinFingerprint = () => createHash("sha256").update(`rq-pin|${adminPin() ?? ""}`).digest("hex").slice(0, 16);

async function sign(exp: number): Promise<string> {
  return createHmac("sha256", await signingKey()).update(`rq-admin|${exp}|${pinFingerprint()}`).digest("base64url");
}

export async function createAdminToken(): Promise<string> {
  const exp = Date.now() + SESSION_HOURS * 3600 * 1000;
  return `${exp}.${await sign(exp)}`;
}

export async function isAdminToken(value: string | undefined): Promise<boolean> {
  if (!value || !adminEnabled()) return false;
  const [expText, mac] = value.split(".");
  const exp = Number(expText);
  if (!Number.isFinite(exp) || exp < Date.now() || !mac) return false;
  const expected = Buffer.from(await sign(exp));
  const given = Buffer.from(mac);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export function pinMatches(given: unknown): boolean {
  const pin = adminPin();
  if (!pin || typeof given !== "string") return false;
  // Compare fixed-length hashes so the check takes the same time whatever was typed
  const a = createHash("sha256").update(given.trim()).digest();
  const b = createHash("sha256").update(pin).digest();
  return timingSafeEqual(a, b);
}

export async function isAdminRequest(): Promise<boolean> {
  return isAdminToken((await cookies()).get(ADMIN_COOKIE)?.value);
}

/** Call at the top of every admin page: sends signed-out visitors to the PIN screen. */
export async function requireAdmin(next = "/admin"): Promise<void> {
  if (!adminEnabled()) {
    const { notFound } = await import("next/navigation");
    notFound();
  }
  if (!(await isAdminRequest())) redirect(`/admin/login?next=${encodeURIComponent(next)}`);
}

// ---- Wrong-PIN limits ----------------------------------------------------------------------
// Per visitor: 5 wrong PINs, then wait 15 minutes. Whole site: 25 wrong PINs in an hour locks the
// login for an hour, so nobody can try PINs from many addresses.

const PER_IP_MAX = 5;
const PER_IP_MS = 15 * 60 * 1000;
const GLOBAL_MAX = 25;
const GLOBAL_MS = 60 * 60 * 1000;

type Limits = { ip: Map<string, number[]>; all: number[]; lockedUntil: number };
const lg = globalThis as typeof globalThis & { __rqPinLimits?: Limits };
const limits: Limits = (lg.__rqPinLimits ??= { ip: new Map(), all: [], lockedUntil: 0 });

export function pinLocked(ip: string): boolean {
  const now = Date.now();
  if (now < limits.lockedUntil) return true;
  const recent = (limits.ip.get(ip) ?? []).filter((t) => now - t < PER_IP_MS);
  limits.ip.set(ip, recent);
  return recent.length >= PER_IP_MAX;
}

export function recordPinFailure(ip: string): void {
  const now = Date.now();
  const recent = (limits.ip.get(ip) ?? []).filter((t) => now - t < PER_IP_MS);
  recent.push(now);
  limits.ip.set(ip, recent);
  if (limits.ip.size > 5000) limits.ip.clear();
  limits.all = limits.all.filter((t) => now - t < GLOBAL_MS);
  limits.all.push(now);
  if (limits.all.length >= GLOBAL_MAX) {
    limits.lockedUntil = now + GLOBAL_MS;
    limits.all = [];
    console.warn("[admin] Too many wrong PINs; admin login locked for an hour.");
  }
}

export function clearPinFailures(ip: string): void {
  limits.ip.delete(ip);
}
