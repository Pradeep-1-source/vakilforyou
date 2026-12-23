import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageBanner } from "@/components/layout/PageBanner";
import { ImportantLinksDirectory } from "@/components/links/ImportantLinksDirectory";
import { getPublicHomeData } from "@/lib/data/public";
import { getExtendedWebsiteSettings, getPublicImportantLinks } from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Important Government, Police & Court Links",
  description:
    "Verified official portals for Police, District Collector, RDO, Tahsildar, VAO, District/High/Supreme Courts, Case Status, Judgments, RTI, and Law Admissions.",
};

export default async function ImportantLinksPage() {
  const [homeData, settings, links, auth] = await Promise.all([
    getPublicHomeData(),
    getExtendedWebsiteSettings(),
    getPublicImportantLinks(),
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
        badge="Official Citizen Directory"
        title="Important Government, Revenue & Court Links"
        subtitle="Direct access to verified official Indian and Tamil Nadu portals across Police, Revenue, Courts, Case Status, Judgments, RTI, Government Orders, and Law Admissions."
      />
      <main className="flex-1 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ImportantLinksDirectory links={links} />
        </div>
      </main>
      <Footer settings={settings} services={homeData.services} />
    </div>
  );
}
