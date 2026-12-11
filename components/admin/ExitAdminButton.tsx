"use client";

import { useRouter } from "next/navigation";

export function ExitAdminButton() {
  const router = useRouter();

  async function exit() {
    await fetch("/api/admin/session", { method: "DELETE" }).catch(() => undefined);
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <button type="button" className="link-button" onClick={exit}>
      Exit admin
    </button>
  );
}
