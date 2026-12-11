import { NextResponse, type NextRequest } from "next/server";
import { site } from "@/lib/site";
import { ADMIN_COOKIE, adminEnabled, isAdminToken } from "./adminSession";

const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });

/** Hosts this site is reached at (the proxy may pass the public one as X-Forwarded-Host). */
function ownHosts(req: NextRequest): string[] {
  const hosts = [req.headers.get("host"), req.headers.get("x-forwarded-host")?.split(",")[0]?.trim()];
  try {
    hosts.push(new URL(site.url).host);
  } catch {
    // ignore a malformed NEXT_PUBLIC_SITE_URL
  }
  return hosts.filter((h): h is string => !!h);
}

/**
 * Checks for every admin API request:
 * - admin turned off when no ADMIN_PIN is set (404)
 * - changes must come from this site's own pages (blocks other websites posting on your behalf)
 * - a valid, unexpired admin session (401)
 */
export async function guardAdminRequest(
  req: NextRequest,
  { mutating, requireSession = true }: { mutating: boolean; requireSession?: boolean },
): Promise<NextResponse | null> {
  if (!adminEnabled()) return notFound();

  if (mutating) {
    let originHost = "";
    try {
      originHost = new URL(req.headers.get("origin") ?? "").host;
    } catch {
      originHost = "";
    }
    if (!originHost || !ownHosts(req).includes(originHost)) {
      return NextResponse.json({ error: "Cross-site request blocked." }, { status: 403 });
    }
  }

  if (requireSession && !(await isAdminToken(req.cookies.get(ADMIN_COOKIE)?.value))) {
    return NextResponse.json({ error: "Your admin session ended. Enter the PIN again." }, { status: 401 });
  }

  return null;
}
