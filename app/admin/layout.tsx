import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { adminEnabled } from "@/lib/server/productStore";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Store admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // The admin edits files on this computer, so it doesn't exist on the deployed site.
  if (!adminEnabled()) notFound();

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
        </div>
      </div>
      {children}
    </>
  );
}
