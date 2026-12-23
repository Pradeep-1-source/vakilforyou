import type { Metadata } from "next";
import Link from "next/link";
import { Briefcase, MapPin, Scale, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageBanner } from "@/components/layout/PageBanner";
import { getPublicHomeData } from "@/lib/data/public";
import { getExtendedWebsiteSettings, getPublicAssociates } from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Associates — Verified Advocates",
  description:
    "Directory of verified advocates and associates empanelled with VakilforYou.",
};

export default async function AssociatesPage() {
  const [homeData, settings, associates, auth] = await Promise.all([
    getPublicHomeData(),
    getExtendedWebsiteSettings(),
    getPublicAssociates(),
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
        badge="Our Associates"
        title="Verified Advocates & Legal Associates"
        subtitle="Only verified and approved advocate profiles managed through the VakilforYou administration appear in this directory."
      />

      <main className="flex-1 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {associates.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#092B50]/30 bg-white p-10 text-center shadow-sm">
              <Scale className="mx-auto h-12 w-12 text-[#092B50]/50" />
              <h2 className="mt-4 font-serif text-2xl font-bold text-[#092B50]">
                Associates Directory Ready for Verified Profiles
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-neutral-600">
                VakilforYou displays only genuine, verified advocate associates added by the website administrator or approved from Advocate Registration applications.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/register/advocate"
                  className="rounded-xl bg-[#092B50] px-6 py-3 text-sm font-bold text-[#F5BD36] transition hover:bg-[#050505]"
                >
                  Apply for Advocate Empanelment
                </Link>
                <Link
                  href="/enquiry"
                  className="rounded-xl border border-[#092B50] px-6 py-3 text-sm font-bold text-[#092B50] transition hover:bg-[#F7FAFF]"
                >
                  Looking for an Advocate?
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {associates.map((assoc) => (
                <article
                  key={assoc.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-[#F5BD36] hover:shadow-md"
                >
                  <div>
                    <div className="relative h-56 w-full bg-[#092B50]/10">
                      {assoc.photo_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={assoc.photo_url}
                          alt={assoc.full_name}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#092B50] to-[#050505] text-[#F5BD36]">
                          <Scale className="h-14 w-14 opacity-60" />
                        </div>
                      )}
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#092B50]/90 px-2.5 py-1 text-[11px] font-bold text-[#F5BD36]">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Verified Associate
                      </span>
                    </div>

                    <div className="p-6">
                      <h2 className="font-serif text-xl font-bold text-[#050505]">
                        {assoc.full_name}
                      </h2>
                      <p className="mt-0.5 text-xs font-bold uppercase tracking-wider text-[#092B50]">
                        {assoc.designation}
                      </p>

                      <div className="mt-4 space-y-2 text-xs text-neutral-700">
                        <p className="flex items-start gap-2">
                          <Briefcase className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F5BD36]" />
                          <span>
                            <strong>Specialization:</strong> {assoc.specialization}
                          </span>
                        </p>
                        <p className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F5BD36]" />
                          <span>
                            <strong>Practice Location:</strong> {assoc.practice_location} •{" "}
                            {assoc.experience_years}+ yrs experience
                          </span>
                        </p>
                      </div>

                      {assoc.profile_info && (
                        <p className="mt-3 text-xs leading-relaxed text-neutral-600 line-clamp-3">
                          {assoc.profile_info}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="border-t border-neutral-100 bg-[#F7FAFF] px-6 py-3.5 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-neutral-500">
                      {(assoc.languages ?? []).join(", ")}
                    </span>
                    <Link
                      href="/appointments"
                      className="text-xs font-bold text-[#092B50] hover:text-[#F5BD36]"
                    >
                      Book Appointment →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer settings={settings} services={homeData.services} />
    </div>
  );
}
