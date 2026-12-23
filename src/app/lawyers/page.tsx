import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, UserCheck } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { LawyerCard } from "@/components/lawyers/LawyerCard";
import { getPublicHomeData } from "@/lib/data/public";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Lawyers",
  description:
    "Explore experienced advocates and legal professionals on VakilforYou. View qualifications, specializations, languages, and book a consultation.",
};

export default async function LawyersPage() {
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

      <main className="flex-1">
        <section className="border-b border-[#F5BD36]/20 bg-[#050505] py-14 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <span className="text-xs font-bold uppercase tracking-widest text-[#F5BD36]">
              Legal Directory
            </span>
            <h1 className="mt-2 font-serif text-4xl font-bold sm:text-5xl">
              Our Legal Professionals
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-neutral-300 sm:text-base">
              Review lawyer profiles, experience, languages, and consultation
              fees, and book directly online.
            </p>
          </div>
        </section>

        <section className="bg-[#F8F8F8] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {homeData.lawyers.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center">
                <UserCheck className="mx-auto h-10 w-10 text-[#F5BD36]" />
                <h2 className="mt-3 text-lg font-bold text-[#050505]">
                  No Lawyer Profiles Published Yet
                </h2>
                <p className="mx-auto mt-2 max-w-lg text-sm text-neutral-600">
                  Only verified and published lawyer profiles are displayed here.
                  Meanwhile, you can book a consultation and our team will
                  connect you with a matching advocate.
                </p>
                <Link
                  href="/book"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#050505] px-6 py-3 text-sm font-bold text-[#F5BD36]"
                >
                  Book Consultation
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {homeData.lawyers.map((lawyer) => (
                  <LawyerCard key={lawyer.id} lawyer={lawyer} />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer settings={homeData.settings} services={homeData.services} />
    </div>
  );
}
