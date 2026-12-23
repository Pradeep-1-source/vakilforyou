import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageBanner } from "@/components/layout/PageBanner";
import { ClientEnquiryMultiStep } from "@/components/forms/ClientEnquiryMultiStep";
import { getPublicHomeData } from "@/lib/data/public";
import { getExtendedWebsiteSettings } from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Looking for an Advocate — Confidential Client Enquiry",
  description:
    "Submit your legal problem, district, nearby police station/court, supporting documents, and voice message confidentially to VakilforYou.",
};

export default async function ClientEnquiryPage() {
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
        badge="Looking for an Advocate?"
        title="Client Legal Enquiry Form"
        subtitle="Share your personal details, local police station & nearby court jurisdiction, opposite party district, documents, photos, or a voice recording privately."
      />
      <main className="flex-1 py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <ClientEnquiryMultiStep />
        </div>
      </main>
      <Footer settings={settings} services={homeData.services} />
    </div>
  );
}
