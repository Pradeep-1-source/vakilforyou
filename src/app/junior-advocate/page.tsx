import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageBanner } from "@/components/layout/PageBanner";
import { JuniorAdvocatePortal } from "@/components/forms/JuniorAdvocatePortal";
import { getPublicHomeData } from "@/lib/data/public";
import { getExtendedWebsiteSettings, getPublicLegalResources } from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Junior Advocate Resources & Registration",
  description:
    "Access Vakalat formats, Original Suit formats, Criminal & Bail petition drafts, legal judgments, and register as a Junior Advocate.",
};

export default async function JuniorAdvocatePage() {
  const [homeData, settings, resources, auth] = await Promise.all([
    getPublicHomeData(),
    getExtendedWebsiteSettings(),
    getPublicLegalResources(),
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
        badge="Junior Advocate Portal"
        title="Legal Drafting Formats, Judgments & Junior Registration"
        subtitle="Download court drafting references — Vakalat, Original Suits, Criminal & Bail petitions, and register for chamber support."
      />
      <main className="flex-1 py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <JuniorAdvocatePortal resources={resources} />
        </div>
      </main>
      <Footer settings={settings} services={homeData.services} />
    </div>
  );
}
