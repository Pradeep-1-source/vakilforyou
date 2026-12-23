import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getPublicHomeData } from "@/lib/data/public";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "Consultation cancellation and refund policy for VakilforYou.",
};

export default async function RefundPolicyPage() {
  const [homeData, auth] = await Promise.all([
    getPublicHomeData(),
    getCurrentUserWithProfile(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar
        settings={homeData.settings}
        isLoggedIn={Boolean(auth.userId)}
        userRole={auth.profile?.role ?? null}
      />
      <main className="flex-1 bg-[#F8F8F8] py-14">
        <article className="mx-auto max-w-4xl rounded-3xl border border-neutral-200 bg-white p-8 shadow-sm sm:p-12">
          <h1 className="font-serif text-3xl font-bold text-[#050505] sm:text-4xl">
            Refund Policy
          </h1>
          <p className="mt-2 text-xs text-neutral-500">
            VakilforYou — All Problem One Solution
          </p>
          <div className="mt-6 space-y-5 text-sm leading-relaxed text-neutral-700">
            <h2 className="text-lg font-bold text-[#050505]">
              1. Failed or Duplicate Payments
            </h2>
            <p>
              If your payment fails or an amount is debited without booking
              confirmation, the transaction is typically reversed automatically by
              your bank or payment provider within 5–7 business days. For
              verified duplicate payments on the same booking, a full refund is
              issued to the original payment method.
            </p>
            <h2 className="text-lg font-bold text-[#050505]">
              2. Rescheduling & Cancellation
            </h2>
            <p>
              If you need to reschedule your consultation prior to the session
              taking place, please contact our support team with your Booking ID.
              Approved refunds for unfulfilled consultations are processed back
              to the original Razorpay payment instrument within 5–7 working
              days.
            </p>
            <h2 className="text-lg font-bold text-[#050505]">
              3. Refund Assistance
            </h2>
            <p>
              To request a refund or rescheduling, write to{" "}
              <strong className="text-[#050505]">
                {homeData.settings.contact_email}
              </strong>{" "}
              with your Booking ID and Razorpay Payment ID.
            </p>
          </div>
        </article>
      </main>
      <Footer settings={homeData.settings} services={homeData.services} />
    </div>
  );
}
