"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Keyboard shortcut to the admin panel: Ctrl+Alt+A on the About page opens /admin (PIN required). */
export function AdminShortcut() {
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // e.code is the physical key, so this works on Spanish and other keyboard layouts too
      if (!e.ctrlKey || !e.altKey || e.code !== "KeyA" || e.repeat) return;
      e.preventDefault();
      router.push("/admin");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  return null;
}
