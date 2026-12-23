import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import { LawyerCard } from "@/components/lawyers/LawyerCard";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import {
  getPublicHomeData,
  getServiceDetailBySlug,
} from "@/lib/data/public";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { getAppUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const { service } = await getServiceDetailBySlug(slug);

  if (!service) {
    return {
      title: "Legal Service Not Found",
    };
  }

  const canonical = `${getAppUrl()}/services/${service.slug}`;

  return {
    title: service.seo_title || `${service.title} Consultation`,
    description: service.seo_description || service.short_description,
    alternates: { canonical },
    openGraph: {
      title: service.seo_title || `${service.title} | VakilforYou`,
      description: service.seo_description || service.short_description,
      url: canonical,
      images: service.image_url ? [service.image_url] : ["/images/vakilforyou-logo.jpg"],
    },
  };
}

export default async function ServiceDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const [detail, homeData, auth] = await Promise.all([
    getServiceDetailBySlug(slug),
    getPublicHomeData(),
    getCurrentUserWithProfile(),
  ]);

  if (!detail.service && detail.matchingCategorySlug) {
    redirect(`/categories/${detail.matchingCategorySlug}`);
  }

  if (!detail.service) {
    notFound();
  }

  const { service, faqs, lawyers, siblingServices, relatedServices } = detail;
  const talkCategoryParam = encodeURIComponent(
    service.category?.name || service.title
  );
  const appUrl = getAppUrl();

  const breadcrumbItems = [
    { "@type": "ListItem", position: 1, name: "Home", item: appUrl },
    {
      "@type": "ListItem",
      position: 2,
      name: "Legal Services",
      item: `${appUrl}/services`,
    },
    ...(service.category
      ? [
          {
            "@type": "ListItem",
            position: 3,
            name: service.category.name,
            item: `${appUrl}/categories/${service.category.slug}`,
          },
          {
            "@type": "ListItem",
            position: 4,
            name: service.title,
            item: `${appUrl}/services/${service.slug}`,
          },
        ]
      : [
          {
            "@type": "ListItem",
            position: 3,
            name: service.title,
            item: `${appUrl}/services/${service.slug}`,
          },
        ]),
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: service.title,
      description: service.description,
      provider: {
        "@type": "LegalService",
        name: homeData.settings.brand_name,
        url: appUrl,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbItems,
    },
    ...(faqs.length > 0
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: f.answer,
              },
            })),
          },
        ]
      : []),
  ];

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar
        settings={homeData.settings}
        isLoggedIn={Boolean(auth.userId)}
        userRole={auth.profile?.role ?? null}
      />

      <main className="flex-1">
        {/* Hero Banner */}
        <section className="border-b border-[#F5BD36]/20 bg-[#050505] py-14 text-white sm:py-18">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Breadcrumbs */}
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-400"
            >
              <Link href="/" className="hover:text-[#F5BD36]">
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link href="/services" className="hover:text-[#F5BD36]">
                Legal Services
              </Link>
              {service.category && (
                <>
                  <ChevronRight className="h-3.5 w-3.5" />
                  <Link
                    href={`/categories/${service.category.slug}`}
                    className="hover:text-[#F5BD36]"
                  >
                    {service.category.name}
                  </Link>
                </>
              )}
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-[#F5BD36]">{service.title}</span>
            </nav>

            <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8 space-y-5">
                {service.category ? (
                  <Link
                    href={`/categories/${service.category.slug}`}
                    className="inline-flex items-center gap-2 rounded-full border border-[#F5BD36]/40 bg-white/5 px-3.5 py-1 text-xs font-semibold text-[#F5BD36] hover:bg-white/10"
                  >
                    <ServiceIcon
                      name={service.category.icon_name}
                      className="h-3.5 w-3.5"
                    />
                    {service.category.name}
                  </Link>
                ) : (
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#F5BD36]/40 bg-white/5 px-3.5 py-1 text-xs font-semibold text-[#F5BD36]">
                    <ServiceIcon name="Scale" className="h-3.5 w-3.5" />
                    Legal Consultation
                  </div>
                )}

                <h1 className="font-serif text-4xl font-bold leading-tight sm:text-5xl">
                  {service.title}
                </h1>

                <p className="max-w-2xl text-base leading-relaxed text-neutral-300">
                  {service.short_description}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href={`/talk-to-a-lawyer?category=${talkCategoryParam}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#F5BD36] px-7 py-3.5 text-sm font-bold text-[#050505] transition-colors hover:bg-[#e5ae26]"
                  >
                    Book Now
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/#contact"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-6 py-3.5 text-sm font-semibold text-white hover:border-[#F5BD36] hover:text-[#F5BD36]"
                  >
                    Submit Free Enquiry
                  </Link>
                </div>
              </div>

              {/* Consultation Card */}
              <div className="lg:col-span-4">
                <div className="rounded-2xl border border-[#F5BD36]/40 bg-[#121212] p-6 shadow-xl">
                  {service.image_url && (
                    <div className="relative mb-4 h-36 w-full overflow-hidden rounded-xl border border-white/10">
                      <Image
                        src={service.image_url}
                        alt={service.title}
                        fill
                        sizes="360px"
                        className="object-cover"
                      />
                    </div>
                  )}

                  <p className="text-xs font-bold uppercase tracking-wider text-[#F5BD36]">
                    Legal Consultation
                  </p>
                  <p className="mt-2 text-base font-bold text-white">
                    Book a Confidential Session
                  </p>
                  <p className="mt-1 text-xs text-neutral-400">
                    Connect online with experienced legal guidance for {service.title}.
                  </p>

                  <div className="mt-4 space-y-2.5 border-t border-white/10 pt-4 text-xs text-neutral-300">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-[#F5BD36]" />
                      <span>{service.duration_minutes}-minute consultation session</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-[#F5BD36]" />
                      <span>Confidential consultation with legal guidance</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-[#F5BD36]" />
                      <span>Verified online consultation booking</span>
                    </div>
                  </div>
                  <Link
                    href={`/talk-to-a-lawyer?category=${talkCategoryParam}`}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5BD36] px-5 py-3 text-sm font-bold text-[#050505] hover:bg-[#e5ae26]"
                  >
                    Book Now
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Overview, Common Issues & How We Help */}
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-8">
                <div>
                  <h2 className="font-serif text-3xl font-bold text-[#050505]">
                    Overview of {service.title}
                  </h2>
                  <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-neutral-700">
                    {service.description}
                  </p>
                </div>

                {service.how_we_help && service.how_we_help.length > 0 && (
                  <div className="rounded-2xl border border-neutral-200 bg-[#F8F8F8] p-7">
                    <h3 className="font-serif text-2xl font-bold text-[#050505]">
                      How VakilforYou Can Help
                    </h3>
                    <ul className="mt-5 space-y-3.5">
                      {service.how_we_help.map((point, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#d9a01c]" />
                          <span className="text-sm leading-relaxed text-neutral-800">
                            {point}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Common Legal Issues */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-[#F5BD36]/40 bg-[#050505] p-7 text-white">
                  <h3 className="font-serif text-2xl font-bold text-white">
                    Common Legal Issues Covered
                  </h3>
                  <p className="mt-2 text-xs text-neutral-400">
                    Matters frequently addressed in {service.title} consultations:
                  </p>
                  {service.common_issues && service.common_issues.length > 0 ? (
                    <ul className="mt-5 space-y-3">
                      {service.common_issues.map((issue, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-neutral-200"
                        >
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#F5BD36]" />
                          <span>{issue}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-4 text-sm text-neutral-300">
                      Discuss any matter related to {service.title} during your
                      consultation session.
                    </p>
                  )}

                  <Link
                    href={`/talk-to-a-lawyer?category=${talkCategoryParam}`}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5BD36] px-5 py-3 text-sm font-bold text-[#050505] hover:bg-[#e5ae26]"
                  >
                    Book {service.title} Consultation
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Sibling Subcategories in Same Category */}
        {siblingServices.length > 0 && service.category && (
          <section className="border-t border-neutral-200 bg-[#F8F8F8] py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#050505]">
                    More Under {service.category.name}
                  </h2>
                  <p className="mt-1 text-sm text-neutral-600">
                    Explore related legal subcategories in {service.category.name}.
                  </p>
                </div>
                <Link
                  href={`/categories/${service.category.slug}`}
                  className="text-xs font-bold text-[#d9a01c] hover:underline"
                >
                  View Full {service.category.name} Hub →
                </Link>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {siblingServices.map((sib) => (
                  <Link
                    key={sib.id}
                    href={`/services/${sib.slug}`}
                    className="rounded-xl border border-neutral-200 bg-white p-5 transition-all hover:border-[#F5BD36]"
                  >
                    <h3 className="font-bold text-[#050505]">{sib.title}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-neutral-600">
                      {sib.short_description}
                    </p>
                    <span className="mt-3 inline-block text-xs font-bold text-[#d9a01c]">
                      View Subcategory →
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Available Lawyers */}
        <section className="bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-serif text-3xl font-bold text-[#050505]">
                  Available Lawyers for {service.title}
                </h2>
                <p className="mt-2 text-sm text-neutral-600">
                  Select a published lawyer directly or let our team match you
                  after booking.
                </p>
              </div>
              <Link
                href={`/talk-to-a-lawyer?category=${talkCategoryParam}`}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#050505] hover:text-[#d9a01c]"
              >
                Book Without Choosing a Specific Lawyer
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {lawyers.length > 0 ? (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {lawyers.map((lawyer) => (
                  <LawyerCard
                    key={lawyer.id}
                    lawyer={lawyer}
                    serviceSlug={service.slug}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-8 rounded-2xl border border-neutral-200 bg-[#F8F8F8] p-8 text-center">
                <p className="text-sm text-neutral-700">
                  You can book your {service.title} consultation directly, and a
                  qualified legal professional will be assigned to your booking.
                </p>
                <Link
                  href={`/talk-to-a-lawyer?category=${talkCategoryParam}`}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#050505] px-6 py-3 text-sm font-bold text-[#F5BD36]"
                >
                  Book Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Service FAQs */}
        <section className="bg-[#F8F8F8] py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-center font-serif text-3xl font-bold text-[#050505]">
              {service.title} — Frequently Asked Questions
            </h2>
            <div className="mt-8">
              <FaqAccordion faqs={faqs} />
            </div>
          </div>
        </section>

        {/* Related Services */}
        {relatedServices.length > 0 && (
          <section className="border-t border-neutral-200 bg-white py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <h2 className="font-serif text-2xl font-bold text-[#050505]">
                Other Legal Services
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {relatedServices.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/services/${rel.slug}`}
                    className="rounded-xl border border-neutral-200 bg-[#F8F8F8] p-5 transition-all hover:border-[#F5BD36]"
                  >
                    <h3 className="font-bold text-[#050505]">{rel.title}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-neutral-600">
                      {rel.short_description}
                    </p>
                    <p className="mt-3 text-xs font-bold text-[#d9a01c]">
                      View Details →
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer settings={homeData.settings} services={homeData.services} />
    </div>
  );
}
