import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { getWebsiteSettings } from "@/lib/data/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const [auth, settings] = await Promise.all([
    getCurrentUserWithProfile(),
    getWebsiteSettings(),
  ]);

  if (!auth.userId) {
    redirect("/login?next=/admin");
  }

  if (!auth.profile || auth.profile.role !== "admin") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F8F8] px-4 text-center">
        <div className="max-w-md rounded-3xl border border-red-200 bg-white p-8 shadow-lg">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-bold text-[#050505]">
            Access Denied
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            You do not have permission to access this area.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/account"
              className="rounded-xl bg-[#050505] px-5 py-2.5 text-xs font-bold text-[#F5BD36]"
            >
              My Account
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-neutral-300 px-5 py-2.5 text-xs font-semibold text-[#050505]"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminShell
      adminName={auth.profile.full_name || "Administrator"}
      adminEmail={auth.email || auth.profile.email || ""}
      logoUrl={settings.logo_url}
    />
  );
}
