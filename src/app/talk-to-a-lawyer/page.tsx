import type { Metadata } from "next";
import { TalkToLawyerHeader } from "@/components/talk-to-lawyer/TalkToLawyerHeader";
import { TalkToLawyerLanding } from "@/components/talk-to-lawyer/TalkToLawyerLanding";
import { Footer } from "@/components/layout/Footer";
import { getPublicHomeData } from "@/lib/data/public";
import { getExtendedWebsiteSettings } from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { mapToTalkToLawyerCategory } from "@/lib/talk-to-lawyer-constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Online Lawyer Consultation Starting at ₹99 | VakilforYou",
  description:
    "Get expert legal consultation starting at ₹99 across Criminal, Civil, Property, Family, Divorce, Corporate, Cyber Crime, Consumer, Labour & Tax Law.",
};

export default async function TalkToLawyerPage(props: {
  searchParams: Promise<{ category?: string; service?: string }>;
}) {
  const searchParams = await props.searchParams;
  const [homeData, settings, auth] = await Promise.all([
    getPublicHomeData(),
    getExtendedWebsiteSettings(),
    getCurrentUserWithProfile(),
  ]);

  const initialCategory = mapToTalkToLawyerCategory(
    searchParams.category || searchParams.service
  );

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <TalkToLawyerHeader
        settings={settings}
        isLoggedIn={Boolean(auth.userId)}
      />

      <main className="flex-1">
        <TalkToLawyerLanding
          faqs={homeData.generalFaqs}
          initialCategory={initialCategory}
          prefillUser={{
            fullName: auth.profile?.full_name ?? undefined,
            phone: auth.profile?.phone ?? undefined,
          }}
          contactPhone={settings.contact_phone || "8122570684"}
        />
      </main>

      <Footer settings={settings} services={homeData.services} />
    </div>
  );
}
