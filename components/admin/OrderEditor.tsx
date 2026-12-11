"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

const STATUSES = [
  { value: "new", label: "New (to fulfill)" },
  { value: "shipped", label: "Shipped" },
  { value: "picked_up", label: "Picked up" },
  { value: "canceled", label: "Canceled" },
];

export function OrderEditor(props: { id: string; status: string; tracking: string; note: string; shipping: boolean }) {
  const router = useRouter();
  const [status, setStatus] = useState(props.status);
  const [tracking, setTracking] = useState(props.tracking);
  const [note, setNote] = useState(props.note);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(props.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, tracking, note }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.ok) {
        setMessage({ ok: true, text: "Saved." });
        router.refresh();
      } else {
        setMessage({ ok: false, text: data.error ?? "Couldn't save." });
      }
    } catch {
      setMessage({ ok: false, text: "Couldn't reach the server." });
    }
    setBusy(false);
  }

  return (
    <form className="summary" onSubmit={save}>
      <h2 className="admin-subheading">Fulfillment</h2>
      <div className="field">
        <label htmlFor="order-status">Status</label>
        <select id="order-status" className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUSES.filter((s) => s.value !== (props.shipping ? "picked_up" : "shipped") || s.value === props.status).map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      {props.shipping && (
        <div className="field">
          <label htmlFor="order-tracking">Tracking number</label>
          <input
            id="order-tracking"
            className="input"
            value={tracking}
            maxLength={80}
            onChange={(e) => setTracking(e.target.value)}
          />
        </div>
      )}
      <div className="field">
        <label htmlFor="order-note">Private note</label>
        <textarea
          id="order-note"
          className="textarea admin-textarea--short"
          value={note}
          maxLength={1000}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
      {status === "canceled" && props.status !== "canceled" && (
        <p className="summary__note">
          Canceling here doesn&apos;t refund the buyer or restock items. Refund in Stripe or the ATH Business app, and
          adjust stock on the Inventory page.
        </p>
      )}
      <button type="submit" className="btn btn--pink btn--block" disabled={busy}>
        {busy ? "Saving…" : "Save"}
      </button>
      <div role="status" aria-live="polite">
        {message && <p className={`notice ${message.ok ? "notice--success" : "notice--error"}`}>{message.text}</p>}
      </div>
    </form>
  );
}
