import { NextResponse, type NextRequest } from "next/server";
import { guardAdminRequest } from "@/lib/server/adminGuard";
import {
  ADMIN_COOKIE,
  SESSION_HOURS,
  clearPinFailures,
  createAdminToken,
  pinLocked,
  pinMatches,
  recordPinFailure,
} from "@/lib/server/adminSession";
import { clientKey } from "@/lib/server/athOrder";

export const dynamic = "force-dynamic";

/** Sign in to the admin panel with the PIN. */
export async function POST(req: NextRequest) {
  const blocked = await guardAdminRequest(req, { mutating: true, requireSession: false });
  if (blocked) return blocked;

  const ip = clientKey(req);
  if (pinLocked(ip)) {
    return NextResponse.json({ error: "Too many wrong PINs. Try again later." }, { status: 429 });
  }

  const body = (await req.json().catch(() => ({}))) as { pin?: unknown };
  if (!pinMatches(body.pin)) {
    recordPinFailure(ip);
    return NextResponse.json({ error: "Wrong PIN." }, { status: 401 });
  }

  clearPinFailures(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, await createAdminToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
  return res;
}

/** Sign out. */
export async function DELETE(req: NextRequest) {
  const blocked = await guardAdminRequest(req, { mutating: true, requireSession: false });
  if (blocked) return blocked;

  const res = NextResponse.json({ ok: true });
  res.cookies.delete(ADMIN_COOKIE);
  return res;
}
