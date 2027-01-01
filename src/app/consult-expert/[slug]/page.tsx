import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Info, Scale } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageBanner } from "@/components/layout/PageBanner";
import { ContactEnquiryForm } from "@/components/home/ContactEnquiryForm";
import { WhatsAppButton } from "@/components/ui/WhatsAppLink";
import { getPublicHomeData } from "@/lib/data/public";
import { getExtendedWebsiteSettings } from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

const EXPERT_CONFIG: Record<
  string,
  {
    title: string;
    subtitle: string;
    highlights: string[];
  }
> = {
  "chartered-accountant": {
    title: "Talk to a Chartered Accountant",
    subtitle:
      "Sample preview portal for Income Tax filings, GST notices, TDS reconciliation, and business accounting consultation requests.",
    highlights: [
      "GST registration, return scrutiny & tax notice guidance",
      "Income Tax & corporate audit documentation support",
      "Startup financial compliance & statutory advisory",
    ],
  },
  "trademark-lawyer": {
    title: "Talk to a Trademark Lawyer",
    subtitle:
      "Sample preview portal for Trademark search, class selection, examination report replies, opposition, and IP protection.",
    highlights: [
      "Wordmark & logo availability check guidance",
      "Trademark application & objection response overview",
      "Brand infringement & legal notice coordination",
    ],
  },
  "company-secretary": {
    title: "Talk to a Company Secretary",
    subtitle:
      "Sample preview portal for ROC annual filings, Private Limited / LLP incorporation, board minutes, and secretarial compliance.",
    highlights: [
      "Company incorporation & shareholding structure overview",
      "ROC / MCA statutory compliance & DIR-3 KYC guidance",
      "Board resolutions & corporate governance advisory",
    ],
  },
};

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const info = EXPERT_CONFIG[slug];
  if (!info) return { title: "Consult an Expert" };
  return {
    title: `${info.title} | VakilforYou`,
    description: info.subtitle,
  };
}

export default async function ConsultExpertPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const info = EXPERT_CONFIG[slug];
  if (!info) notFound();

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
        badge="Consult an Expert • Sample Portal"
        title={info.title}
        subtitle={info.subtitle}
      />

      <main className="flex-1 py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 flex items-start gap-2.5">
                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Sample Overview Portal:</strong> Direct automated checkout for this category is being finalized. You can submit your enquiry here or book an immediate ₹99 lawyer consultation now.
                </span>
              </div>

              <div className="rounded-2xl border border-[#F5BD36]/40 bg-[#050505] p-6 text-white shadow-md">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F5BD36]">
                  <Scale className="h-4 w-4" />
                  How We Assist
                </span>
                <ul className="mt-4 space-y-3 text-sm text-neutral-200">
                  {info.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F5BD36]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-white/10 pt-5">
                  <Link
                    href="/talk-to-a-lawyer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#F5BD36] px-4 py-2.5 text-xs font-extrabold text-[#050505]"
                  >
                    Talk to a Lawyer (₹99)
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <WhatsAppButton
                    whatsappNumber={settings.whatsapp_number}
                    label="WhatsApp"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
              <h2 className="font-serif text-2xl font-bold text-[#050505]">
                Request {info.title.replace("Talk to a ", "")} Callback
              </h2>
              <p className="mt-1 mb-5 text-xs text-neutral-600">
                Submit your details and optional documents below. Our team will coordinate your consultation.
              </p>
              <ContactEnquiryForm services={homeData.services} />
            </div>
          </div>
        </div>
      </main>

      <Footer settings={settings} services={homeData.services} />
    </div>
  );
}
