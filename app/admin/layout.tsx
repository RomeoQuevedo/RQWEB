import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExitAdminButton } from "@/components/admin/ExitAdminButton";
import { adminEnabled, isAdminRequest } from "@/lib/server/adminSession";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Store admin",
  robots: { index: false, follow: false },
};

// Every admin page also checks the session itself (requireAdmin); this layout only draws the bar.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!adminEnabled()) notFound();
  const signedIn = await isAdminRequest();

  return (
    <>
      {signedIn && (
        <div className="admin-bar">
          <div className="container admin-bar__inner">
            <span className="admin-bar__title">Store admin</span>
            <nav className="admin-nav" aria-label="Admin">
              <Link href="/admin">Orders</Link>
              <Link href="/admin/inventory">Inventory</Link>
              <Link href="/admin/products">Products</Link>
            </nav>
            <Link href="/store" className="link-arrow">
              View store <span aria-hidden="true">→</span>
            </Link>
            <ExitAdminButton />
          </div>
        </div>
      )}
      {children}
    </>
  );
}
