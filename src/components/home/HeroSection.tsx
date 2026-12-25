"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Lock,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { Service, ServiceCategory, WebsiteSettings } from "@/types/database";

interface HeroSectionProps {
  settings: WebsiteSettings;
  services: Service[];
  categories: ServiceCategory[];
}

export function HeroSection({
  settings,
  services,
  categories,
}: HeroSectionProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  const categoryMatches = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return categories.slice(0, 3);
    return categories
      .filter(
        (c) =>
          c.name.toLowerCase().includes(trimmed) ||
          (c.description ?? "").toLowerCase().includes(trimmed)
      )
      .slice(0, 4);
  }, [query, categories]);

  const serviceMatches = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return services.slice(0, 5);
    return services
      .filter(
        (s) =>
          s.title.toLowerCase().includes(trimmed) ||
          s.short_description.toLowerCase().includes(trimmed) ||
          s.description.toLowerCase().includes(trimmed) ||
          (s.category?.name ?? "").toLowerCase().includes(trimmed)
      )
      .slice(0, 6);
  }, [query, services]);

  // Dynamic links for the 5 requested popular searches based on live Supabase data
  const popularLinks = useMemo(() => {
    const findMatch = (keywords: string[], fallbackHref: string) => {
      const srv = services.find((s) =>
        keywords.some(
          (k) => s.slug.includes(k) || s.title.toLowerCase().includes(k)
        )
      );
      if (srv) return `/services/${srv.slug}`;
      const cat = categories.find((c) =>
        keywords.some(
          (k) => c.slug.includes(k) || c.name.toLowerCase().includes(k)
        )
      );
      if (cat) return `/categories/${cat.slug}`;
      return fallbackHref;
    };

    return [
      {
        label: "Divorce",
        href: findMatch(["divorce"], "/book?q=Divorce"),
      },
      {
        label: "Bail / FIR",
        href: findMatch(["bail", "fir", "criminal"], "/book?q=Bail%20%2F%20FIR"),
      },
      {
        label: "Property Dispute",
        href: findMatch(["property"], "/book?q=Property%20Dispute"),
      },
      {
        label: "Cheque Bounce",
        href: findMatch(["cheque"], "/book?q=Cheque%20Bounce"),
      },
      {
        label: "Cyber Crime",
        href: findMatch(["cyber"], "/book?q=Cyber%20Crime"),
      },
    ];
  }, [services, categories]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/book");
      return;
    }
    const exactService = services.find(
      (s) => s.title.toLowerCase() === trimmed.toLowerCase()
    );
    if (exactService) {
      router.push(`/services/${exactService.slug}`);
      return;
    }
    const exactCat = categories.find(
      (c) => c.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (exactCat) {
      router.push(`/categories/${exactCat.slug}`);
      return;
    }
    if (serviceMatches.length > 0) {
      router.push(`/services/${serviceMatches[0].slug}`);
      return;
    }
    if (categoryMatches.length > 0) {
      router.push(`/categories/${categoryMatches[0].slug}`);
      return;
    }
    router.push(`/book?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[#F5BD36]/25 bg-gradient-to-br from-[#FFFDF5] via-white to-[#F7FAFF] text-[#050505]"
    >
      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* LEFT SIDE */}
          <div className="animate-fade-in-up lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#092B50]/20 bg-[#092B50] px-4 py-1.5 text-xs font-bold tracking-wide text-[#F5BD36] shadow-xs">
              <ShieldCheck className="h-4 w-4 text-[#F5BD36]" />
              {t.hero.badge}
            </div>

            <h1 className="font-serif text-3xl font-extrabold leading-[1.12] tracking-tight text-[#092B50] sm:text-5xl">
              ALL PROBLEMS, ONE SOLUTION –{" "}
              <span className="relative inline-block text-[#050505]">
                <span className="relative z-10">VAKIL FOR YOU</span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 left-0 right-0 h-3 bg-[#F5BD36]/60"
                />
              </span>
            </h1>

            <p className="max-w-xl border-l-4 border-[#F5BD36] pl-4 text-lg font-bold text-[#092B50] sm:text-xl">
              {t.hero.subHeading}
            </p>

            {/* Large Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="relative max-w-xl"
              role="search"
              aria-label="Search your legal problem"
            >
              <div className="flex flex-col gap-2 rounded-2xl border border-[#CBD5E1] bg-white p-2 shadow-lg sm:flex-row sm:items-center focus-within:border-[#092B50]">
                <div className="relative flex flex-1 items-center">
                  <Search className="ml-3 h-5 w-5 shrink-0 text-[#092B50]" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setTimeout(() => setFocused(false), 180)}
                    placeholder={t.hero.searchPlaceholder}
                    className="w-full bg-transparent px-3 py-3 text-sm text-[#050505] placeholder-neutral-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#F5BD36] px-6 py-3 text-sm font-bold text-[#050505] shadow-sm transition-colors hover:bg-[#e5ae26]"
                >
                  {t.hero.findLawyerBtn}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {/* Search Suggestions + Empty State */}
              {focused && (
                <div className="absolute left-0 right-0 top-full z-30 mt-2 max-h-80 overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl">
                  {categoryMatches.length === 0 && serviceMatches.length === 0 ? (
                    <div className="p-5 text-center">
                      <p className="text-sm font-semibold text-[#050505]">
                        No exact service match for &ldquo;{query}&rdquo;
                      </p>
                      <p className="mt-1 text-xs text-neutral-500">
                        Click &ldquo;Find My Lawyer&rdquo; to submit your custom
                        legal matter for consultation.
                      </p>
                    </div>
                  ) : (
                    <>
                      {categoryMatches.length > 0 && (
                        <>
                          <div className="border-b border-neutral-100 bg-[#F8FAFC] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#092B50]">
                            Legal Categories
                          </div>
                          <ul className="divide-y divide-neutral-100">
                            {categoryMatches.map((cat) => (
                              <li key={cat.id}>
                                <Link
                                  href={`/categories/${cat.slug}`}
                                  className="flex items-center justify-between px-4 py-2.5 text-sm text-[#050505] transition-colors hover:bg-[#F7FAFF]"
                                >
                                  <span className="font-semibold">{cat.name}</span>
                                  <span className="text-xs font-bold text-[#d9a01c]">
                                    Category →
                                  </span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </>
                      )}

                      {serviceMatches.length > 0 && (
                        <>
                          <div className="border-y border-neutral-100 bg-[#F8FAFC] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#092B50]">
                            Legal Services & Issues
                          </div>
                          <ul className="divide-y divide-neutral-100">
                            {serviceMatches.map((srv) => (
                              <li key={srv.id}>
                                <Link
                                  href={`/services/${srv.slug}`}
                                  className="flex items-center justify-between px-4 py-2.5 text-sm text-[#050505] transition-colors hover:bg-[#F7FAFF]"
                                >
                                  <span>
                                    <span className="font-semibold">
                                      {srv.title}
                                    </span>
                                    {srv.category?.name && (
                                      <span className="ml-2 text-xs text-neutral-500">
                                        ({srv.category.name})
                                      </span>
                                    )}
                                  </span>
                                  <span className="text-xs font-bold text-[#092B50]">
                                    View →
                                  </span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </>
                      )}
                    </>
                  )}
                </div>
              )}
            </form>

            {/* Popular Searches */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-neutral-500">
                {t.hero.popularLabel}
              </span>
              {popularLinks.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#092B50] transition-colors hover:border-[#F5BD36] hover:bg-[#FFFBEB]"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            {/* Secondary Action Row */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/talk-to-a-lawyer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#092B50] px-5 py-3 text-sm font-bold text-[#F5BD36] shadow-sm transition-colors hover:bg-[#050505]"
              >
                {t.hero.talkToLawyerBtn}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/appointments"
                className="inline-flex items-center gap-2 rounded-xl border border-[#092B50]/30 bg-white px-5 py-3 text-sm font-bold text-[#092B50] transition-colors hover:border-[#092B50] hover:bg-[#F7FAFF]"
              >
                <CalendarCheck className="h-4 w-4 text-[#d9a01c]" />
                {t.hero.bookAppointmentBtn}
              </Link>
              <Link
                href="/enquiry"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#F5BD36] bg-[#FFFDF5] px-4 py-3 text-xs font-bold text-[#050505] transition-colors hover:bg-[#F5BD36]"
              >
                {t.nav.lookingForAdvocate}
              </Link>
              <Link
                href="/free-legal-aid"
                className="text-xs font-bold text-[#092B50] underline underline-offset-4 hover:text-[#d9a01c]"
              >
                {t.hero.freeAidLink}
              </Link>
            </div>
          </div>

          {/* RIGHT SIDE: Professional Legal Consultation Image */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-xl">
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-3xl border border-[#E2E8F0] bg-[#F8FAFC] shadow-2xl">
                <Image
                  src="/images/hero-consultation.jpg"
                  alt="VakilforYou — Indian advocate consulting a client in a professional legal office"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-top"
                  priority
                />
              </div>

              {/* Clean Floating Trust Card (White & Navy with Gold Accent) */}
              <div className="mt-4 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xl sm:absolute sm:-bottom-6 sm:left-6 sm:mt-0 sm:max-w-xs">
                <div className="flex items-center gap-3">
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[#F5BD36] bg-[#050505]">
                    <Image
                      src={settings.logo_url || "/images/vakilforyou-logo.jpg"}
                      alt={settings.brand_name}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#092B50]">
                      {settings.brand_name}
                    </p>
                    <p className="text-[11px] font-semibold text-[#d9a01c]">
                      {settings.tagline}
                    </p>
                  </div>
                </div>
                <ul className="mt-3 space-y-1.5 border-t border-neutral-100 pt-2.5 text-xs text-neutral-600">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#F5BD36]" />
                    Transparent upfront consultation process
                  </li>
                  <li className="flex items-center gap-2">
                    <Lock className="h-3.5 w-3.5 shrink-0 text-[#092B50]" />
                    Strictly confidential Site Blueprint &amp; support
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
