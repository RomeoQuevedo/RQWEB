"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeleteProductButton({ id, name, label = "Delete" }: { id: string; name: string; label?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onDelete() {
    if (!window.confirm(`Delete “${name}”? This removes it from the store and can't be undone.`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Couldn't delete the product.");
      }
      router.push(`/admin/products?deleted=${encodeURIComponent(name)}`);
      router.refresh();
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Couldn't delete the product.");
      setBusy(false);
    }
  }

  return (
    <button type="button" className="btn btn--sm btn--danger" onClick={onDelete} disabled={busy}>
      {busy ? "Deleting…" : label}
      <span className="visually-hidden"> {name}</span>
    </button>
  );
}
