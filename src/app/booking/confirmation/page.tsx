import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ArrowRight, ShieldCheck, FileCheck2 } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getPublicHomeData } from "@/lib/data/public";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { verifyBookingConfirmationToken } from "@/lib/razorpay";
import type { Booking, Payment } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Booking Confirmation",
  robots: { index: false, follow: false },
};

export default async function BookingConfirmationPage(props: {
  searchParams: Promise<{ code?: string; token?: string }>;
}) {
  const { code, token } = await props.searchParams;
  const [homeData, auth] = await Promise.all([
    getPublicHomeData(),
    getCurrentUserWithProfile(),
  ]);

  let booking: Booking | null = null;
  let payment: Payment | null = null;
  let accessDenied = false;

  if (code) {
    const adminClient = createSupabaseAdminClient();
    if (adminClient) {
      const { data: bookingRow } = await adminClient
        .from("bookings")
        .select(
          "*, service:services(id, title, slug), service_category:service_categories(id, name, slug), lawyer:lawyers(id, full_name, qualification, specialization)"
        )
        .eq("booking_code", code)
        .maybeSingle();

      if (bookingRow) {
        const typedBooking = bookingRow as Booking;
        const hasValidToken = verifyBookingConfirmationToken(code, token);
        const isOwner =
          Boolean(auth.userId) && typedBooking.user_id === auth.userId;
        const isAdmin = auth.profile?.role === "admin";

        if (hasValidToken || isOwner || isAdmin) {
          booking = typedBooking;
          const { data: paymentRow } = await adminClient
            .from("payments")
            .select("*")
            .eq("booking_id", typedBooking.id)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();
          payment = (paymentRow as Payment | null) ?? null;
        } else {
          accessDenied = true;
        }
      }
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F8F8]">
      <Navbar
        settings={homeData.settings}
        isLoggedIn={Boolean(auth.userId)}
        userRole={auth.profile?.role ?? null}
      />

      <main className="flex-1 py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          {!booking ? (
            <div className="rounded-3xl border border-neutral-200 bg-white p-10 text-center shadow-sm">
              <ShieldCheck className="mx-auto h-12 w-12 text-[#d9a01c]" />
              <h1 className="mt-4 font-serif text-3xl font-bold text-[#050505]">
                {accessDenied
                  ? "Confidential Booking Access Protected"
                  : "Booking Confirmation Not Found"}
              </h1>
              <p className="mt-2 text-sm text-neutral-600">
                {accessDenied
                  ? "For client privacy, booking details require a valid confirmation link or signed-in customer session."
                  : "We could not locate a matching booking reference."}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/book"
                  className="rounded-xl bg-[#050505] px-6 py-3 text-sm font-bold text-[#F5BD36]"
                >
                  Book Consultation
                </Link>
                <Link
                  href="/"
                  className="rounded-xl border border-neutral-300 px-6 py-3 text-sm font-semibold text-[#050505]"
                >
                  Return Home
                </Link>
              </div>
            </div>
          ) : (
            <div className="overflow-hidden rounded-3xl border border-[#F5BD36]/40 bg-white shadow-xl">
              <div className="bg-[#050505] p-8 text-center text-white">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F5BD36]/15 text-[#F5BD36]">
                  <CheckCircle2 className="h-10 w-10" />
                </div>
                <span className="mt-4 inline-block rounded-full bg-[#F5BD36] px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-[#050505]">
                  {booking.payment_status === "Successful"
                    ? "Payment Verified & Booking Confirmed"
                    : `Booking Status: ${booking.booking_status}`}
                </span>
                <h1 className="mt-3 font-serif text-3xl font-bold sm:text-4xl">
                  Thank You, {booking.customer_name}
                </h1>
                <p className="mt-2 text-sm text-neutral-300">
                  Your unique Booking ID is{" "}
                  <strong className="font-mono text-[#F5BD36]">
                    {booking.booking_code}
                  </strong>
                </p>
              </div>

              <div className="space-y-6 p-8">
                <div className="grid gap-4 rounded-2xl border border-neutral-200 bg-[#F8F8F8] p-6 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-bold uppercase text-neutral-500">
                      Booking ID
                    </p>
                    <p className="font-mono font-bold text-[#050505]">
                      {booking.booking_code}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-neutral-500">
                      Legal Service
                    </p>
                    <p className="font-semibold text-[#050505]">
                      {booking.legal_problem_title}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-neutral-500">
                      Assigned Lawyer
                    </p>
                    <p className="font-semibold text-[#050505]">
                      {booking.lawyer?.full_name ||
                        "Will be assigned by VakilforYou team"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-neutral-500">
                      Consultation Fee Paid
                    </p>
                    <p className="font-bold text-[#050505]">
                      ₹{booking.consultation_fee.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-neutral-500">
                      Payment Status
                    </p>
                    <p className="font-semibold text-emerald-700">
                      {booking.payment_status}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-neutral-500">
                      Preferred Schedule
                    </p>
                    <p className="font-semibold text-[#050505]">
                      {[booking.preferred_date, booking.preferred_slot]
                        .filter(Boolean)
                        .join(" • ") || "Flexible / Earliest Available"}
                    </p>
                  </div>
                  {payment?.razorpay_payment_id && (
                    <div>
                      <p className="text-xs font-bold uppercase text-neutral-500">
                        Razorpay Payment ID
                      </p>
                      <p className="font-mono text-xs text-[#050505]">
                        {payment.razorpay_payment_id}
                      </p>
                    </div>
                  )}
                  {payment?.razorpay_order_id && (
                    <div>
                      <p className="text-xs font-bold uppercase text-neutral-500">
                        Razorpay Order ID
                      </p>
                      <p className="font-mono text-xs text-[#050505]">
                        {payment.razorpay_order_id}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-neutral-200 bg-white p-4 text-xs text-neutral-600">
                  <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-[#d9a01c]" />
                  <p>
                    Please save your Booking ID{" "}
                    <strong className="text-[#050505]">
                      {booking.booking_code}
                    </strong>{" "}
                    for reference. Our coordinator will reach out on{" "}
                    <strong className="text-[#050505]">
                      {booking.customer_phone}
                    </strong>{" "}
                    and <strong className="text-[#050505]">{booking.customer_email}</strong>{" "}
                    to confirm your consultation call.
                  </p>
                </div>

                <div className="flex flex-wrap justify-between gap-3 pt-2">
                  <Link
                    href="/"
                    className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 px-6 py-3 text-sm font-semibold text-[#050505] hover:border-[#050505]"
                  >
                    Return to Homepage
                  </Link>
                  <Link
                    href="/book"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#050505] px-6 py-3 text-sm font-bold text-[#F5BD36]"
                  >
                    Book Another Consultation
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer settings={homeData.settings} services={homeData.services} />
    </div>
  );
}
