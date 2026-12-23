import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getPublicHomeData } from "@/lib/data/public";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Terms and Conditions for using the VakilforYou platform.",
};

export default async function TermsPage() {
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
            Terms and Conditions
          </h1>
          <p className="mt-2 text-xs text-neutral-500">
            VakilforYou — All Problem One Solution
          </p>
          <div className="mt-6 space-y-5 text-sm leading-relaxed text-neutral-700">
            <p>
              By accessing VakilforYou and booking a consultation, you agree to
              provide accurate contact details and truthful background
              information for your legal query.
            </p>
            <h2 className="text-lg font-bold text-[#050505]">
              1. Scope of Online Consultation
            </h2>
            <p>
              The consultation fee covers an initial legal consultation session
              for guidance and evaluation of your legal matter. Formal drafting,
              notarization, court appearances, or ongoing litigation services are
              separately scoped and agreed upon if required.
            </p>
            <h2 className="text-lg font-bold text-[#050505]">
              2. Booking Confirmation
            </h2>
            <p>
              A consultation booking is confirmed only upon successful
              server-side verification of your Razorpay payment and generation of
              a valid Booking ID.
            </p>
            <h2 className="text-lg font-bold text-[#050505]">
              3. Support & Queries
            </h2>
            <p>
              For assistance with your booking, contact{" "}
              <strong className="text-[#050505]">
                {homeData.settings.contact_email}
              </strong>{" "}
              or call{" "}
              <strong className="text-[#050505]">
                {homeData.settings.contact_phone}
              </strong>
              .
            </p>
          </div>
        </article>
      </main>
      <Footer settings={homeData.settings} services={homeData.services} />
    </div>
  );
}
