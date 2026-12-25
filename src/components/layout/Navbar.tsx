"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  Globe2,
  Menu,
  MessageCircle,
  Phone,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useLanguage, SUPPORTED_LANGUAGES } from "@/components/providers/LanguageProvider";
import type { LanguageCode } from "@/lib/i18n/translations";
import type { WebsiteSettings } from "@/types/database";

interface NavbarProps {
  settings: WebsiteSettings;
  userRole?: string | null;
  isLoggedIn?: boolean;
}

const PHONE_DISPLAY = "8122570684";
const WHATSAPP_INQUIRY_MESSAGE =
  "Hello, I visited the Vakil For You website. I'm interested in your legal services. Please share more details.";

export function Navbar({ settings, isLoggedIn }: NavbarProps) {
  const { language, setLanguage, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  const phone = settings.contact_phone?.trim() || PHONE_DISPLAY;
  const whatsappRaw = (settings.whatsapp_number?.trim() || PHONE_DISPLAY).replace(/\D/g, "");
  const whatsappDigits = whatsappRaw.length === 10 ? `91${whatsappRaw}` : whatsappRaw;
  const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    WHATSAPP_INQUIRY_MESSAGE
  )}`;

  const loginRoleOptions = [
    { label: t.nav.loginAsClient, href: "/login?role=client" },
    { label: t.nav.loginAsAdvocate, href: "/login?role=advocate" },
    { label: t.nav.loginAsJuniorAdvocate, href: "/login?role=junior_advocate" },
    { label: t.nav.loginAsLawStudent, href: "/login?role=law_student" },
  ];

  const legalGuideLinks = [
    { label: t.nav.lookingForAdvocate, href: "/enquiry" },
    { label: t.nav.appointments, href: "/appointments" },
    { label: t.nav.juniorAdvocate, href: "/junior-advocate" },
    { label: t.nav.freeLegalAid, href: "/free-legal-aid" },
    { label: t.nav.legalNotice, href: "/legal-notice" },
    { label: t.nav.legalOpinion, href: "/legal-opinion" },
    { label: t.nav.workFromHome, href: "/work-from-home" },
    { label: t.nav.importantLinks, href: "/important-links" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#F5BD36]/25 bg-[#050505]/98 shadow-md backdrop-blur-md">
      {/* Top Utility Bar */}
      <div className="border-b border-white/10 bg-[#092B50] text-xs text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
            <a
              href={`tel:${phone}`}
              className="inline-flex items-center gap-1.5 font-semibold text-[#F5BD36] transition hover:text-white"
            >
              <Phone className="h-3.5 w-3.5 shrink-0" />
              <span>{t.nav.callNow}: {phone}</span>
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-emerald-300 transition hover:text-white"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{t.nav.whatsapp}</span>
            </a>
            <Link
              href="/free-legal-aid"
              className="text-neutral-100 transition hover:text-[#F5BD36]"
            >
              {t.nav.freeLegalAid}
            </Link>
            <Link
              href="/important-links"
              className="text-neutral-100 transition hover:text-[#F5BD36]"
            >
              {t.nav.importantLinks}
            </Link>
            <Link
              href="/privacy-policy"
              className="text-neutral-100 transition hover:text-[#F5BD36]"
            >
              {t.nav.legalSection}
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <Globe2 className="h-3.5 w-3.5 text-[#F5BD36]" />
              <label htmlFor="vfy-lang-select" className="sr-only">
                {t.nav.language}
              </label>
              <select
                id="vfy-lang-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="rounded border border-white/20 bg-[#050505] px-2 py-0.5 text-xs font-medium text-white outline-none focus:border-[#F5BD36]"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName} ({l.englishName})
                  </option>
                ))}
              </select>
              <Link
                href="/language"
                className="text-[11px] font-semibold text-[#F5BD36] underline-offset-2 hover:underline"
              >
                All
              </Link>
            </div>

            {isLoggedIn ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1 font-semibold text-white transition hover:text-[#F5BD36]"
              >
                <User className="h-3.5 w-3.5 text-[#F5BD36]" />
                {t.nav.dashboard}
              </Link>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setLoginOpen((prev) => !prev)}
                  aria-expanded={loginOpen}
                  aria-haspopup="menu"
                  className="inline-flex items-center gap-1 rounded border border-[#F5BD36]/40 bg-[#050505]/70 px-2.5 py-1 font-semibold text-white transition hover:border-[#F5BD36] hover:text-[#F5BD36]"
                >
                  <User className="h-3 w-3 text-[#F5BD36]" />
                  <span>{t.nav.login}</span>
                  <ChevronDown className="h-3 w-3" />
                </button>

                {loginOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full z-50 mt-1.5 w-52 rounded-xl border border-[#F5BD36]/35 bg-[#092B50] p-1.5 shadow-2xl"
                  >
                    {loginRoleOptions.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        role="menuitem"
                        onClick={() => setLoginOpen(false)}
                        className="block rounded-lg px-3 py-2 text-xs font-semibold text-neutral-100 transition hover:bg-[#F5BD36] hover:text-[#050505]"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo
          logoUrl={settings.logo_url}
          brandName={settings.brand_name}
          tagline={settings.tagline}
          size="md"
          variant="dark"
        />

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden items-center gap-4 xl:gap-5 lg:flex">
          <Link href="/" className="text-sm font-medium text-neutral-200 transition hover:text-[#F5BD36]">
            {t.nav.home}
          </Link>
          <Link href="/about" className="text-sm font-medium text-neutral-200 transition hover:text-[#F5BD36]">
            {t.nav.about}
          </Link>
          <Link href="/services" className="text-sm font-medium text-neutral-200 transition hover:text-[#F5BD36]">
            {t.nav.services}
          </Link>
          <Link href="/#how-we-work" className="hidden text-sm font-medium text-neutral-200 transition hover:text-[#F5BD36] xl:inline">
            {t.nav.howWeWork}
          </Link>

          {/* Legal Guide Dropdown */}
          <div className="group relative">
            <button
              type="button"
              className="inline-flex items-center gap-1 py-2 text-sm font-medium text-neutral-200 transition hover:text-[#F5BD36]"
            >
              {t.nav.legalGuide}
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            <div className="invisible absolute left-0 top-full z-50 w-60 rounded-xl border border-[#F5BD36]/25 bg-[#092B50] p-2 opacity-0 shadow-2xl transition-all duration-150 group-hover:visible group-hover:opacity-100">
              {legalGuideLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-lg px-3 py-2 text-xs font-semibold text-neutral-100 transition hover:bg-[#F5BD36] hover:text-[#050505]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <Link href="/associates" className="text-sm font-medium text-neutral-200 transition hover:text-[#F5BD36]">
            {t.nav.associates}
          </Link>

          <Link href="/contact" className="text-sm font-medium text-neutral-200 transition hover:text-[#F5BD36]">
            {t.nav.contact}
          </Link>
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            href="/appointments"
            className="hidden rounded-lg border border-[#F5BD36]/45 bg-[#092B50] px-3 py-2 text-xs font-bold text-[#F5BD36] transition hover:border-[#F5BD36] hover:bg-[#0c3969] xl:inline-block"
          >
            {t.nav.appointments}
          </Link>
          <Link
            href="/talk-to-a-lawyer"
            className="inline-flex items-center gap-2 rounded-lg bg-[#F5BD36] px-4 py-2.5 text-sm font-bold text-[#050505] shadow-sm transition-all hover:bg-[#e5ae26]"
          >
            {t.nav.talkToLawyer}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-lg border border-white/15 p-2 text-white hover:border-[#F5BD36] lg:hidden"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="max-h-[82vh] overflow-y-auto border-t border-white/10 bg-[#050505] px-4 py-5 lg:hidden">
          <nav className="grid gap-1.5 sm:grid-cols-2">
            <Link href="/" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-white hover:bg-white/5 hover:text-[#F5BD36]">
              {t.nav.home}
            </Link>
            <Link href="/about" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-white hover:bg-white/5 hover:text-[#F5BD36]">
              {t.nav.about}
            </Link>
            <Link href="/services" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-white hover:bg-white/5 hover:text-[#F5BD36]">
              {t.nav.services}
            </Link>
            <Link href="/#how-we-work" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-white hover:bg-white/5 hover:text-[#F5BD36]">
              {t.nav.howWeWork}
            </Link>
            <Link href="/associates" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-white hover:bg-white/5 hover:text-[#F5BD36]">
              {t.nav.associates}
            </Link>
            <Link href="/contact" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-white hover:bg-white/5 hover:text-[#F5BD36]">
              {t.nav.contact}
            </Link>
          </nav>

          <div className="mt-4 border-t border-white/10 pt-4">
            <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-[#F5BD36]">
              {t.nav.legalGuide}
            </p>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {legalGuideLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-neutral-200 hover:bg-white/5 hover:text-[#F5BD36]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-4 border-t border-white/10 pt-4">
            <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-[#F5BD36]">
              {t.nav.login}
            </p>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {isLoggedIn ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-white/5 px-3 py-2 text-sm font-semibold text-[#F5BD36]"
                >
                  {t.nav.dashboard}
                </Link>
              ) : (
                loginRoleOptions.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg bg-white/5 px-3 py-2 text-sm text-neutral-100 hover:text-[#F5BD36]"
                  >
                    {item.label}
                  </Link>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 border-t border-white/10 pt-4">
            <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-[#F5BD36]">
              {t.nav.legalSection}
            </p>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
              <Link href="/privacy-policy" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm text-neutral-200 hover:bg-white/5 hover:text-[#F5BD36]">
                {t.nav.privacyPolicy}
              </Link>
              <Link href="/terms-and-conditions" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm text-neutral-200 hover:bg-white/5 hover:text-[#F5BD36]">
                {t.nav.termsAndConditions}
              </Link>
              <Link href="/refund-policy" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm text-neutral-200 hover:bg-white/5 hover:text-[#F5BD36]">
                {t.nav.refundPolicy}
              </Link>
            </div>
          </div>

          <div className="mt-5 grid gap-2.5 border-t border-white/10 pt-4 sm:grid-cols-2">
            <Link
              href="/appointments"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-[#F5BD36] px-4 py-2.5 text-center text-sm font-bold text-[#F5BD36]"
            >
              {t.nav.appointments}
            </Link>
            <Link
              href="/talk-to-a-lawyer"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-[#F5BD36] px-4 py-2.5 text-center text-sm font-bold text-[#050505]"
            >
              {t.nav.talkToLawyer}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
