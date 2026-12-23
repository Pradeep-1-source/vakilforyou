import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Clock,
  GraduationCap,
  HelpCircle,
  Landmark,
  Scale,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { getPublicHomeData } from "@/lib/data/public";
import { getExtendedWebsiteSettings } from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { getDashboardPathForRole } from "@/lib/role-routing";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { LawStudentRegistration } from "@/types/upgrade";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Law Student Dashboard — VakilforYou",
  robots: { index: false, follow: false },
};

export default async function LawStudentDashboardPage() {
  const [auth, homeData, settings] = await Promise.all([
    getCurrentUserWithProfile(),
    getPublicHomeData(),
    getExtendedWebsiteSettings(),
  ]);

  if (!auth.userId) {
    redirect("/login?next=/dashboard/law-student");
  }

  const role = auth.profile?.role ?? "customer";
  if (role !== "law_student") {
    redirect(getDashboardPathForRole(role));
  }

  const adminClient = createSupabaseAdminClient();
  let reg: LawStudentRegistration | null = null;

  if (adminClient) {
    const { data } = await adminClient
      .from("law_student_registrations")
      .select("*")
      .or(
        auth.email
          ? `user_id.eq.${auth.userId},email.eq.${auth.email}`
          : `user_id.eq.${auth.userId}`
      )
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    reg = (data as LawStudentRegistration | null) ?? null;
  }

  return (
    <DashboardShell
      settings={settings}
      services={homeData.services}
      userRole={role}
      userName={reg?.full_name || auth.profile?.full_name || "Law Student"}
      userEmail={auth.email || ""}
      roleBadge="Law Student Dashboard"
      referenceCode={reg?.registration_code}
      statusBadge={reg?.status}
    >
      <div className="space-y-8">
        {/* Academic Profile Summary */}
        {reg && (
          <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
            <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#092B50]">
              <GraduationCap className="h-5 w-5 text-[#F5BD36]" />
              Your Academic &amp; Internship Profile
            </h2>
            <div className="mt-4 grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <span className="font-bold uppercase text-neutral-500">College Name</span>
                <p className="mt-1 text-sm font-bold text-[#050505]">{reg.college_name}</p>
              </div>
              <div>
                <span className="font-bold uppercase text-neutral-500">Course &amp; Year</span>
                <p className="mt-1 text-sm font-semibold text-[#050505]">
                  {reg.course} • {reg.current_year}
                </p>
              </div>
              <div>
                <span className="font-bold uppercase text-neutral-500">Preferred Internship Type</span>
                <p className="mt-1 text-sm font-semibold text-[#092B50]">
                  {reg.preferred_internship_type || reg.career_interest || "—"}
                </p>
              </div>
              <div>
                <span className="font-bold uppercase text-neutral-500">Application Status</span>
                <p className="mt-1 text-sm font-bold text-[#092B50]">{reg.status}</p>
              </div>
            </div>
          </section>
        )}

        {/* 6 Required Student Dashboard Modules */}
        <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* 1. Internship Opportunities */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs">
            <Briefcase className="h-6 w-6 text-[#092B50]" />
            <h3 className="mt-3 font-serif text-lg font-bold text-[#092B50]">
              Internship Opportunities
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-600">
              Your internship application ({reg?.registration_code || "Active"}) is in{" "}
              <strong>{reg?.status || "Pending"}</strong> status. Our coordination team matches shortlisted students with open chambers based on district and academic availability.
            </p>
          </div>

          {/* 2. Advocate Office Opportunities */}
          <div className="rounded-2xl border border-neutral-200 bg-[#FFFDF5] p-6 shadow-xs">
            <Building2 className="h-6 w-6 text-[#092B50]" />
            <h3 className="mt-3 font-serif text-lg font-bold text-[#092B50]">
              Advocate Office Opportunities
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-600">
              Gain hands-on exposure to trial court drafting, client conferencing, vakalat filings, and Senior Advocate chamber research across Civil, Criminal, and High Court practices.
            </p>
          </div>

          {/* 3. Judge Chamber Internship Information */}
          <div className="rounded-2xl border border-neutral-200 bg-[#F7FAFF] p-6 shadow-xs">
            <Landmark className="h-6 w-6 text-[#092B50]" />
            <h3 className="mt-3 font-serif text-lg font-bold text-[#092B50]">
              Judge Chamber Internship Information
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-600">
              Learn eligibility timelines, official application windows, research brief preparation, and etiquette guidelines for High Court and Supreme Court judicial clerkships/internships.
            </p>
          </div>

          {/* 4. Enrolment Assistance */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs">
            <Scale className="h-6 w-6 text-[#092B50]" />
            <h3 className="mt-3 font-serif text-lg font-bold text-[#092B50]">
              Enrolment Assistance
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-600">
              Checklist for State Bar Council enrolment, All India Bar Examination (AIBE) preparation steps, and required degree/provisional attestation documents.
            </p>
            <Link
              href="/important-links"
              className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#092B50] hover:text-[#d9a01c]"
            >
              View Official Law &amp; Admission Links <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* 5. Law Student Resources */}
          <div className="rounded-2xl border border-neutral-200 bg-[#FFFDF5] p-6 shadow-xs">
            <BookOpen className="h-6 w-6 text-[#092B50]" />
            <h3 className="mt-3 font-serif text-lg font-bold text-[#092B50]">
              Law Student Resources
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-600">
              Access verified e-SCR judgment repositories, India Code statutes, court video conferencing portals, and drafting references.
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Link
                href="/junior-advocate"
                className="text-xs font-bold text-[#092B50] underline"
              >
                Reference Formats
              </Link>
              <Link
                href="/important-links"
                className="text-xs font-bold text-[#092B50] underline"
              >
                Judgment Portals
              </Link>
            </div>
          </div>

          {/* 6. Subject Doubt Clarification (Coming Soon) */}
          <div className="rounded-2xl border border-dashed border-[#092B50]/30 bg-white p-6">
            <div className="flex items-center justify-between">
              <HelpCircle className="h-6 w-6 text-[#092B50]" />
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900">
                <Clock className="h-3 w-3" /> Coming Soon
              </span>
            </div>
            <h3 className="mt-3 font-serif text-lg font-bold text-[#092B50]">
              Subject Doubt Clarification
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-600">
              Dedicated subject-wise Q&amp;A sessions for Constitutional Law, BNSS/CrPC, BNS/IPC, Evidence Act/BSA, CPC, and Property Law are launching soon.
            </p>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
