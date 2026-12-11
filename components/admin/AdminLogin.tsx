"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";

export function AdminLogin({ next }: { next: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: inputRef.current?.value ?? "" }),
      });
      if (res.ok) {
        router.replace(next);
        router.refresh();
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Couldn't sign in.");
      if (inputRef.current) {
        inputRef.current.value = "";
        inputRef.current.focus();
      }
    } catch {
      setError("Couldn't reach the server. Check your connection.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="pin-card">
      <h1>Store admin</h1>
      <label htmlFor="admin-pin">PIN</label>
      <input
        ref={inputRef}
        id="admin-pin"
        type="password"
        inputMode="numeric"
        autoComplete="current-password"
        maxLength={32}
        className="input pin-card__input"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "pin-error" : undefined}
        autoFocus
        required
      />
      {error && (
        <p id="pin-error" className="field-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn btn--pink btn--block" disabled={busy}>
        {busy ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}
