import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageBanner } from "@/components/layout/PageBanner";
import { LawStudentForm } from "@/components/forms/LawStudentForm";
import { getPublicHomeData } from "@/lib/data/public";
import { getExtendedWebsiteSettings } from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Law Student Internships & Enrolment Assistance",
  description:
    "Apply for Advocate Office Internships, Judge Chamber Internships, and Bar Council enrolment guidance with VakilforYou.",
};

export default async function LawStudentPage() {
  const [homeData, settings, auth] = await Promise.all([
    getPublicHomeData(),
    getExtendedWebsiteSettings(),
    getCurrentUserWithProfile(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F8F8]">
      <Navbar
        settings={settings}
        isLoggedIn={Boolean(auth.userId)}
        userRole={auth.profile?.role ?? null}
      />
      <PageBanner
        badge="Law Student Program"
        title="Internships & Bar Council Enrolment Assistance"
        subtitle="3-Year & 5-Year LL.B. students can apply for advocate office internships, judicial chamber opportunities, and enrolment guidance."
      />
      <main className="flex-1 py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <LawStudentForm />
        </div>
      </main>
      <Footer settings={settings} services={homeData.services} />
    </div>
  );
}
