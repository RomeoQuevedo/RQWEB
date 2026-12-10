import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExitAdminButton } from "@/components/admin/ExitAdminButton";
import { ADMIN_COOKIE, isAdminToken } from "@/lib/server/adminSession";
import { adminEnabled } from "@/lib/server/productStore";

export const dynamic = "force-dynamic";

async function unlocked(): Promise<boolean> {
  return adminEnabled() && isAdminToken((await cookies()).get(ADMIN_COOKIE)?.value);
}

// Only name the page once unlocked, so the 404 shown to everyone else doesn't hint that an admin exists.
export async function generateMetadata(): Promise<Metadata> {
  return (await unlocked())
    ? { title: "Store admin", robots: { index: false, follow: false } }
    : { robots: { index: false, follow: false } };
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Doesn't exist on the deployed site (it edits files on this computer), and stays hidden locally
  // until unlocked with Ctrl+Alt+A on the About page; typing /admin directly shows a 404.
  if (!(await unlocked())) notFound();

  return (
    <>
      <div className="admin-bar">
        <div className="container admin-bar__inner">
          <Link href="/admin" className="admin-bar__title">
            Store admin
          </Link>
          <span className="admin-bar__note">Local only · saves to data/products.json</span>
          <Link href="/store" className="link-arrow">
            View store <span aria-hidden="true">→</span>
          </Link>
          <ExitAdminButton />
        </div>
      </div>
      {children}
    </>
  );
}
