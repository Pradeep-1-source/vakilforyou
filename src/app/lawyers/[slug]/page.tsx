import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Languages,
  MapPin,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getLawyerBySlug, getPublicHomeData } from "@/lib/data/public";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const lawyer = await getLawyerBySlug(slug);
  if (!lawyer) return { title: "Lawyer Not Found" };
  return {
    title: `${lawyer.full_name} — ${lawyer.specialization}`,
    description: `${lawyer.full_name} (${lawyer.qualification}), specializing in ${lawyer.specialization} with ${lawyer.experience_years}+ years of experience.`,
  };
}

export default async function LawyerDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const [lawyer, homeData, auth] = await Promise.all([
    getLawyerBySlug(slug),
    getPublicHomeData(),
    getCurrentUserWithProfile(),
  ]);

  if (!lawyer) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar
        settings={homeData.settings}
        isLoggedIn={Boolean(auth.userId)}
        userRole={auth.profile?.role ?? null}
      />

      <main className="flex-1 bg-[#F8F8F8] py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/lawyers"
            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-600 hover:text-[#050505]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Our Lawyers
          </Link>

          <div className="mt-6 overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
            <div className="bg-[#050505] p-8 text-white">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full border-2 border-[#F5BD36] bg-[#141414]">
                  {lawyer.profile_image_url ? (
                    <Image
                      src={lawyer.profile_image_url}
                      alt={lawyer.full_name}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#F5BD36]">
                      <UserRound className="h-12 w-12" />
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h1 className="font-serif text-3xl font-bold sm:text-4xl">
                      {lawyer.full_name}
                    </h1>
                    <span className="rounded-full bg-[#F5BD36] px-3 py-0.5 text-xs font-bold text-[#050505]">
                      {lawyer.availability_status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#F5BD36]">
                    {lawyer.qualification}
                  </p>
                  <p className="mt-2 text-sm text-neutral-300">
                    {lawyer.specialization}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-8 p-8 md:grid-cols-12">
              <div className="space-y-6 md:col-span-7">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#050505]">
                    Professional Profile
                  </h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-neutral-700">
                    {lawyer.bio ||
                      `${lawyer.full_name} practices in ${lawyer.specialization} and provides confidential legal consultations in ${lawyer.languages.join(", ")}.`}
                  </p>
                </div>

                <div className="grid gap-4 rounded-2xl border border-neutral-200 bg-[#F8F8F8] p-5 sm:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <Award className="mt-0.5 h-5 w-5 text-[#d9a01c]" />
                    <div>
                      <p className="text-xs font-bold uppercase text-neutral-500">
                        Experience
                      </p>
                      <p className="text-sm font-bold text-[#050505]">
                        {lawyer.experience_years}+ Years
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Languages className="mt-0.5 h-5 w-5 text-[#d9a01c]" />
                    <div>
                      <p className="text-xs font-bold uppercase text-neutral-500">
                        Languages
                      </p>
                      <p className="text-sm font-bold text-[#050505]">
                        {lawyer.languages.join(", ")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Briefcase className="mt-0.5 h-5 w-5 text-[#d9a01c]" />
                    <div>
                      <p className="text-xs font-bold uppercase text-neutral-500">
                        Practice Area
                      </p>
                      <p className="text-sm font-bold text-[#050505]">
                        {lawyer.specialization}
                      </p>
                    </div>
                  </div>
                  {(lawyer.city || lawyer.state) && (
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-5 w-5 text-[#d9a01c]" />
                      <div>
                        <p className="text-xs font-bold uppercase text-neutral-500">
                          Location
                        </p>
                        <p className="text-sm font-bold text-[#050505]">
                          {[lawyer.city, lawyer.state].filter(Boolean).join(", ")}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="md:col-span-5">
                <div className="rounded-2xl border border-[#F5BD36]/40 bg-[#050505] p-6 text-white">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#F5BD36]">
                    Legal Consultation
                  </p>
                  <p className="mt-2 text-xl font-extrabold">
                    Confidential Session
                  </p>
                  <p className="mt-2 text-xs text-neutral-400">
                    Proceed to the consultation page to select your category and complete booking.
                  </p>
                  <div className="mt-4 flex items-center gap-2 text-xs text-neutral-300">
                    <ShieldCheck className="h-4 w-4 text-[#F5BD36]" />
                    <span>Confidential case review included</span>
                  </div>
                  <Link
                    href={`/talk-to-a-lawyer?category=${encodeURIComponent(
                      lawyer.specialization
                    )}`}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5BD36] px-5 py-3.5 text-sm font-bold text-[#050505] hover:bg-[#e5ae26]"
                  >
                    Book Now
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer settings={homeData.settings} services={homeData.services} />
    </div>
  );
}
