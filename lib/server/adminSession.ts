// Server-only: the "unlocked" admin session set by pressing Ctrl+Alt+A on the About page.
// This only hides the admin panel; the real protection is that it runs on this computer alone.

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "rq_admin";

// Kept on globalThis so dev hot-reloads don't log you out; restarting `npm run dev` does.
const g = globalThis as typeof globalThis & { __rqAdminSecret?: Buffer };
const secret = (g.__rqAdminSecret ??= randomBytes(32));

export function createAdminToken(): string {
  return createHmac("sha256", secret).update("rq-admin-session").digest("hex");
}

export function isAdminToken(value: string | undefined): boolean {
  if (!value) return false;
  const expected = Buffer.from(createAdminToken());
  const given = Buffer.from(value);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
