import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Eye,
  Globe,
  HeartHandshake,
  Scale,
  Target,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageBanner } from "@/components/layout/PageBanner";
import { getPublicHomeData } from "@/lib/data/public";
import {
  getExtendedWebsiteSettings,
  getPublishedFounderProfile,
} from "@/lib/data/upgrade";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About VakilforYou — All Problem One Solution",
  description:
    "Who is VakilforYou, how we help citizens, founder profile, our mission, vision, legal assistance scope, associates, and official channels.",
};

export default async function AboutUsPage() {
  const [homeData, settings, founderProfile, auth] = await Promise.all([
    getPublicHomeData(),
    getExtendedWebsiteSettings(),
    getPublishedFounderProfile(),
    getCurrentUserWithProfile(),
  ]);

  const socialEntries = Object.entries(settings.social_links || {}).filter(
    ([k, u]) => k !== "__site_stats" && typeof u === "string" && u.trim().length > 0
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F8F8]">
      <Navbar
        settings={settings}
        isLoggedIn={Boolean(auth.userId)}
        userRole={auth.profile?.role ?? null}
      />
      <PageBanner
        badge="About Vakil For You"
        title="ALL PROBLEMS, ONE SOLUTION – VAKIL FOR YOU"
        subtitle="Your Unpaid Personal Assistant for All Your Difficult Times."
      />

      <main className="flex-1 py-14 space-y-14">
        {/* Who is Vakil For You & How We Help */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#092B50]">
                <Scale className="h-4 w-4 text-[#F5BD36]" />
                Who Is Vakil For You?
              </span>
              <h2 className="mt-3 font-serif text-3xl font-bold text-[#050505]">
                {settings.about_title}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-neutral-700">
                {settings.about_content}
              </p>
            </div>

            <div className="rounded-2xl border border-[#F5BD36]/40 bg-[#092B50] p-8 text-white shadow-md">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F5BD36]">
                <HeartHandshake className="h-4 w-4" />
                How Can Vakil For You Help?
              </span>
              <h2 className="mt-3 font-serif text-3xl font-bold">
                Practical Guidance For Every Step
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-neutral-200">
                {settings.how_we_help_text ||
                  "VakilforYou listens to your legal concern, connects you with a suitable Site Blueprint, helps arrange free legal aid or sponsored legal notice assistance where eligible, and streamlines appointment scheduling."}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/enquiry"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F5BD36] px-5 py-2.5 text-xs font-bold text-[#050505]"
                >
                  Find a Lawyer
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/free-legal-aid"
                  className="rounded-xl border border-white/30 px-5 py-2.5 text-xs font-bold text-white hover:border-[#F5BD36]"
                >
                  Free Legal Aid
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Founder Profile (Dynamic from Supabase) */}
        {founderProfile && (
          <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="overflow-hidden rounded-3xl border border-[#F5BD36]/40 bg-white shadow-md">
              <div className="grid items-stretch lg:grid-cols-12">
                <div className="relative min-h-[280px] bg-[#092B50] lg:col-span-4">
                  {founderProfile.photo_url ? (
                    <Image
                      src={founderProfile.photo_url}
                      alt={founderProfile.full_name}
                      fill
                      className="object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full min-h-[280px] flex-col items-center justify-center p-6 text-center text-[#F5BD36]">
                      <Scale className="h-14 w-14" />
                      <p className="mt-3 font-serif text-lg font-bold text-white">
                        {founderProfile.full_name}
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-4 p-6 sm:p-8 lg:col-span-8">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF5] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#092B50] ring-1 ring-[#F5BD36]/50">
                      <Award className="h-3.5 w-3.5 text-[#d9a01c]" />
                      Founder Profile
                    </span>
                    <h2 className="mt-3 font-serif text-3xl font-bold text-[#092B50]">
                      {founderProfile.full_name}
                    </h2>
                    <p className="text-sm font-semibold text-[#d9a01c]">
                      {founderProfile.designation}
                    </p>
                  </div>

                  <p className="text-sm leading-relaxed text-neutral-700 whitespace-pre-line">
                    {founderProfile.short_biography}
                  </p>

                  <div className="grid gap-4 border-t border-neutral-100 pt-4 sm:grid-cols-2">
                    {founderProfile.professional_background && (
                      <div className="rounded-2xl bg-[#F7FAFF] p-4">
                        <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#092B50]">
                          <Briefcase className="h-3.5 w-3.5 text-[#F5BD36]" />
                          Professional Background
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-neutral-700 whitespace-pre-line">
                          {founderProfile.professional_background}
                        </p>
                      </div>
                    )}
                    {founderProfile.experience_details && (
                      <div className="rounded-2xl bg-[#FFFDF5] p-4">
                        <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#092B50]">
                          <Scale className="h-3.5 w-3.5 text-[#F5BD36]" />
                          Experience
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-neutral-700 whitespace-pre-line">
                          {founderProfile.experience_details}
                        </p>
                      </div>
                    )}
                  </div>

                  {founderProfile.additional_info && (
                    <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-xs leading-relaxed text-neutral-700 whitespace-pre-line">
                      {founderProfile.additional_info}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Mission & Vision */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-neutral-200 bg-[#FFFDF5] p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#092B50] text-[#F5BD36]">
                <Target className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-serif text-2xl font-bold text-[#092B50]">Our Mission</h3>
              <p className="mt-3 text-sm leading-relaxed text-neutral-700">
                {settings.mission_text ||
                  "To make trustworthy legal assistance accessible, transparent, and approachable for every citizen, advocate, and law student across India."}
              </p>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-[#F7FAFF] p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#092B50] text-[#F5BD36]">
                <Eye className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-serif text-2xl font-bold text-[#092B50]">Our Vision</h3>
              <p className="mt-3 text-sm leading-relaxed text-neutral-700">
                {settings.vision_text ||
                  "To stand as every person's reliable legal companion—simplifying complex procedures from police station guidance to High Court and Supreme Court representation."}
              </p>
            </div>
          </div>
        </section>

        {/* Legal Assistance, Associates & Registration Info */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-neutral-200 bg-white p-6">
              <h3 className="font-serif text-xl font-bold text-[#092B50]">Our Legal Assistance</h3>
              <ul className="mt-3 space-y-2 text-xs text-neutral-700">
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#F5BD36]" /> Client Advocate Enquiries &amp; Appointments</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#F5BD36]" /> Free Legal Aid &amp; Legal Notice Drafting</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#F5BD36]" /> Property Legal Opinion Scrutiny</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#F5BD36]" /> Junior Advocate Formats &amp; Student Internships</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-6">
              <h3 className="font-serif text-xl font-bold text-[#092B50]">Our Associates</h3>
              <p className="mt-3 text-xs leading-relaxed text-neutral-600">
                Empanelled advocates verified by administration appear in our public Associates directory across criminal, civil, family, property, corporate, High Court, and Supreme Court matters.
              </p>
              <Link
                href="/associates"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#092B50] hover:text-[#F5BD36]"
              >
                Explore Associates Directory <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-6">
              <h3 className="font-serif text-xl font-bold text-[#092B50]">
                Registration &amp; Office Details
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-neutral-600">
                {settings.registration_info ||
                  "VakilforYou operates from Chennai serving clients, advocates, junior advocates, and law students across Tamil Nadu and India."}
              </p>
              <p className="mt-3 text-xs font-semibold text-[#050505]">
                {settings.office_address}
              </p>
            </div>
          </div>

          {socialEntries.length > 0 && (
            <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-6">
              <h3 className="font-serif text-lg font-bold text-[#092B50]">
                Official Social Channels
              </h3>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {socialEntries.map(([network, url]) => (
                  <a
                    key={network}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#092B50]/20 bg-[#F7FAFF] px-4 py-2 text-xs font-bold capitalize text-[#092B50] hover:border-[#F5BD36] hover:bg-[#F5BD36]"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    {network}
                  </a>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>

      <Footer settings={settings} services={homeData.services} />
    </div>
  );
}
