import { getUpcomingEvents, type WrestlingEvent } from "@/lib/events";
import { getProduct } from "@/lib/products";
import type { Product } from "@/lib/productTypes";
import { shippingFor, type Fulfillment } from "@/lib/shop";

const MAX_QTY = 10;
const MAX_LINES = 50;

export type PricedLine = { product: Product; size?: string; qty: number; lineTotal: number };

export type PricedCart = {
  lines: PricedLine[];
  subtotal: number;
  shipping: number;
  total: number;
  fulfillment: Fulfillment;
  /** Set when the buyer picks up at an event */
  pickupEvent?: WrestlingEvent;
};

export type PriceResult = { ok: true; cart: PricedCart } | { ok: false; error: string };

type IncomingItem = { slug?: unknown; size?: unknown; qty?: unknown };

/**
 * Re-prices a cart sent by the browser. Only slugs, sizes, quantities and the fulfillment choice are
 * accepted from the client; prices and shipping always come from the catalog and lib/shop.ts.
 */
export function priceCart(body: unknown): PriceResult {
  const input = (body ?? {}) as { items?: unknown; fulfillment?: unknown; pickupEventId?: unknown };

  const rawItems = input.items;
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > MAX_LINES) {
    return { ok: false, error: "Your cart is empty." };
  }

  const lines: PricedLine[] = [];
  for (const raw of rawItems as IncomingItem[]) {
    const product = typeof raw?.slug === "string" ? getProduct(raw.slug) : undefined;
    if (!product) return { ok: false, error: "One of the items in your cart is no longer available." };

    const qty = raw.qty;
    if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
      return { ok: false, error: `Invalid quantity for ${product.name}.` };
    }

    let size: string | undefined;
    if (product.sizes) {
      if (typeof raw.size !== "string" || !product.sizes.includes(raw.size)) {
        return { ok: false, error: `Choose a valid size for ${product.name}.` };
      }
      size = raw.size;
    }

    lines.push({ product, size, qty, lineTotal: product.price * qty });
  }

  const fulfillment: Fulfillment = input.fulfillment === "pickup" ? "pickup" : "ship";
  let pickupEvent: WrestlingEvent | undefined;
  if (fulfillment === "pickup") {
    pickupEvent = getUpcomingEvents().find((e) => e.id === input.pickupEventId);
    if (!pickupEvent) return { ok: false, error: "Choose the event where you'll pick up your order." };
  }

  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const shipping = shippingFor(subtotal, fulfillment);
  return { ok: true, cart: { lines, subtotal, shipping, total: subtotal + shipping, fulfillment, pickupEvent } };
}

export function lineLabel(line: PricedLine): string {
  return line.size ? `${line.product.name} (Size ${line.size})` : line.product.name;
}

export function eventLabel(e: WrestlingEvent): string {
  return `${e.title} · ${e.date} · ${e.venue}, ${e.city}`;
}
