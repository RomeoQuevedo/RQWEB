// Server-only: store orders (DATA_DIR/orders.json). Card (Stripe) and ATH Móvil orders are saved
// here once paid, which also takes the sold units out of stock.

import { readJson, transact } from "./dataStore";
import { deductStock } from "./productStore";

export type OrderStatus = "new" | "shipped" | "picked_up" | "canceled";

export const ORDER_STATUSES: { value: OrderStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "shipped", label: "Shipped" },
  { value: "picked_up", label: "Picked up" },
  { value: "canceled", label: "Canceled" },
];

export type OrderLine = { productId: string; slug: string; name: string; size?: string; qty: number; unitPrice: number };

export type Delivery = { kind: "ship"; address: string[] } | { kind: "pickup"; event: string };

export type Order = {
  /** Short order number shown to people, e.g. "RQ-1001" */
  id: string;
  /** Payment it came from ("stripe:<session>" or "athm:<ecommerceId>"), so it's never saved twice */
  key: string;
  createdAt: string;
  updatedAt?: string;
  method: "card" | "athmovil";
  /** Stripe payment id or ATH Móvil reference number */
  paymentRef: string;
  status: OrderStatus;
  customer: { name: string; email: string; phone: string };
  delivery: Delivery;
  lines: OrderLine[];
  subtotal: number;
  shipping: number;
  total: number;
  tracking?: string;
  note?: string;
};

export type NewOrder = Omit<Order, "id" | "createdAt" | "status">;

const FILE = "orders.json";

export async function readOrders(): Promise<Order[]> {
  const list = await readJson<Order[]>(FILE, []);
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getOrder(id: string): Promise<Order | undefined> {
  return (await readJson<Order[]>(FILE, [])).find((o) => o.id === id);
}

/**
 * Saves a paid order (once per payment) and takes its items out of stock.
 * Returns `created: false` if this payment was already saved.
 */
export async function recordOrder(input: NewOrder): Promise<{ order: Order; created: boolean }> {
  const result = await transact(async ({ read, write }) => {
    const list = await read<Order[]>(FILE, []);
    const existing = list.find((o) => o.key === input.key);
    if (existing) return { order: existing, created: false };
    const last = list.reduce((max, o) => Math.max(max, Number(o.id.replace(/\D/g, "")) || 0), 1000);
    const order: Order = { ...input, id: `RQ-${last + 1}`, createdAt: new Date().toISOString(), status: "new" };
    await write(FILE, [...list, order]);
    return { order, created: true };
  });
  if (result.created) {
    await deductStock(result.order.lines.map((l) => ({ productId: l.productId, size: l.size, qty: l.qty }))).catch((err) =>
      console.error("[orders] Couldn't update stock for", result.order.id, err),
    );
  }
  return result;
}

export async function updateOrder(
  id: string,
  change: { status?: OrderStatus; tracking?: string; note?: string },
): Promise<Order | null> {
  return transact(async ({ read, write }) => {
    const list = await read<Order[]>(FILE, []);
    const order = list.find((o) => o.id === id);
    if (!order) return null;
    if (change.status) order.status = change.status;
    if (change.tracking !== undefined) order.tracking = change.tracking || undefined;
    if (change.note !== undefined) order.note = change.note || undefined;
    order.updatedAt = new Date().toISOString();
    await write(FILE, list);
    return order;
  });
}
