"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";

type Row = { id: string; name: string; keys: string[]; inventory: Record<string, number> };

const toText = (n: number | undefined) => (typeof n === "number" ? String(n) : "");

export function InventoryEditor({ products }: { products: Row[] }) {
  const router = useRouter();
  const initial = useMemo(
    () => Object.fromEntries(products.map((p) => [p.id, Object.fromEntries(p.keys.map((k) => [k, toText(p.inventory[k])]))])),
    [products],
  );
  const [values, setValues] = useState<Record<string, Record<string, string>>>(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const changed = products.some((p) => p.keys.some((k) => values[p.id][k] !== initial[p.id][k]));
  const invalid = products.some((p) => p.keys.some((k) => values[p.id][k] !== "" && !/^\d{1,5}$/.test(values[p.id][k])));

  function set(id: string, key: string, v: string) {
    setValues((prev) => ({ ...prev, [id]: { ...prev[id], [key]: v.trim() } }));
    setMessage(null);
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (invalid) return;
    const counts: Record<string, Record<string, number | null>> = {};
    for (const p of products) {
      for (const k of p.keys) {
        if (values[p.id][k] === initial[p.id][k]) continue;
        (counts[p.id] ??= {})[k] = values[p.id][k] === "" ? null : Number(values[p.id][k]);
      }
    }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ counts }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.ok) {
        setMessage({ ok: true, text: "Stock saved. The store is updated." });
        router.refresh();
      } else {
        setMessage({ ok: false, text: data.error ?? "Couldn't save stock." });
      }
    } catch {
      setMessage({ ok: false, text: "Couldn't reach the server." });
    }
    setBusy(false);
  }

  return (
    <form onSubmit={save} className="inventory">
      <ul className="admin-list">
        {products.map((p) => (
          <li key={p.id} className="inventory__row">
            <span className="admin-row__name">{p.name}</span>
            <div className="inventory__sizes">
              {p.keys.map((k) => {
                const v = values[p.id][k];
                const id = `stock-${p.id}-${k}`;
                const bad = v !== "" && !/^\d{1,5}$/.test(v);
                return (
                  <div key={k} className={`inventory__cell${v === "0" ? " is-out" : ""}`}>
                    <label htmlFor={id}>{k === "one" ? "In stock" : k}</label>
                    <input
                      id={id}
                      className="input"
                      inputMode="numeric"
                      placeholder="—"
                      value={v}
                      aria-invalid={bad || undefined}
                      onChange={(e) => set(p.id, k, e.target.value)}
                    />
                  </div>
                );
              })}
            </div>
          </li>
        ))}
      </ul>
      <div className="inventory__bar">
        {invalid && <p className="field-error">Use whole numbers (or leave empty).</p>}
        <div role="status" aria-live="polite">
          {message && <p className={`notice ${message.ok ? "notice--success" : "notice--error"}`}>{message.text}</p>}
        </div>
        <button type="submit" className="btn btn--pink" disabled={busy || !changed || invalid}>
          {busy ? "Saving…" : "Save stock"}
        </button>
      </div>
    </form>
  );
}
