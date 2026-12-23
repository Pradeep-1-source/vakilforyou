import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  CalendarCheck,
  FileText,
  Lock,
  PhoneCall,
  Scale,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { getPublicHomeData } from "@/lib/data/public";
import { getExtendedWebsiteSettings } from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { getDashboardPathForRole } from "@/lib/role-routing";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import type { Booking } from "@/types/database";
import type { ExtendedEnquiry } from "@/types/upgrade";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Client Dashboard — VakilforYou",
  robots: { index: false, follow: false },
};

export default async function ClientDashboardPage() {
  const [auth, homeData, settings] = await Promise.all([
    getCurrentUserWithProfile(),
    getPublicHomeData(),
    getExtendedWebsiteSettings(),
  ]);

  if (!auth.userId) {
    redirect("/login?next=/dashboard/client");
  }

  const role = auth.profile?.role ?? "customer";
  if (role !== "client" && role !== "customer") {
    redirect(getDashboardPathForRole(role));
  }

  const adminClient = createSupabaseAdminClient();
  const serverClient = await createSupabaseServerClient();
  const reader = adminClient ?? serverClient;

  let bookings: Booking[] = [];
  let enquiries: ExtendedEnquiry[] = [];

  if (reader) {
    const [bRes, eRes] = await Promise.all([
      reader
        .from("bookings")
        .select(
          "*, service:services(id, title, slug), lawyer:lawyers(id, full_name, qualification, specialization)"
        )
        .eq("user_id", auth.userId)
        .order("created_at", { ascending: false }),
      reader
        .from("enquiries")
        .select("*")
        .or(
          auth.email
            ? `user_id.eq.${auth.userId},email.eq.${auth.email}`
            : `user_id.eq.${auth.userId}`
        )
        .order("created_at", { ascending: false }),
    ]);
    bookings = (bRes.data as Booking[] | null) ?? [];
    enquiries = (eRes.data as ExtendedEnquiry[] | null) ?? [];
  }

  return (
    <DashboardShell
      settings={settings}
      services={homeData.services}
      userRole={role}
      userName={auth.profile?.full_name || auth.email || "Client"}
      userEmail={auth.email || ""}
      roleBadge="Client Dashboard • Looking for an Advocate"
    >
      <div className="space-y-8">
        {/* Next Step Consultation Banner */}
        <div className="flex flex-col justify-between gap-6 rounded-3xl border border-[#F5BD36]/50 bg-[#FFFDF5] p-6 shadow-sm lg:flex-row lg:items-center sm:p-8">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-[#15803D]">
              Optional Next Step • Fixed ₹99 Consultation
            </span>
            <h2 className="font-serif text-2xl font-bold text-[#092B50]">
              Connect With a Verified Advocate for Your Legal Matter
            </h2>
            <p className="max-w-2xl text-sm text-neutral-600">
              Your client account and legal enquiry details are handled confidentially. Whenever you are ready, book a ₹99 consultation or schedule an appointment.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/talk-to-a-lawyer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#092B50] px-5 py-3 text-sm font-bold text-[#F5BD36] transition hover:bg-[#050505]"
            >
              <PhoneCall className="h-4 w-4" />
              Consult a Lawyer (₹99)
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/enquiry"
              className="inline-flex items-center gap-2 rounded-xl border border-[#092B50]/30 bg-white px-4 py-3 text-xs font-bold text-[#092B50] hover:border-[#092B50]"
            >
              Submit Another Legal Problem
            </Link>
            <Link
              href="/appointments"
              className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 py-3 text-xs font-bold text-[#050505] hover:border-[#092B50]"
            >
              <CalendarCheck className="h-4 w-4 text-[#d9a01c]" />
              Appointment Calendar
            </Link>
          </div>
        </div>

        {/* Submitted Legal Enquiries */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#092B50]">
              <Scale className="h-5 w-5 text-[#F5BD36]" />
              Your Submitted Legal Enquiries ({enquiries.length})
            </h2>
          </div>

          {enquiries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center">
              <p className="text-sm text-neutral-600">
                No legal enquiries submitted under this account yet.
              </p>
              <Link
                href="/enquiry"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#092B50] px-5 py-2.5 text-xs font-bold text-[#F5BD36]"
              >
                Submit a Legal Matter
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {enquiries.map((eq) => (
                <div
                  key={eq.id}
                  className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#092B50]">
                      {eq.enquiry_code || eq.id.slice(0, 8).toUpperCase()}
                    </span>
                    <span className="rounded-full bg-[#F7FAFF] px-2.5 py-0.5 text-xs font-bold text-[#092B50]">
                      {eq.status}
                    </span>
                  </div>
                  <h3 className="mt-2 font-serif text-lg font-bold text-[#050505]">
                    {eq.legal_problem}
                  </h3>
                  {(eq.district || eq.police_station || eq.nearby_court) && (
                    <p className="mt-1 text-xs text-neutral-500">
                      {[eq.district, eq.taluk, eq.police_station, eq.nearby_court]
                        .filter(Boolean)
                        .join(" • ")}
                    </p>
                  )}
                  <p className="mt-2 text-xs leading-relaxed text-neutral-700 line-clamp-3">
                    {eq.message}
                  </p>
                  <p className="mt-3 flex items-center gap-1.5 text-[11px] text-neutral-400">
                    <Lock className="h-3 w-3" />
                    Confidential submission •{" "}
                    {new Date(eq.created_at).toLocaleDateString("en-IN")}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Paid Consultation Bookings History */}
        <section className="space-y-4">
          <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#092B50]">
            <FileText className="h-5 w-5 text-[#F5BD36]" />
            Consultation Bookings ({bookings.length})
          </h2>

          {bookings.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center">
              <p className="text-sm text-neutral-600">
                No paid consultation bookings recorded yet.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#092B50]">
                        {b.booking_code}
                      </span>
                      <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-bold">
                        {b.booking_status}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          b.payment_status === "Successful"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        Payment: {b.payment_status}
                      </span>
                    </div>
                    <h3 className="mt-1 font-bold text-[#050505]">
                      {b.legal_problem_title}
                    </h3>
                    <p className="mt-1 flex items-center gap-1 text-xs text-neutral-500">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(b.created_at).toLocaleDateString("en-IN", {
                        dateStyle: "medium",
                      })}
                    </p>
                  </div>
                  <Link
                    href={`/booking/confirmation?code=${encodeURIComponent(
                      b.booking_code
                    )}`}
                    className="rounded-xl border border-[#092B50] px-4 py-2 text-xs font-bold text-[#092B50] hover:bg-[#092B50] hover:text-white"
                  >
                    View Details
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
