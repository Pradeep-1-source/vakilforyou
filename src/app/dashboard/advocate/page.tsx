import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Globe,
  HeartHandshake,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { getPublicHomeData } from "@/lib/data/public";
import { getExtendedWebsiteSettings } from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { getDashboardPathForRole } from "@/lib/role-routing";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { AdvocateRegistration } from "@/types/upgrade";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Advocate Dashboard — VakilforYou",
  robots: { index: false, follow: false },
};

export default async function AdvocateDashboardPage() {
  const [auth, homeData, settings] = await Promise.all([
    getCurrentUserWithProfile(),
    getPublicHomeData(),
    getExtendedWebsiteSettings(),
  ]);

  if (!auth.userId) {
    redirect("/login?next=/dashboard/advocate");
  }

  const role = auth.profile?.role ?? "customer";
  if (role !== "advocate" && role !== "lawyer") {
    redirect(getDashboardPathForRole(role));
  }

  const adminClient = createSupabaseAdminClient();
  let reg: AdvocateRegistration | null = null;
  let openBookingsCount = 0;

  if (adminClient) {
    const { data } = await adminClient
      .from("advocate_registrations")
      .select("*")
      .or(
        auth.email
          ? `user_id.eq.${auth.userId},email.eq.${auth.email}`
          : `user_id.eq.${auth.userId}`
      )
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    reg = (data as AdvocateRegistration | null) ?? null;

    if (reg?.status === "Approved") {
      const { count } = await adminClient
        .from("enquiries")
        .select("id", { count: "exact", head: true })
        .in("status", ["New", "Contacted"]);
      openBookingsCount = count ?? 0;
    }
  }

  const status = reg?.status ?? "Pending";

  return (
    <DashboardShell
      settings={settings}
      services={homeData.services}
      userRole={role}
      userName={reg?.full_name || auth.profile?.full_name || "Advocate"}
      userEmail={auth.email || ""}
      roleBadge="Advocate Dashboard"
      referenceCode={reg?.registration_code}
      statusBadge={status}
    >
      <div className="space-y-8">
        {/* Verification Status Banner */}
        {status === "Approved" ? (
          <div className="flex items-start gap-4 rounded-3xl border border-emerald-300 bg-emerald-50 p-6 text-emerald-950">
            <ShieldCheck className="mt-0.5 h-7 w-7 shrink-0 text-emerald-700" />
            <div>
              <h2 className="font-serif text-xl font-bold">
                Verified Advocate Account
              </h2>
              <p className="mt-1 text-sm text-emerald-800">
                Your Bar Council credentials have been verified by VakilforYou Administration. You are eligible to receive client assignments and Free Legal Aid referrals.
              </p>
            </div>
          </div>
        ) : status === "Rejected" ? (
          <div className="flex items-start gap-4 rounded-3xl border border-red-300 bg-red-50 p-6 text-red-950">
            <ShieldAlert className="mt-0.5 h-7 w-7 shrink-0 text-red-700" />
            <div>
              <h2 className="font-serif text-xl font-bold">
                Verification Declined / Update Needed
              </h2>
              <p className="mt-1 text-sm text-red-800">
                {reg?.admin_remarks ||
                  "Please contact VakilforYou Support at 8122570684 regarding your Bar Council credential review."}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-4 rounded-3xl border border-amber-300 bg-amber-50 p-6 text-amber-950">
            <Clock className="mt-0.5 h-7 w-7 shrink-0 text-amber-700" />
            <div>
              <h2 className="font-serif text-xl font-bold">
                Registration Submitted — Pending Admin Verification
              </h2>
              <p className="mt-1 text-sm text-amber-900">
                Thank you for registering with VakilforYou. Client enquiries and public listing in Our Associates remain locked until an administrator reviews and approves your Bar Council credentials.
              </p>
            </div>
          </div>
        )}

        {/* Profile Credentials Summary */}
        {reg && (
          <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
            <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#092B50]">
              <Scale className="h-5 w-5 text-[#F5BD36]" />
              Advocate Profile Details
            </h2>
            <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <p className="text-xs font-bold uppercase text-neutral-500">Enrolment Number</p>
                <p className="font-semibold text-[#050505]">{reg.enrolment_number} ({reg.enrolment_year})</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-neutral-500">Practising District</p>
                <p className="font-semibold text-[#050505]">{reg.district}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-neutral-500">Area of Specialisation</p>
                <p className="font-semibold text-[#050505]">{reg.specialization}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-neutral-500">Years of Practice</p>
                <p className="font-semibold text-[#050505]">{reg.years_of_practice} Years</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-neutral-500">Free Legal Aid Volunteer</p>
                <p className="inline-flex items-center gap-1.5 font-semibold text-[#092B50]">
                  <HeartHandshake className="h-4 w-4 text-[#F5BD36]" />
                  {reg.free_legal_aid_interest ? "Opted In" : "Not Opted In"}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Advocate Workspace Cards */}
        <section className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-neutral-200 bg-white p-6">
            <CheckCircle2 className="h-6 w-6 text-[#092B50]" />
            <h3 className="mt-3 font-serif text-lg font-bold text-[#092B50]">
              Client Enquiries Access
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
              {status === "Approved"
                ? `Your account is verified. Currently ${openBookingsCount} open client matters are being coordinated by the admin desk.`
                : "Available after administrator verification of your Bar Council enrolment details."}
            </p>
          </div>

          <Link
            href="/important-links"
            className="rounded-2xl border border-neutral-200 bg-[#FFFDF5] p-6 transition hover:border-[#F5BD36]"
          >
            <Globe className="h-6 w-6 text-[#092B50]" />
            <h3 className="mt-3 font-serif text-lg font-bold text-[#092B50]">
              Official Court &amp; Case Status Links
            </h3>
            <p className="mt-1.5 text-xs text-neutral-600">
              Access High Court, Supreme Court, eCourts Case Status, Judgment Download, and Revenue portals.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#092B50]">
              Open Directory <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            href="/associates"
            className="rounded-2xl border border-neutral-200 bg-[#F7FAFF] p-6 transition hover:border-[#092B50]"
          >
            <Scale className="h-6 w-6 text-[#092B50]" />
            <h3 className="mt-3 font-serif text-lg font-bold text-[#092B50]">
              Our Associates Network
            </h3>
            <p className="mt-1.5 text-xs text-neutral-600">
              View verified associates published across the VakilforYou platform.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#092B50]">
              View Associates <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </section>
      </div>
    </DashboardShell>
  );
}
