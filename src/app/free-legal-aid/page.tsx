import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageBanner } from "@/components/layout/PageBanner";
import { FreeLegalAidForm } from "@/components/forms/FreeLegalAidForm";
import { getPublicHomeData } from "@/lib/data/public";
import { getExtendedWebsiteSettings } from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Free Legal Aid Assistance",
  description:
    "Learn about Free Legal Aid eligibility and submit a confidential assistance request with income proof.",
};

export default async function FreeLegalAidPage() {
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
        badge="Pro Bono & Welfare Support"
        title="Free Legal Aid Assistance"
        subtitle="Supporting eligible citizens facing financial hardship with confidential Site Blueprint resources and pro bono advocate referrals."
      />
      <main className="flex-1 py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <FreeLegalAidForm eligibilityText={settings.free_legal_aid_eligibility} />
        </div>
      </main>
      <Footer settings={settings} services={homeData.services} />
    </div>
  );
}
