import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageBanner } from "@/components/layout/PageBanner";
import { LegalNoticeForm } from "@/components/forms/LegalNoticeForm";
import { getPublicHomeData } from "@/lib/data/public";
import { getExtendedWebsiteSettings } from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Legal Notice Assistance",
  description:
    "Submit your legal dispute and opposite party details for formal legal notice drafting or eligible sponsored notice assistance.",
};

export default async function LegalNoticePage() {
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
        badge="Legal Notice Assistance"
        title="Formal Legal Notice Request"
        subtitle="Provide your grievance, opposite party particulars, and supporting evidence privately. Eligible applicants may apply under sponsored notice assistance."
      />
      <main className="flex-1 py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <LegalNoticeForm aidNote={settings.legal_notice_aid_note} />
        </div>
      </main>
      <Footer settings={settings} services={homeData.services} />
    </div>
  );
}
