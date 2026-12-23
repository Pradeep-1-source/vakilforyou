import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageBanner } from "@/components/layout/PageBanner";
import { WorkFromHomeForm } from "@/components/forms/WorkFromHomeForm";
import { getPublicHomeData } from "@/lib/data/public";
import { getExtendedWebsiteSettings } from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Work From Home Opportunities",
  description:
    "Apply for Telecalling, Office-Related Assistance, and remote coordination opportunities at VakilforYou.",
};

export default async function WorkFromHomePage() {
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
        badge="Career & Remote Roles"
        title="Work From Home Opportunities"
        subtitle="Explore telecalling, office-related assistance, and other flexible roles supporting VakilforYou."
      />
      <main className="flex-1 py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <WorkFromHomeForm />
        </div>
      </main>
      <Footer settings={settings} services={homeData.services} />
    </div>
  );
}
