import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

// ATH Móvil Payment Button API (ATH Business). Docs: https://github.com/evertec/ATHM-Payment-Button-API
// There is no test environment: every call here talks to the live ATH Móvil service.

// ATHM_API_BASE is only for local testing against a stand-in server; leave it unset in production.
const API = process.env.ATHM_API_BASE || "https://payments.athmovil.com/api/business-transaction/ecommerce";

export type AthStatus = "OPEN" | "CONFIRM" | "COMPLETED" | "CANCEL";

export function athConfig() {
  const publicToken = process.env.ATHM_PUBLIC_TOKEN?.trim();
  const privateToken = process.env.ATHM_PRIVATE_TOKEN?.trim();
  return publicToken && privateToken ? { publicToken, privateToken } : null;
}

type AthResponse = { status?: string; message?: string; errorcode?: string; data?: unknown };

async function call(path: string, body: unknown, bearer?: string): Promise<AthResponse> {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
    },
    body: body === undefined ? "" : JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  const json = (await res.json().catch(() => ({}))) as AthResponse;
  if (!res.ok || json.status !== "success") {
    throw new Error(`ATH Móvil ${path} failed (${res.status}): ${json.errorcode ?? ""} ${json.message ?? ""}`.trim());
  }
  return json;
}

export type AthItem = { name: string; description: string; quantity: string; price: string };

/** Starts a payment: ATH Móvil sends a push notification to `phoneNumber` asking the buyer to approve it. */
export async function createPayment(input: {
  publicToken: string;
  phoneNumber: string;
  totalCents: number;
  subtotalCents: number;
  timeoutSeconds: number;
  metadata1: string;
  metadata2: string;
  items: AthItem[];
}) {
  const json = await call("/payment", {
    env: "production",
    publicToken: input.publicToken,
    timeout: String(input.timeoutSeconds),
    total: money(input.totalCents),
    subtotal: money(input.subtotalCents),
    tax: "0.00",
    metadata1: input.metadata1.slice(0, 40),
    metadata2: input.metadata2.slice(0, 40),
    items: input.items.map((i) => ({ ...i, tax: null, metadata: null })),
    phoneNumber: input.phoneNumber,
  });
  const data = (json.data ?? {}) as { ecommerceId?: string; auth_token?: string; authToken?: string };
  const authToken = data.auth_token ?? data.authToken;
  if (!data.ecommerceId || !authToken) throw new Error("ATH Móvil did not return a payment id");
  return { ecommerceId: data.ecommerceId, authToken };
}

export async function findPayment(publicToken: string, ecommerceId: string, authToken: string) {
  const json = await call("/business/findPayment", { ecommerceId, publicToken }, authToken);
  const data = (json.data ?? {}) as { ecommerceStatus?: AthStatus; referenceNumber?: string };
  return { status: data.ecommerceStatus, referenceNumber: data.referenceNumber };
}

/** Charges the buyer after they approved the payment (status CONFIRM). */
export async function authorizePayment(authToken: string) {
  const json = await call("/authorization", undefined, authToken);
  const data = (json.data ?? {}) as { ecommerceStatus?: AthStatus; referenceNumber?: string };
  return { status: data.ecommerceStatus, referenceNumber: data.referenceNumber };
}

export async function cancelPayment(publicToken: string, ecommerceId: string) {
  await call("/business/cancel", { ecommerceId, publicToken });
}

function money(cents: number): string {
  return (cents / 100).toFixed(2);
}

// ---- Sealed order ticket --------------------------------------------------------------------
// The order details and ATH's auth token travel to the browser and back encrypted (AES-256-GCM),
// so the server needs no database between "start payment" and "payment approved".

const TICKET_MAX_AGE_MS = 20 * 60 * 1000;

function ticketKey(privateToken: string): Buffer {
  return createHash("sha256").update(`rq-athm-ticket|${privateToken}`).digest();
}

export function sealTicket<T>(privateToken: string, payload: T): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", ticketKey(privateToken), iv);
  const body = Buffer.concat([cipher.update(JSON.stringify({ t: Date.now(), p: payload }), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url");
}

export function openTicket<T>(privateToken: string, ticket: unknown): T | null {
  if (typeof ticket !== "string" || ticket.length > 20_000) return null;
  try {
    const raw = Buffer.from(ticket, "base64url");
    const decipher = createDecipheriv("aes-256-gcm", ticketKey(privateToken), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    const text = Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
    const { t, p } = JSON.parse(text) as { t: number; p: T };
    return Date.now() - t <= TICKET_MAX_AGE_MS ? p : null;
  } catch {
    return null;
  }
}
