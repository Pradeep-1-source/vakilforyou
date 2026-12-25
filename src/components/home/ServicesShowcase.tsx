"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, Search, Scale } from "lucide-react";
import { ServiceIllustration } from "@/components/ui/ServiceIllustration";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { Service, ServiceCategory } from "@/types/database";

interface ServicesShowcaseProps {
  services: Service[];
  categories: ServiceCategory[];
  configured: boolean;
  showAllServices?: boolean;
}

export function ServicesShowcase({
  services,
  categories,
  configured,
  showAllServices = false,
}: ServicesShowcaseProps) {
  const { t } = useLanguage();
  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");

  const practiceCategories = useMemo(
    () => categories.filter((c) => c.category_type !== "specialist"),
    [categories]
  );

  const specialistCategories = useMemo(
    () => categories.filter((c) => c.category_type === "specialist"),
    [categories]
  );

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = !q
      ? practiceCategories
      : practiceCategories.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            (c.description ?? "").toLowerCase().includes(q)
        );
    return showAllServices ? list : list.slice(0, 20);
  }, [practiceCategories, search, showAllServices]);

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((service) => {
      const matchesCat =
        selectedCategoryId === "all" || service.category_id === selectedCategoryId;
      const matchesQuery =
        !q ||
        service.title.toLowerCase().includes(q) ||
        service.short_description.toLowerCase().includes(q) ||
        (service.category?.name ?? "").toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [services, selectedCategoryId, search]);

  return (
    <section id="services" className="bg-[#F8F8F8] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading & Search Filter */}
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#d9a01c]">
              {t.sections.servicesBadge}
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#092B50] sm:text-4xl">
              {t.sections.servicesTitle}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-neutral-600 sm:text-base">
              {t.sections.servicesSubtitle}
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.sections.servicesSearchPlaceholder}
              aria-label="Search legal services"
              className="w-full rounded-xl border border-[#CBD5E1] bg-white py-2.5 pl-10 pr-4 text-sm text-[#050505] placeholder-neutral-400 focus:border-[#092B50] focus:outline-none"
            />
          </div>
        </div>

        {/* 5-Column Premium Legal Services Card Grid (2 cols mobile, 3 cols tablet, 5 cols desktop) */}
        {!configured ? (
          <div className="mt-10 rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center">
            <Scale className="mx-auto h-10 w-10 text-[#F5BD36]" />
            <h3 className="mt-3 text-lg font-bold text-[#050505]">
              Connect Supabase to Load Legal Services
            </h3>
            <p className="mx-auto mt-2 max-w-xl text-sm text-neutral-600">
              Configure your Supabase environment variables to load all legal
              categories and services dynamically.
            </p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-neutral-200 bg-white p-10 text-center">
            <Scale className="mx-auto h-9 w-9 text-neutral-400" />
            <h3 className="mt-3 text-base font-bold text-[#050505]">
              No matching legal services found
            </h3>
            <p className="mt-1 text-sm text-neutral-600">
              Try a different search keyword or book a consultation directly.
            </p>
            <Link
              href="/book"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#050505] px-5 py-2.5 text-sm font-bold text-[#F5BD36]"
            >
              Book Consultation
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
            {filteredCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group flex min-h-[168px] flex-col items-center justify-center rounded-2xl border border-[#DCE6F5] bg-[#F7FAFF] p-5 text-center shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#F5BD36] hover:bg-white hover:shadow-lg"
              >
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white p-2 shadow-xs transition-transform duration-200 group-hover:scale-105">
                  {cat.image_url ? (
                    <div className="relative h-16 w-16 overflow-hidden rounded-xl">
                      <Image
                        src={cat.image_url}
                        alt={cat.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <ServiceIllustration
                      slug={cat.slug}
                      name={cat.name}
                      className="h-16 w-16"
                    />
                  )}
                </div>
                <h3 className="mt-4 text-sm font-bold leading-snug text-[#092B50] transition-colors group-hover:text-[#050505]">
                  {cat.name}
                </h3>
              </Link>
            ))}
          </div>
        )}

        {/* Specialist Lawyer Categories */}
        {specialistCategories.length > 0 && (
          <div className="mt-14 rounded-3xl border border-[#092B50]/15 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#d9a01c]">
                  Forum & Subject Specialists
                </span>
                <h3 className="mt-1 font-serif text-2xl font-bold text-[#092B50]">
                  Specialist Legal Categories
                </h3>
              </div>
              <Link
                href="/book"
                className="text-xs font-bold text-[#092B50] hover:text-[#d9a01c]"
              >
                Book Specialist Consultation →
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {specialistCategories.map((spec) => (
                <Link
                  key={spec.id}
                  href={`/categories/${spec.slug}`}
                  className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-[#F7FAFF] px-4 py-3 text-left transition-all hover:border-[#F5BD36] hover:bg-white hover:shadow-sm"
                >
                  <ServiceIllustration
                    slug={spec.slug}
                    name={spec.name}
                    className="h-9 w-9 shrink-0"
                  />
                  <span className="text-xs font-bold text-[#092B50] sm:text-sm">
                    {spec.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Specific Subcategory Services Directory */}
        {showAllServices && services.length > 0 && (
          <div className="mt-16">
            <h3 className="font-serif text-2xl font-bold text-[#092B50] sm:text-3xl">
              All Specific Legal Issues & Subcategories
            </h3>
            <div className="mt-6 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategoryId("all")}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  selectedCategoryId === "all"
                    ? "bg-[#092B50] text-white"
                    : "border border-neutral-300 bg-white text-neutral-700"
                }`}
              >
                All Services
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                    selectedCategoryId === cat.id
                      ? "bg-[#092B50] text-white"
                      : "border border-neutral-300 bg-white text-neutral-700"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filteredServices.map((srv) => (
                  <article
                    key={srv.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#DCE6F5] bg-white p-5 shadow-sm transition-all hover:border-[#F5BD36] hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <ServiceIllustration
                          slug={srv.slug}
                          name={srv.title}
                          className="h-11 w-11"
                        />
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F7FAFF] px-2.5 py-1 text-[11px] font-semibold text-[#092B50]">
                          <Clock className="h-3 w-3 text-[#d9a01c]" />
                          {srv.duration_minutes} mins
                        </span>
                      </div>
                      <h4 className="mt-3 text-base font-bold text-[#092B50]">
                        <Link href={`/services/${srv.slug}`} className="hover:text-[#d9a01c]">
                          {srv.title}
                        </Link>
                      </h4>
                      <p className="mt-1.5 line-clamp-2 text-xs text-neutral-600">
                        {srv.short_description}
                      </p>
                    </div>
                    <div className="mt-4 border-t border-neutral-100 pt-3">
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          href={`/services/${srv.slug}`}
                          className="inline-flex items-center justify-center rounded-lg border border-neutral-300 px-3 py-2 text-xs font-semibold text-[#050505]"
                        >
                          View Details
                        </Link>
                        <Link
                          href={`/talk-to-a-lawyer?category=${encodeURIComponent(
                            srv.category?.name || srv.title
                          )}`}
                          className="inline-flex items-center justify-center rounded-lg bg-[#050505] px-3 py-2 text-xs font-bold text-[#F5BD36]"
                        >
                          Book Now
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
            </div>
          </div>
        )}

        {!showAllServices && services.length > 0 && (
          <div className="mt-10 text-center">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-xl border border-[#092B50] bg-white px-7 py-3 text-sm font-bold text-[#092B50] transition-colors hover:bg-[#092B50] hover:text-white"
            >
              Explore All Legal Services & Subcategories
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
