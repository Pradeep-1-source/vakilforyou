import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { JuniorDashboardClient } from "@/components/dashboard/JuniorDashboardClient";
import { getPublicHomeData } from "@/lib/data/public";
import { getExtendedWebsiteSettings, getPublicLegalResources } from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { getDashboardPathForRole } from "@/lib/role-routing";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { JuniorAdvocateRegistration } from "@/types/upgrade";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Junior Advocate Dashboard — VakilforYou",
  robots: { index: false, follow: false },
};

export default async function JuniorAdvocateDashboardPage() {
  const [auth, homeData, settings, resources] = await Promise.all([
    getCurrentUserWithProfile(),
    getPublicHomeData(),
    getExtendedWebsiteSettings(),
    getPublicLegalResources(),
  ]);

  if (!auth.userId) {
    redirect("/login?next=/dashboard/junior-advocate");
  }

  const role = auth.profile?.role ?? "customer";
  if (role !== "junior_advocate") {
    redirect(getDashboardPathForRole(role));
  }

  const adminClient = createSupabaseAdminClient();
  let reg: JuniorAdvocateRegistration | null = null;

  if (adminClient) {
    const { data } = await adminClient
      .from("junior_advocate_registrations")
      .select("*")
      .or(
        auth.email
          ? `user_id.eq.${auth.userId},email.eq.${auth.email}`
          : `user_id.eq.${auth.userId}`
      )
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    reg = (data as JuniorAdvocateRegistration | null) ?? null;
  }

  return (
    <DashboardShell
      settings={settings}
      services={homeData.services}
      userRole={role}
      userName={reg?.full_name || auth.profile?.full_name || "Junior Advocate"}
      userEmail={auth.email || ""}
      roleBadge="Junior Advocate Dashboard"
      referenceCode={reg?.registration_code}
      statusBadge={reg?.status}
    >
      <div className="space-y-8">
        {reg && (
          <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs">
            <div className="grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <span className="font-bold uppercase text-neutral-500">Enrolment</span>
                <p className="mt-1 text-sm font-bold text-[#092B50]">
                  {reg.enrolment_number || "—"} ({reg.enrolment_year || "—"})
                </p>
              </div>
              <div>
                <span className="font-bold uppercase text-neutral-500">Court &amp; Location</span>
                <p className="mt-1 text-sm font-semibold text-[#050505]">
                  {reg.court_name || reg.court_location || "—"} • {reg.district}
                </p>
              </div>
              <div>
                <span className="font-bold uppercase text-neutral-500">Practice Mode</span>
                <p className="mt-1 text-sm font-semibold text-[#050505]">
                  {reg.office_or_individual || "—"}
                </p>
              </div>
              <div>
                <span className="font-bold uppercase text-neutral-500">Native Place</span>
                <p className="mt-1 text-sm font-semibold text-[#050505]">
                  {reg.native_place || reg.district}
                </p>
              </div>
            </div>
          </section>
        )}

        <JuniorDashboardClient resources={resources} />
      </div>
    </DashboardShell>
  );
}
