import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import { LawyerCard } from "@/components/lawyers/LawyerCard";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import {
  getCategoryDetailBySlug,
  getPublicHomeData,
} from "@/lib/data/public";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { getAppUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const { category } = await getCategoryDetailBySlug(slug);
  if (!category) {
    return { title: "Legal Category Not Found" };
  }

  const canonical = `${getAppUrl()}/categories/${category.slug}`;
  return {
    title: category.seo_title || `${category.name} Consultation`,
    description:
      category.seo_description ||
      category.description ||
      `Explore ${category.name} legal services and book an online consultation on VakilforYou.`,
    alternates: { canonical },
    openGraph: {
      title: category.seo_title || `${category.name} | VakilforYou`,
      description: category.seo_description || category.description || "",
      url: canonical,
      images: category.image_url ? [category.image_url] : ["/images/vakilforyou-logo.jpg"],
    },
  };
}

export default async function CategoryDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const [detail, homeData, auth] = await Promise.all([
    getCategoryDetailBySlug(slug),
    getPublicHomeData(),
    getCurrentUserWithProfile(),
  ]);

  if (!detail.category) {
    notFound();
  }

  const { category, subcategories, faqs, lawyers, otherCategories } = detail;
  const appUrl = getAppUrl();

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: appUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Legal Services",
        item: `${appUrl}/services`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: category.name,
        item: `${appUrl}/categories/${category.slug}`,
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <Navbar
        settings={homeData.settings}
        isLoggedIn={Boolean(auth.userId)}
        userRole={auth.profile?.role ?? null}
      />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-[#F5BD36]/20 bg-[#050505] py-14 text-white">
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
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-[#F5BD36]">{category.name}</span>
            </nav>

            <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8 space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#F5BD36]/40 bg-white/5 px-3.5 py-1 text-xs font-semibold text-[#F5BD36]">
                  <ServiceIcon name={category.icon_name} className="h-3.5 w-3.5" />
                  {category.category_type === "specialist"
                    ? "Specialist Legal Category"
                    : "Practice Category"}
                </div>

                <h1 className="font-serif text-4xl font-bold leading-tight sm:text-5xl">
                  {category.name}
                </h1>

                {category.description && (
                  <p className="max-w-2xl text-base leading-relaxed text-neutral-300">
                    {category.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href={`/book?category=${category.slug}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#F5BD36] px-7 py-3.5 text-sm font-bold text-[#050505] hover:bg-[#e5ae26]"
                  >
                    Book {category.name} Consultation
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/#contact"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-6 py-3.5 text-sm font-semibold text-white hover:border-[#F5BD36] hover:text-[#F5BD36]"
                  >
                    Submit Enquiry
                  </Link>
                </div>
              </div>

              {category.image_url && (
                <div className="lg:col-span-4">
                  <div className="relative h-56 w-full overflow-hidden rounded-2xl border border-[#F5BD36]/30">
                    <Image
                      src={category.image_url}
                      alt={category.name}
                      fill
                      sizes="400px"
                      className="object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Subcategories under this Category */}
        <section className="bg-[#F8F8F8] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-3xl font-bold text-[#050505]">
              {category.name} Services & Subcategories
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              Select a specific legal problem below to view detailed guidance
              and book a consultation.
            </p>

            {subcategories.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-8 text-center">
                <p className="text-sm text-neutral-600">
                  You can book a consultation in {category.name} directly and
                  our team will connect you with an experienced legal
                  professional.
                </p>
                <Link
                  href={`/talk-to-a-lawyer?category=${encodeURIComponent(
                    category.name
                  )}`}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#050505] px-6 py-3 text-sm font-bold text-[#F5BD36]"
                >
                  Book Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {subcategories.map((srv) => (
                    <article
                      key={srv.id}
                      className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm transition-all hover:border-[#F5BD36] hover:shadow-md"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500">
                            <Clock className="h-3.5 w-3.5 text-[#d9a01c]" />
                            {srv.duration_minutes} mins
                          </span>
                        </div>
                        <h3 className="mt-3 text-lg font-bold text-[#050505]">
                          <Link
                            href={`/services/${srv.slug}`}
                            className="hover:text-[#d9a01c]"
                          >
                            {srv.title}
                          </Link>
                        </h3>
                        <p className="mt-2 text-sm text-neutral-600">
                          {srv.short_description}
                        </p>
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-2 border-t border-neutral-100 pt-4">
                        <Link
                          href={`/services/${srv.slug}`}
                          className="inline-flex items-center justify-center rounded-lg border border-neutral-300 px-3 py-2 text-xs font-semibold text-[#050505] hover:border-[#050505]"
                        >
                          View Details
                        </Link>
                        <Link
                          href={`/talk-to-a-lawyer?category=${encodeURIComponent(
                            category.name
                          )}`}
                          className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#050505] px-3 py-2 text-xs font-bold text-[#F5BD36]"
                        >
                          Book Now
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </article>
                  ))}
              </div>
            )}
          </div>
        </section>

        {/* Common Issues & Available Assistance */}
        {((category.common_issues && category.common_issues.length > 0) ||
          (category.how_we_help && category.how_we_help.length > 0)) && (
          <section className="py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid gap-8 lg:grid-cols-2">
                {category.common_issues && category.common_issues.length > 0 && (
                  <div className="rounded-2xl border border-[#F5BD36]/40 bg-[#050505] p-7 text-white">
                    <h2 className="font-serif text-2xl font-bold">
                      Common {category.name} Issues
                    </h2>
                    <ul className="mt-5 space-y-3">
                      {category.common_issues.map((issue, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-neutral-200"
                        >
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#F5BD36]" />
                          <span>{issue}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {category.how_we_help && category.how_we_help.length > 0 && (
                  <div className="rounded-2xl border border-neutral-200 bg-[#F8F8F8] p-7">
                    <h2 className="font-serif text-2xl font-bold text-[#050505]">
                      Available Legal Assistance
                    </h2>
                    <ul className="mt-5 space-y-3.5">
                      {category.how_we_help.map((point, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#d9a01c]" />
                          <span className="text-sm text-neutral-800">{point}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6 flex items-center gap-2 text-xs text-neutral-600">
                      <ShieldCheck className="h-4 w-4 text-[#d9a01c]" />
                      <span>Confidential consultations in your preferred language</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Related Lawyers */}
        <section className="bg-[#F8F8F8] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-3xl font-bold text-[#050505]">
              Lawyers for {category.name}
            </h2>
            {lawyers.length > 0 ? (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {lawyers.map((lawyer) => (
                  <LawyerCard key={lawyer.id} lawyer={lawyer} />
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-8 text-center">
                <p className="text-sm text-neutral-700">
                  Book your {category.name} consultation directly and VakilforYou
                  will match you with an experienced legal professional.
                </p>
                <Link
                  href={`/talk-to-a-lawyer?category=${encodeURIComponent(
                    category.name
                  )}`}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#050505] px-6 py-3 text-sm font-bold text-[#F5BD36]"
                >
                  Book Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Category FAQs */}
        {faqs.length > 0 && (
          <section className="py-16">
            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
              <h2 className="text-center font-serif text-3xl font-bold text-[#050505]">
                {category.name} — Frequently Asked Questions
              </h2>
              <div className="mt-8">
                <FaqAccordion faqs={faqs} />
              </div>
            </div>
          </section>
        )}

        {/* Explore Other Categories */}
        {otherCategories.length > 0 && (
          <section className="border-t border-neutral-200 bg-[#F8F8F8] py-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <h2 className="font-serif text-2xl font-bold text-[#050505]">
                Explore Other Legal Categories
              </h2>
              <div className="mt-5 flex flex-wrap gap-2.5">
                {otherCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/categories/${cat.slug}`}
                    className="rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-[#050505] hover:border-[#F5BD36]"
                  >
                    {cat.name}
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
