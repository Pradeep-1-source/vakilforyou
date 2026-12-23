import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageBanner } from "@/components/layout/PageBanner";
import { LegalOpinionForm } from "@/components/forms/LegalOpinionForm";
import { getPublicHomeData } from "@/lib/data/public";
import { getExtendedWebsiteSettings } from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Property Legal Opinion",
  description:
    "Submit Property Document Number, Survey Number, Patta Number, EC Number, and property papers for confidential legal scrutiny.",
};

export default async function LegalOpinionPage() {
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
        badge="Property Title Verification"
        title="Property Legal Opinion"
        subtitle="Provide your Document Number, Survey Number, Patta Number, EC Number, property location, and scanned property papers securely."
      />
      <main className="flex-1 py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <LegalOpinionForm />
        </div>
      </main>
      <Footer settings={settings} services={homeData.services} />
    </div>
  );
}
