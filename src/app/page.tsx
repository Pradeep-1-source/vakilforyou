import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { ConsultExpertSection } from "@/components/home/ConsultExpertSection";
import { HomepageUpgradeSections } from "@/components/home/HomepageUpgradeSections";
import { getPublicHomeData } from "@/lib/data/public";
import {
  getExtendedWebsiteSettings,
  getPublicAssociates,
  getPublicImportantLinks,
} from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "VakilforYou — All Problem One Solution | Expert Legal Assistance",
  description:
    "ALL PROBLEMS, ONE SOLUTION – VAKIL FOR YOU. Your Unpaid Personal Assistant for All Your Difficult Times.",
};

export default async function HomePage() {
  const [homeData, settings, associates, importantLinks, auth] = await Promise.all([
    getPublicHomeData(),
    getExtendedWebsiteSettings(),
    getPublicAssociates(),
    getPublicImportantLinks(),
    getCurrentUserWithProfile(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* 1. Premium Navigation & Header */}
      <Navbar
        settings={settings}
        isLoggedIn={Boolean(auth.userId)}
        userRole={auth.profile?.role ?? null}
      />

      <main className="flex-1">
        {/* 2. Hero Section */}
        <HeroSection
          settings={settings}
          services={homeData.services}
          categories={homeData.categories}
        />

        {/* Consult an Expert */}
        <ConsultExpertSection />

        {/* 3 to 18. Upgrade Sections */}
        <HomepageUpgradeSections
          settings={settings}
          categories={homeData.categories}
          services={homeData.services}
          associates={associates}
          importantLinks={importantLinks}
          faqs={homeData.generalFaqs}
          configured={homeData.configured}
        />
      </main>

      {/* 19. Footer */}
      <Footer settings={settings} services={homeData.services} />
    </div>
  );
}
