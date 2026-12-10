import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, isAdminToken } from "./adminSession";
import { adminEnabled } from "./productStore";

const LOCAL_HOST_RE = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });

/**
 * Admin API requests must come from this computer's own browser tab:
 * - admin disabled outside `npm run dev` (404)
 * - Host must be localhost (blocks DNS-rebinding)
 * - changes must carry a same-origin Origin header (blocks other websites posting to the local server)
 * - the admin session must be unlocked with Ctrl+Alt+A on the About page (404 otherwise, so it stays hidden)
 */
export function guardAdminRequest(
  req: NextRequest,
  { mutating, requireSession = true }: { mutating: boolean; requireSession?: boolean },
): NextResponse | null {
  if (!adminEnabled()) return notFound();

  const host = req.headers.get("host") ?? "";
  if (!LOCAL_HOST_RE.test(host)) return notFound();

  if (mutating) {
    const origin = req.headers.get("origin");
    let originHost = "";
    try {
      originHost = origin ? new URL(origin).host : "";
    } catch {
      originHost = "";
    }
    if (originHost !== host) {
      return NextResponse.json({ error: "Cross-site request blocked." }, { status: 403 });
    }
  }

  if (requireSession && !isAdminToken(req.cookies.get(ADMIN_COOKIE)?.value)) return notFound();

  return null;
}
