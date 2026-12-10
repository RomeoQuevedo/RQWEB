import { NextResponse, type NextRequest } from "next/server";
import { guardAdminRequest } from "@/lib/server/adminGuard";
import { ADMIN_COOKIE, createAdminToken } from "@/lib/server/adminSession";

export const dynamic = "force-dynamic";

/** Unlock the admin panel (called by the Ctrl+Alt+A shortcut on the About page). */
export async function POST(req: NextRequest) {
  const blocked = guardAdminRequest(req, { mutating: true, requireSession: false });
  if (blocked) return blocked;

  const res = NextResponse.json({ ok: true });
  // Session cookie: cleared when the browser closes, on "Exit admin", or when `npm run dev` restarts.
  res.cookies.set(ADMIN_COOKIE, createAdminToken(), { httpOnly: true, sameSite: "strict", path: "/" });
  return res;
}

/** Lock the admin panel again. */
export async function DELETE(req: NextRequest) {
  const blocked = guardAdminRequest(req, { mutating: true, requireSession: false });
  if (blocked) return blocked;

  const res = NextResponse.json({ ok: true });
  res.cookies.delete(ADMIN_COOKIE);
  return res;
}
