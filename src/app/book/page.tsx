import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { getPublicHomeData } from "@/lib/data/public";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book Legal Consultation",
  description:
    "Book a confidential online consultation with experienced legal professionals on VakilforYou. Transparent consultation fees and secure Razorpay payment.",
};

export default async function BookConsultationPage(props: {
  searchParams: Promise<{
    category?: string;
    service?: string;
    lawyer?: string;
    q?: string;
    city?: string;
    state?: string;
  }>;
}) {
  const searchParams = await props.searchParams;
  const [homeData, auth] = await Promise.all([
    getPublicHomeData(),
    getCurrentUserWithProfile(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F8F8]">
      <Navbar
        settings={homeData.settings}
        isLoggedIn={Boolean(auth.userId)}
        userRole={auth.profile?.role ?? null}
      />

      <main className="flex-1">
        <section className="border-b border-[#F5BD36]/20 bg-[#050505] py-12 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <span className="text-xs font-bold uppercase tracking-widest text-[#F5BD36]">
              {homeData.settings.brand_name} • {homeData.settings.tagline}
            </span>
            <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
              Book Your Legal Consultation
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-neutral-300">
              Complete the guided steps below to submit your legal query and
              confirm your consultation with secure online payment.
            </p>
          </div>
        </section>

        <section className="py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <BookingWizard
              categories={homeData.categories}
              services={homeData.services}
              lawyers={homeData.lawyers}
              settings={homeData.settings}
              initialCategorySlug={searchParams.category}
              initialServiceSlug={searchParams.service}
              initialLawyerSlug={searchParams.lawyer}
              initialQuery={searchParams.q}
              initialCity={searchParams.city}
              initialState={searchParams.state}
              prefillUser={{
                fullName: auth.profile?.full_name ?? undefined,
                email: auth.email ?? auth.profile?.email ?? undefined,
                phone: auth.profile?.phone ?? undefined,
              }}
            />
          </div>
        </section>
      </main>

      <Footer settings={homeData.settings} services={homeData.services} />
    </div>
  );
}
