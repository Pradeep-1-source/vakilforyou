import type { Metadata } from "next";
import { TalkToLawyerHeader } from "@/components/talk-to-lawyer/TalkToLawyerHeader";
import { TalkToLawyerLanding } from "@/components/talk-to-lawyer/TalkToLawyerLanding";
import { Footer } from "@/components/layout/Footer";
import { getPublicHomeData } from "@/lib/data/public";
import {
  getExtendedWebsiteSettings,
  getPublicAssociates,
} from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { mapToTalkToLawyerCategory } from "@/lib/talk-to-lawyer-constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Online Lawyer Consultation Starting at ₹99 | VakilforYou",
  description:
    "Get expert legal consultation starting at ₹99 across Criminal, Property, Civil, Family, Money & Financial Disputes, Labour, Cheque Bounce, Cyber Crime, Domestic Violence & Consumer Complaints.",
};

export default async function TalkToLawyerPage(props: {
  searchParams: Promise<{ category?: string; service?: string }>;
}) {
  const searchParams = await props.searchParams;
  const [homeData, settings, associates, auth] = await Promise.all([
    getPublicHomeData(),
    getExtendedWebsiteSettings(),
    getPublicAssociates(),
    getCurrentUserWithProfile(),
  ]);

  const initialCategory = mapToTalkToLawyerCategory(
    searchParams.category || searchParams.service
  );

  const availableLawyersCount = homeData.lawyers.filter(
    (l) => l.availability_status === "Available"
  ).length;
  const verifiedProfessionalsCount =
    availableLawyersCount > 0 ? availableLawyersCount : associates.length;

  return (
    <div className="flex min-h-screen flex-col bg-white pb-20 md:pb-0">
      <TalkToLawyerHeader
        settings={settings}
        isLoggedIn={Boolean(auth.userId)}
      />

      <main className="flex-1">
        <TalkToLawyerLanding
          faqs={homeData.generalFaqs}
          initialCategory={initialCategory}
          verifiedProfessionalsCount={verifiedProfessionalsCount}
          testimonials={homeData.testimonials}
          siteStats={settings.site_stats ?? undefined}
          whatsappNumber={settings.whatsapp_number || settings.contact_phone || "8122570684"}
          prefillUser={{
            fullName: auth.profile?.full_name ?? undefined,
            phone: auth.profile?.phone ?? undefined,
            email: auth.email ?? undefined,
          }}
          contactPhone={settings.contact_phone || "8122570684"}
        />
      </main>

      <Footer settings={settings} services={homeData.services} />
    </div>
  );
}
