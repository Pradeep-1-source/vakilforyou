import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageBanner } from "@/components/layout/PageBanner";
import { AppointmentCalendar } from "@/components/appointments/AppointmentCalendar";
import { getPublicHomeData } from "@/lib/data/public";
import { getExtendedWebsiteSettings } from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Online Appointment Booking",
  description:
    "Select an available calendar date and time slot for a confidential consultation with VakilforYou.",
};

export default async function AppointmentsPage() {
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
        badge="Online Appointment Calendar"
        title="Schedule Your Legal Appointment"
        subtitle="Pick a date on the monthly calendar, select an unbooked time slot, and receive an instant booking reference ID."
      />
      <main className="flex-1 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AppointmentCalendar lawyers={homeData.lawyers} />
        </div>
      </main>
      <Footer settings={settings} services={homeData.services} />
    </div>
  );
}
