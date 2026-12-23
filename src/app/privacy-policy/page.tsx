import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getPublicHomeData } from "@/lib/data/public";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for VakilforYou — All Problem One Solution.",
};

export default async function PrivacyPolicyPage() {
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
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-neutral-500">
            VakilforYou — All Problem One Solution
          </p>
          <div className="mt-6 space-y-5 text-sm leading-relaxed text-neutral-700">
            <p>
              VakilforYou respects your privacy and is committed to protecting the
              personal and case-related information you share when submitting an
              enquiry or booking a legal consultation.
            </p>
            <h2 className="text-lg font-bold text-[#050505]">
              1. Information We Collect
            </h2>
            <p>
              We collect only the details necessary to coordinate your legal
              consultation, including your name, phone number, email address,
              city/state, preferred language, and a brief summary of your legal
              issue. Payment transactions are processed securely via Razorpay; we
              do not store raw card numbers or banking passwords.
            </p>
            <h2 className="text-lg font-bold text-[#050505]">
              2. Strict Confidentiality & Access Control
            </h2>
            <p>
              Customer consultation details and enquiries are stored securely in
              our database with Row Level Security policies and are never
              published or exposed publicly. Only authorized coordinators and the
              assigned legal professional access your booking information.
            </p>
            <h2 className="text-lg font-bold text-[#050505]">
              3. Contact for Privacy Queries
            </h2>
            <p>
              For data access or deletion requests, please email{" "}
              <strong className="text-[#050505]">
                {homeData.settings.contact_email}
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
