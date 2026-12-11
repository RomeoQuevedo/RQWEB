import type { NewOrder } from "./orderStore";

/** What travels inside the sealed ATH Móvil ticket */
export type AthTicket = {
  ecommerceId: string;
  authToken: string;
  order: Omit<NewOrder, "key" | "method" | "paymentRef">;
};

export type Customer = {
  name: string;
  email: string;
  phone: string;
  address?: { line1: string; line2: string; city: string; state: string; zip: string; country: "US" | "PR" };
};

const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

function text(v: unknown, max: number): string {
  return typeof v === "string" ? v.replace(/[\r\n\t]+/g, " ").trim().slice(0, max) : "";
}

/** Validates the buyer details typed on the ATH Móvil checkout page. */
export function parseCustomer(raw: unknown, needsAddress: boolean): { ok: true; customer: Customer } | { ok: false; error: string } {
  const c = (raw ?? {}) as Record<string, unknown>;
  const name = text(c.name, 80);
  const email = text(c.email, 120);
  let phone = typeof c.phone === "string" ? c.phone.replace(/\D/g, "") : "";
  if (phone.length === 11 && phone.startsWith("1")) phone = phone.slice(1);

  if (name.length < 2) return { ok: false, error: "Enter your full name." };
  if (!EMAIL_RE.test(email)) return { ok: false, error: "Enter a valid email address." };
  if (phone.length !== 10) return { ok: false, error: "Enter the 10-digit phone number of your ATH Móvil account." };

  if (!needsAddress) return { ok: true, customer: { name, email, phone } };

  const a = (c.address ?? {}) as Record<string, unknown>;
  const address = {
    line1: text(a.line1, 100),
    line2: text(a.line2, 100),
    city: text(a.city, 60),
    state: text(a.state, 40),
    zip: text(a.zip, 10),
    country: (a.country === "US" ? "US" : "PR") as "US" | "PR",
  };
  if (!address.line1 || !address.city) return { ok: false, error: "Enter your shipping address." };
  if (address.country === "US" && !address.state) return { ok: false, error: "Enter your state." };
  if (!/^\d{5}(-\d{4})?$/.test(address.zip)) return { ok: false, error: "Enter a valid ZIP code." };
  return { ok: true, customer: { name, email, phone, address } };
}

// Simple per-visitor limit on starting ATH payments (each one sends a push notification to a phone).
const attempts = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;

export function allowAttempt(key: string): boolean {
  const now = Date.now();
  const recent = (attempts.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_ATTEMPTS) {
    attempts.set(key, recent);
    return false;
  }
  recent.push(now);
  attempts.set(key, recent);
  if (attempts.size > 5000) attempts.clear();
  return true;
}

export function clientKey(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}
