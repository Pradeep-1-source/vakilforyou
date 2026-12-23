import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageBanner } from "@/components/layout/PageBanner";
import { ContactEnquiryForm } from "@/components/home/ContactEnquiryForm";
import { getPublicHomeData } from "@/lib/data/public";
import { getExtendedWebsiteSettings } from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact VakilforYou — Chennai Office & Support",
  description:
    "Call or WhatsApp 8122570684, or visit VakilforYou at 9C Nelson Square, Nelson Manickam Road, Aminjikarai, Chennai.",
};

export default async function ContactUsPage() {
  const [homeData, settings, auth] = await Promise.all([
    getPublicHomeData(),
    getExtendedWebsiteSettings(),
    getCurrentUserWithProfile(),
  ]);

  const phone = settings.contact_phone?.trim() || "8122570684";
  const whatsappDigits = (settings.whatsapp_number?.trim() || "8122570684").replace(/\D/g, "");
  const waHref = `https://wa.me/${whatsappDigits.length === 10 ? `91${whatsappDigits}` : whatsappDigits}`;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F8F8]">
      <Navbar
        settings={settings}
        isLoggedIn={Boolean(auth.userId)}
        userRole={auth.profile?.role ?? null}
      />
      <PageBanner
        badge="Contact Us"
        title="Reach VakilforYou Directly"
        subtitle="Call, WhatsApp, visit our Chennai office, or send an online enquiry."
      />

      <main className="flex-1 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-[#F5BD36]/40 bg-[#092B50] p-7 text-white shadow-lg space-y-5">
                <h2 className="font-serif text-2xl font-bold text-[#F5BD36]">
                  Official Contact Details
                </h2>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Phone className="mt-1 h-5 w-5 shrink-0 text-[#F5BD36]" />
                    <div>
                      <p className="text-xs font-bold uppercase text-neutral-300">
                        Phone / WhatsApp Helpline
                      </p>
                      <a href={`tel:${phone}`} className="text-lg font-extrabold text-white hover:text-[#F5BD36]">
                        {phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="mt-1 h-5 w-5 shrink-0 text-[#F5BD36]" />
                    <div>
                      <p className="text-xs font-bold uppercase text-neutral-300">Email</p>
                      <a
                        href={`mailto:${settings.contact_email}`}
                        className="font-semibold text-white hover:text-[#F5BD36]"
                      >
                        {settings.contact_email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#F5BD36]" />
                    <div>
                      <p className="text-xs font-bold uppercase text-neutral-300">Office Address</p>
                      <p className="mt-0.5 leading-relaxed text-neutral-100">
                        {settings.office_address}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 pt-2 sm:grid-cols-2">
                  <a
                    href={`tel:${phone}`}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F5BD36] px-4 py-3 text-sm font-bold text-[#050505] transition hover:bg-[#e5ae26]"
                  >
                    <Phone className="h-4 w-4" />
                    Call Now
                  </a>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#1ebe5d]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                <iframe
                  title="VakilforYou Chennai Office Map"
                  src={
                    settings.map_embed_url ||
                    "https://maps.google.com/maps?q=Nelson+Manickam+Road+Aminjikarai+Chennai&output=embed"
                  }
                  className="h-64 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-md sm:p-8 lg:col-span-7">
              <h2 className="font-serif text-2xl font-bold text-[#092B50]">
                Send Us a Quick Enquiry
              </h2>
              <p className="mt-1 mb-6 text-xs text-neutral-600">
                Prefer detailed jurisdiction &amp; document attachments? Use the{" "}
                <a href="/enquiry" className="font-bold text-[#092B50] underline">
                  Looking for an Advocate
                </a>{" "}
                form instead.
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
