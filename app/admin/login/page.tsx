import { redirect } from "next/navigation";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { isAdminRequest } from "@/lib/server/adminSession";

/** Only same-site admin paths, so the PIN screen can't be used to send people elsewhere. */
function safeNext(next: string | undefined): string {
  return next && /^\/admin(\/[\w\-/]*)?$/.test(next) ? next : "/admin";
}

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next);
  if (await isAdminRequest()) redirect(next);

  return (
    <section className="section">
      <div className="container">
        <AdminLogin next={next} />
      </div>
    </section>
  );
}
