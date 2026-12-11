"use client";

import { useMemo } from "react";
import { getUpcomingEvents, type WrestlingEvent } from "@/lib/events";
import { formatDateParts, formatPrice } from "@/lib/format";
import { FREE_SHIPPING_MIN_CENTS, SHIPPING_FEE_CENTS, shippingFor, type Fulfillment } from "@/lib/shop";

export type FulfillmentChoice = { fulfillment: Fulfillment; pickupEventId: string };

export function usePickupEvents(): WrestlingEvent[] {
  return useMemo(() => getUpcomingEvents(), []);
}

export function eventOptionLabel(e: WrestlingEvent): string {
  const d = formatDateParts(e.date);
  return `${d.month} ${d.day} · ${e.title} · ${e.city}`;
}

/** "Ship to me" vs "Free pickup at an event" */
export function FulfillmentPicker({
  value,
  onChange,
  subtotal,
  events,
}: {
  value: FulfillmentChoice;
  onChange: (v: FulfillmentChoice) => void;
  subtotal: number;
  events: WrestlingEvent[];
}) {
  const shipFee = shippingFor(subtotal, "ship");
  return (
    <fieldset className="fulfillment">
      <legend>Delivery</legend>
      <label className="fulfillment__option">
        <input
          type="radio"
          name="fulfillment"
          checked={value.fulfillment === "ship"}
          onChange={() => onChange({ ...value, fulfillment: "ship" })}
        />
        <span>
          <strong>Ship to me</strong>
          <span className="fulfillment__hint">
            {shipFee === 0 ? "Free shipping" : `${formatPrice(SHIPPING_FEE_CENTS)}`} · Free on orders of{" "}
            {formatPrice(FREE_SHIPPING_MIN_CENTS)}+ · US &amp; Puerto Rico
          </span>
        </span>
      </label>
      {events.length > 0 && (
        <label className="fulfillment__option">
          <input
            type="radio"
            name="fulfillment"
            checked={value.fulfillment === "pickup"}
            onChange={() =>
              onChange({ fulfillment: "pickup", pickupEventId: value.pickupEventId || events[0].id })
            }
          />
          <span>
            <strong>Free pickup at an event</strong>
            <span className="fulfillment__hint">Collect your order at one of Romeo&apos;s shows</span>
          </span>
        </label>
      )}
      {value.fulfillment === "pickup" && events.length > 0 && (
        <div className="field">
          <label htmlFor="pickup-event">Pickup event</label>
          <select
            id="pickup-event"
            className="select"
            value={value.pickupEventId}
            onChange={(e) => onChange({ fulfillment: "pickup", pickupEventId: e.target.value })}
          >
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {eventOptionLabel(e)}
              </option>
            ))}
          </select>
        </div>
      )}
    </fieldset>
  );
}

/** Items / Shipping / Total rows for the order summary */
export function OrderTotals({ subtotal, count, fulfillment }: { subtotal: number; count: number; fulfillment: Fulfillment }) {
  const shipping = shippingFor(subtotal, fulfillment);
  const toFree = FREE_SHIPPING_MIN_CENTS - subtotal;
  return (
    <>
      <div className="summary__row">
        <span className="muted">Items ({count})</span>
        <span>{formatPrice(subtotal)}</span>
      </div>
      <div className="summary__row">
        <span className="muted">{fulfillment === "pickup" ? "Event pickup" : "Shipping"}</span>
        <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
      </div>
      {fulfillment === "ship" && toFree > 0 && (
        <p className="summary__note">Add {formatPrice(toFree)} more for free shipping.</p>
      )}
      <div className="summary__row summary__row--total">
        <strong>Total</strong>
        <strong className="price">{formatPrice(subtotal + shipping)}</strong>
      </div>
    </>
  );
}
