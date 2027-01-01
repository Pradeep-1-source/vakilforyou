"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  Globe2,
  Menu,
  Phone,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { WhatsAppButton } from "@/components/ui/WhatsAppLink";
import {
  useLanguage,
  SUPPORTED_LANGUAGES,
} from "@/components/providers/LanguageProvider";
import type { LanguageCode } from "@/lib/i18n/translations";
import type { WebsiteSettings } from "@/types/database";

interface NavbarProps {
  settings: WebsiteSettings;
  userRole?: string | null;
  isLoggedIn?: boolean;
}

const PHONE_DISPLAY = "8122570684";

const EXPERT_OPTIONS = [
  {
    label: "Talk to a Lawyer",
    href: "/talk-to-a-lawyer",
    badge: "₹99 Live Booking",
  },
  {
    label: "Talk to a Chartered Accountant",
    href: "/consult-expert/chartered-accountant",
    badge: "Sample Preview",
  },
  {
    label: "Talk to a Trademark Lawyer",
    href: "/consult-expert/trademark-lawyer",
    badge: "Sample Preview",
  },
  {
    label: "Talk to a Company Secretary",
    href: "/consult-expert/company-secretary",
    badge: "Sample Preview",
  },
];

export function Navbar({ settings, isLoggedIn }: NavbarProps) {
  const { language, setLanguage, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [expertOpen, setExpertOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);

  const phone = settings.contact_phone?.trim() || PHONE_DISPLAY;

  const loginRoleOptions = [
    { label: t.nav.loginAsClient, href: "/login?role=client" },
    { label: t.nav.loginAsAdvocate, href: "/login?role=advocate" },
    { label: t.nav.loginAsJuniorAdvocate, href: "/login?role=junior_advocate" },
    { label: t.nav.loginAsLawStudent, href: "/login?role=law_student" },
  ];

  const legalLinks = [
    { label: t.nav.services, href: "/services" },
    { label: t.nav.lookingForAdvocate, href: "/enquiry" },
    { label: t.nav.appointments, href: "/appointments" },
    { label: t.nav.freeLegalAid, href: "/free-legal-aid" },
    { label: t.nav.legalNotice, href: "/legal-notice" },
    { label: t.nav.legalOpinion, href: "/legal-opinion" },
    { label: t.nav.juniorAdvocate, href: "/junior-advocate" },
    { label: t.nav.importantLinks, href: "/important-links" },
    { label: t.nav.about, href: "/about" },
    { label: t.nav.associates, href: "/associates" },
    { label: t.nav.contact, href: "/contact" },
    { label: t.nav.privacyPolicy, href: "/privacy-policy" },
    { label: t.nav.termsAndConditions, href: "/terms-and-conditions" },
    { label: t.nav.refundPolicy, href: "/refund-policy" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#F5BD36]/25 bg-[#050505] shadow-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:px-5 lg:px-6">
        {/* Left: Compact Brand Logo */}
        <BrandLogo
          logoUrl={settings.logo_url}
          brandName={settings.brand_name}
          tagline={settings.tagline}
          size="sm"
          variant="dark"
        />

        {/* Desktop Compact Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-3 xl:gap-4 lg:flex"
        >
          {/* Consult an Expert Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setExpertOpen(true)}
            onMouseLeave={() => setExpertOpen(false)}
          >
            <button
              type="button"
              onClick={() => setExpertOpen((v) => !v)}
              aria-expanded={expertOpen}
              className="inline-flex items-center gap-1 py-1.5 text-xs font-semibold text-neutral-100 transition hover:text-[#F5BD36]"
            >
              <span>Consult an Expert</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {expertOpen && (
              <div className="absolute left-0 top-full z-50 w-64 rounded-xl border border-[#F5BD36]/30 bg-[#092B50] p-1.5 shadow-2xl">
                {EXPERT_OPTIONS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setExpertOpen(false)}
                    className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-neutral-100 transition hover:bg-[#F5BD36] hover:text-[#050505]"
                  >
                    <span>{item.label}</span>
                    <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-bold">
                      {item.badge}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Legal Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setLegalOpen(true)}
            onMouseLeave={() => setLegalOpen(false)}
          >
            <button
              type="button"
              onClick={() => setLegalOpen((v) => !v)}
              aria-expanded={legalOpen}
              className="inline-flex items-center gap-1 py-1.5 text-xs font-semibold text-neutral-100 transition hover:text-[#F5BD36]"
            >
              <span>{t.nav.legalSection}</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {legalOpen && (
              <div className="absolute left-0 top-full z-50 grid w-[340px] grid-cols-2 gap-1 rounded-xl border border-[#F5BD36]/30 bg-[#092B50] p-2 shadow-2xl">
                {legalLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setLegalOpen(false)}
                    className="block rounded-lg px-2.5 py-1.5 text-xs font-semibold text-neutral-100 transition hover:bg-[#F5BD36] hover:text-[#050505]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Call Now (NO phone number shown) */}
          <a
            href={`tel:${phone}`}
            className="inline-flex items-center gap-1 rounded-md border border-[#F5BD36]/40 px-2.5 py-1 text-xs font-semibold text-[#F5BD36] transition hover:bg-[#F5BD36] hover:text-[#050505]"
          >
            <Phone className="h-3 w-3 shrink-0" />
            <span>{t.nav.callNow}</span>
          </a>

          {/* WhatsApp */}
          <WhatsAppButton
            whatsappNumber={settings.whatsapp_number || phone}
            variant="compact"
            label={t.nav.whatsapp}
          />

          {/* Language Selector (English default) */}
          <div className="flex items-center gap-1">
            <Globe2 className="h-3.5 w-3.5 text-[#F5BD36]" />
            <label htmlFor="vfy-lang-select" className="sr-only">
              {t.nav.language}
            </label>
            <select
              id="vfy-lang-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="rounded-md border border-white/20 bg-[#092B50] px-2 py-1 text-xs font-semibold text-white outline-none focus:border-[#F5BD36]"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.code === "en" ? "English" : `${l.nativeName}`}
                </option>
              ))}
            </select>
          </div>

          {/* Login 4-Role Dropdown */}
          {isLoggedIn ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 rounded-md border border-white/20 px-2.5 py-1 text-xs font-semibold text-white transition hover:border-[#F5BD36] hover:text-[#F5BD36]"
            >
              <User className="h-3 w-3 text-[#F5BD36]" />
              <span>{t.nav.dashboard}</span>
            </Link>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => setLoginOpen((prev) => !prev)}
                aria-expanded={loginOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-1 rounded-md border border-white/20 bg-[#092B50] px-2.5 py-1 text-xs font-semibold text-white transition hover:border-[#F5BD36] hover:text-[#F5BD36]"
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

          {/* Primary CTA: Talk to Lawyer */}
          <Link
            href="/talk-to-a-lawyer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5BD36] px-3.5 py-1.5 text-xs font-extrabold text-[#050505] shadow-sm transition hover:bg-[#e5ae26]"
          >
            <span>Talk to Lawyer</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </nav>

        {/* Mobile Compact Right Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <a
            href={`tel:${phone}`}
            className="inline-flex items-center gap-1 rounded-md border border-[#F5BD36]/50 px-2 py-1 text-[11px] font-bold text-[#F5BD36]"
          >
            <Phone className="h-3 w-3" />
            <span>{t.nav.callNow}</span>
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center rounded-lg border border-white/20 p-1.5 text-white hover:border-[#F5BD36]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="max-h-[82vh] overflow-y-auto border-t border-white/10 bg-[#050505] px-4 py-4 lg:hidden">
          {/* Quick Language, Call Now, WhatsApp */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div className="flex items-center gap-1.5">
              <Globe2 className="h-3.5 w-3.5 text-[#F5BD36]" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                aria-label={t.nav.language}
                className="rounded-md border border-white/20 bg-[#092B50] px-2 py-1 text-xs font-semibold text-white outline-none"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.code === "en" ? "English" : `${l.nativeName} (${l.englishName})`}
                  </option>
                ))}
              </select>
            </div>
            <WhatsAppButton
              whatsappNumber={settings.whatsapp_number || phone}
              variant="pill"
              label={t.nav.whatsapp}
            />
          </div>

          {/* Consult an Expert Options */}
          <div className="mt-3">
            <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-[#F5BD36]">
              Consult an Expert
            </p>
            <div className="mt-1.5 grid gap-1 sm:grid-cols-2">
              {EXPERT_OPTIONS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:text-[#F5BD36]"
                >
                  <span>{item.label}</span>
                  <span className="text-[10px] text-[#F5BD36]">{item.badge}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Legal Navigation */}
          <div className="mt-4 border-t border-white/10 pt-3">
            <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-[#F5BD36]">
              {t.nav.legalSection}
            </p>
            <div className="mt-1.5 grid grid-cols-2 gap-1">
              {legalLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-2.5 py-2 text-xs text-neutral-200 hover:bg-white/5 hover:text-[#F5BD36]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Login 4-Role Options */}
          <div className="mt-4 border-t border-white/10 pt-3">
            <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-[#F5BD36]">
              {t.nav.login}
            </p>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              {isLoggedIn ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="col-span-2 rounded-lg bg-white/5 px-3 py-2 text-xs font-semibold text-[#F5BD36]"
                >
                  {t.nav.dashboard}
                </Link>
              ) : (
                loginRoleOptions.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg bg-white/5 px-3 py-2 text-xs text-neutral-100 hover:text-[#F5BD36]"
                  >
                    {item.label}
                  </Link>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 border-t border-white/10 pt-3">
            <Link
              href="/talk-to-a-lawyer"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5BD36] px-4 py-2.5 text-sm font-extrabold text-[#050505]"
            >
              <span>Talk to Lawyer</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
