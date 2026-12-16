import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "admin") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center space-y-4">
        <ShieldAlert className="mx-auto h-10 w-10 text-cinema-red" />
        <h1 className="font-display text-2xl font-extrabold text-white">Admin Access Required</h1>
        <p className="text-sm text-cinema-muted">
          Your account ({user.email}) does not have administrator permissions. Configure an admin account via server environment variables (`ADMIN_EMAIL` / `ADMIN_PASSWORD`) and `npm run seed`.
        </p>
        <Link href="/" className="inline-block rounded-xl bg-cinema-gold px-5 py-2.5 text-xs font-bold text-black">
          Return Home
        </Link>
      </div>
    );
  }

  return <AdminDashboardClient />;
}
