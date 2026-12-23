import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ServicesShowcase } from "@/components/home/ServicesShowcase";
import { getPublicHomeData } from "@/lib/data/public";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Legal Services",
  description:
    "Explore VakilforYou legal services across Criminal Law, Civil Law, Family Law, Divorce, Property Disputes, Corporate Law, Cyber Crime, and Documentation.",
};

export default async function ServicesDirectoryPage() {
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
        <section className="bg-[#050505] py-14 text-white border-b border-[#F5BD36]/20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <span className="text-xs font-bold uppercase tracking-widest text-[#F5BD36]">
              {homeData.settings.brand_name} • {homeData.settings.tagline}
            </span>
            <h1 className="mt-2 font-serif text-4xl font-bold sm:text-5xl">
              Legal Services & Practice Areas
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-neutral-300 sm:text-base">
              Browse all active legal services and practice categories, explore
              common legal issues, and proceed to confidential online
              consultation.
            </p>
          </div>
        </section>

        <ServicesShowcase
          services={homeData.services}
          categories={homeData.categories}
          configured={homeData.configured}
          showAllServices={true}
        />
      </main>

      <Footer settings={homeData.settings} services={homeData.services} />
    </div>
  );
}
