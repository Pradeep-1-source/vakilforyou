import React from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageBannerProps {
  badge: string;
  title: string;
  subtitle: string;
  backHref?: string;
  backLabel?: string;
  breadcrumbs?: BreadcrumbItem[];
}

export function PageBanner({
  badge,
  title,
  subtitle,
  backHref = "/",
  backLabel = "Back to Home",
  breadcrumbs,
}: PageBannerProps) {
  return (
    <section className="border-b border-[#F5BD36]/25 bg-gradient-to-br from-[#050505] via-[#092B50] to-[#050505] py-12 text-white sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-neutral-300"
          >
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={`${crumb.label}-${idx}`}>
                {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-[#F5BD36]" />}
                {crumb.href ? (
                  <Link href={crumb.href} className="transition hover:text-[#F5BD36]">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-[#F5BD36]">{crumb.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        ) : (
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-300 transition hover:text-[#F5BD36]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {backLabel}
          </Link>
        )}

        <div className="mt-4">
          <span className="inline-flex items-center rounded-full border border-[#F5BD36]/40 bg-[#F5BD36]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#F5BD36]">
            {badge}
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-neutral-300 sm:text-base">
            {subtitle}
          </p>
        </div>
      </div>
    </section>
  );
}
