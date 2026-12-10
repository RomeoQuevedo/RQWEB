"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Hidden entrance to the admin panel: Ctrl+Alt+A on the About page (local development only). */
export function AdminShortcut() {
  const router = useRouter();

  useEffect(() => {
    // Lets the production build drop this code entirely, so the live site's JS doesn't reveal the admin.
    if (process.env.NODE_ENV !== "development") return;
    let busy = false;
    const onKey = async (e: KeyboardEvent) => {
      // e.code is the physical key, so this works on Spanish and other keyboard layouts too
      if (!e.ctrlKey || !e.altKey || e.code !== "KeyA" || e.repeat || busy) return;
      e.preventDefault();
      busy = true;
      try {
        const res = await fetch("/api/admin/session", { method: "POST" });
        if (res.ok) router.push("/admin");
      } finally {
        busy = false;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  return null;
}
