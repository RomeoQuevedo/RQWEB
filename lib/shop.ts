// Store settings shared by the cart (browser) and the payment routes (server).
// All amounts are in cents.

/** Flat shipping fee per order */
export const SHIPPING_FEE_CENTS = 500;

/** Orders whose items total at least this ship free ($75) */
export const FREE_SHIPPING_MIN_CENTS = 7500;

/** Where shipped orders can go (Stripe country codes) */
export const SHIPPING_COUNTRIES = ["US", "PR"] as const;

export type Fulfillment = "ship" | "pickup";

export function shippingFor(subtotalCents: number, fulfillment: Fulfillment): number {
  if (fulfillment === "pickup") return 0;
  return subtotalCents >= FREE_SHIPPING_MIN_CENTS ? 0 : SHIPPING_FEE_CENTS;
}

/** ATH Móvil accepts payments from $1.00 to $1,500.00 */
export const ATHM_MIN_CENTS = 100;
export const ATHM_MAX_CENTS = 150_000;

/** How long the buyer has to approve the payment in the ATH Móvil app (ATH allows 120–600 s) */
export const ATHM_TIMEOUT_SECONDS = 600;
