"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";
import { useCart } from "./CartProvider";
import { FulfillmentPicker, OrderTotals, usePickupEvents, type FulfillmentChoice } from "./Fulfillment";

type Waiting = { ticket: string; total: number; deadline: number };

const POLL_MS = 3000;

export function AthMovilCheckout() {
  const router = useRouter();
  const params = useSearchParams();
  const { items, hydrated, subtotal, count, getProduct } = useCart();
  const events = usePickupEvents();

  const [choice, setChoice] = useState<FulfillmentChoice>(() => {
    const wantsPickup = params.get("f") === "pickup";
    return { fulfillment: wantsPickup ? "pickup" : "ship", pickupEventId: wantsPickup ? (params.get("event") ?? "") : "" };
  });
  const [country, setCountry] = useState<"PR" | "US">("PR");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [waiting, setWaiting] = useState<Waiting | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const waitingRef = useRef<Waiting | null>(null);
  waitingRef.current = waiting;

  // Fall back to shipping if the pickup event in the link isn't available
  const pickupValid = events.some((e) => e.id === choice.pickupEventId);
  useEffect(() => {
    if (choice.fulfillment === "pickup" && !pickupValid) {
      setChoice(events[0] ? { fulfillment: "pickup", pickupEventId: events[0].id } : { fulfillment: "ship", pickupEventId: "" });
    }
  }, [choice.fulfillment, pickupValid, events]);

  // While waiting: count down and ask the server whether the buyer approved the payment
  useEffect(() => {
    if (!waiting) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => setSecondsLeft(Math.max(0, Math.round((waiting.deadline - Date.now()) / 1000)));
    tick();
    const clock = setInterval(tick, 1000);

    async function poll() {
      if (stopped) return;
      if (Date.now() > waiting!.deadline) {
        void cancel("The payment request expired. You can send a new one.");
        return;
      }
      try {
        const res = await fetch("/api/athmovil/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ticket: waiting!.ticket }),
        });
        const data = (await res.json().catch(() => ({}))) as { status?: string; reference?: string };
        if (stopped) return;
        if (data.status === "COMPLETED") {
          stopped = true;
          router.replace(`/checkout/success?method=athmovil${data.reference ? `&ref=${encodeURIComponent(data.reference)}` : ""}`);
          return;
        }
        if (data.status === "CANCEL" || data.status === "EXPIRED") {
          setWaiting(null);
          setError("The payment was canceled or expired in ATH Móvil. Nothing was charged. You can try again.");
          return;
        }
      } catch {
        // Network hiccup: keep polling
      }
      timer = setTimeout(poll, POLL_MS);
    }
    timer = setTimeout(poll, POLL_MS);

    return () => {
      stopped = true;
      clearInterval(clock);
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting]);

  async function cancel(message: string) {
    const current = waitingRef.current;
    setWaiting(null);
    setError(message);
    if (current) {
      await fetch("/api/athmovil/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticket: current.ticket }),
      }).catch(() => {});
    }
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "");
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/athmovil/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(({ slug, size, qty }) => ({ slug, size, qty })),
          fulfillment: choice.fulfillment,
          pickupEventId: choice.pickupEventId,
          customer: {
            name: get("name"),
            email: get("email"),
            phone: get("phone"),
            address:
              choice.fulfillment === "ship"
                ? {
                    line1: get("line1"),
                    line2: get("line2"),
                    city: get("city"),
                    state: country === "PR" ? "PR" : get("state"),
                    zip: get("zip"),
                    country,
                  }
                : undefined,
          },
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ticket?: string;
        total?: number;
        timeoutSeconds?: number;
        error?: string;
      };
      if (res.ok && data.ticket && data.total) {
        setWaiting({ ticket: data.ticket, total: data.total, deadline: Date.now() + (data.timeoutSeconds ?? 600) * 1000 });
        window.scrollTo({ top: 0 });
      } else {
        setError(data.error ?? "Couldn't start the ATH Móvil payment. Please try again.");
      }
    } catch {
      setError("Couldn't reach the store. Check your connection and try again.");
    }
    setSubmitting(false);
  }

  if (!hydrated) return <p className="muted">Loading your cart…</p>;

  if (items.length === 0 && !waiting) {
    return (
      <div className="empty-state">
        <h2 style={{ fontSize: "1.75rem" }}>Your cart is empty</h2>
        <Link href="/store" className="btn btn--pink">
          Shop Merch
        </Link>
      </div>
    );
  }

  if (waiting) {
    const m = Math.floor(secondsLeft / 60);
    const s = String(secondsLeft % 60).padStart(2, "0");
    return (
      <div className="ath-wait" role="status" aria-live="polite">
        <span className="ath-wait__pulse" aria-hidden="true" />
        <h2>Approve it in ATH Móvil</h2>
        <p>
          We sent a payment request for <strong>{formatPrice(waiting.total)}</strong> to your phone. Open the{" "}
          <strong>ATH Móvil</strong> app and approve the payment to {site.name}.
        </p>
        <p className="muted">
          Keep this page open until it confirms. Time left: {m}:{s}
        </p>
        <button type="button" className="btn btn--sand" onClick={() => cancel("Payment canceled. Nothing was charged.")}>
          Cancel payment
        </button>
      </div>
    );
  }

  return (
    <form className="ath-checkout" onSubmit={submit}>
      <div className="form">
        <div className="field">
          <label htmlFor="ath-name">Full name</label>
          <input id="ath-name" name="name" className="input" autoComplete="name" required maxLength={80} />
        </div>
        <div className="form__row">
          <div className="field">
            <label htmlFor="ath-email">Email (for your receipt)</label>
            <input id="ath-email" name="email" type="email" className="input" autoComplete="email" required maxLength={120} />
          </div>
          <div className="field">
            <label htmlFor="ath-phone">ATH Móvil phone number</label>
            <input
              id="ath-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              className="input"
              autoComplete="tel-national"
              placeholder="787-555-0123"
              required
              pattern="[0-9()+\- .]{10,16}"
              title="The 10-digit phone number of your ATH Móvil account"
            />
          </div>
        </div>

        <FulfillmentPicker value={choice} onChange={setChoice} subtotal={subtotal} events={events} />

        {choice.fulfillment === "ship" && (
          <fieldset className="form ath-address">
            <legend>Shipping address</legend>
            <div className="field">
              <label htmlFor="ath-line1">Address</label>
              <input id="ath-line1" name="line1" className="input" autoComplete="address-line1" required maxLength={100} />
            </div>
            <div className="field">
              <label htmlFor="ath-line2">Apartment, suite, etc. (optional)</label>
              <input id="ath-line2" name="line2" className="input" autoComplete="address-line2" maxLength={100} />
            </div>
            <div className="form__row">
              <div className="field">
                <label htmlFor="ath-city">City / Town</label>
                <input id="ath-city" name="city" className="input" autoComplete="address-level2" required maxLength={60} />
              </div>
              <div className="field">
                <label htmlFor="ath-country">Country</label>
                <select
                  id="ath-country"
                  className="select"
                  value={country}
                  onChange={(e) => setCountry(e.target.value === "US" ? "US" : "PR")}
                >
                  <option value="PR">Puerto Rico</option>
                  <option value="US">United States</option>
                </select>
              </div>
            </div>
            <div className="form__row">
              {country === "US" && (
                <div className="field">
                  <label htmlFor="ath-state">State</label>
                  <input id="ath-state" name="state" className="input" autoComplete="address-level1" required maxLength={40} />
                </div>
              )}
              <div className="field">
                <label htmlFor="ath-zip">ZIP code</label>
                <input
                  id="ath-zip"
                  name="zip"
                  className="input"
                  autoComplete="postal-code"
                  inputMode="numeric"
                  required
                  pattern="\d{5}(-\d{4})?"
                  title="5-digit ZIP code"
                />
              </div>
            </div>
          </fieldset>
        )}
      </div>

      <aside className="summary" aria-labelledby="ath-summary-title">
        <h2 id="ath-summary-title">Your order</h2>
        <ul className="order-lines">
          {items.map((item) => {
            const p = getProduct(item.slug);
            if (!p) return null;
            return (
              <li key={`${item.slug}:${item.size ?? ""}`}>
                <span>
                  {item.qty} × {p.name}
                  {item.size ? ` (${item.size})` : ""}
                </span>
                <span>{formatPrice(p.price * item.qty)}</span>
              </li>
            );
          })}
        </ul>
        <OrderTotals subtotal={subtotal} count={count} fulfillment={choice.fulfillment} />
        <button type="submit" className="btn btn--ath btn--block" disabled={submitting}>
          {submitting ? "Sending request…" : "Send payment request to ATH Móvil"}
        </button>
        <div role="alert" aria-live="assertive">
          {error && <p className="notice notice--error">{error}</p>}
        </div>
        <p className="muted summary__note">
          You&apos;ll get a notification in the ATH Móvil app to approve the payment. Prefer a card?{" "}
          <Link href="/cart">Back to cart</Link>
        </p>
      </aside>
    </form>
  );
}
