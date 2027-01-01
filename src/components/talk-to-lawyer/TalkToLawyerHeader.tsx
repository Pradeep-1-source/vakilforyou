"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, Globe2, Menu, Phone, User, X } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { WhatsAppButton } from "@/components/ui/WhatsAppLink";
import {
  SUPPORTED_LANGUAGES,
  useLanguage,
} from "@/components/providers/LanguageProvider";
import type { LanguageCode } from "@/lib/i18n/translations";
import type { WebsiteSettings } from "@/types/database";

interface TalkToLawyerHeaderProps {
  settings: WebsiteSettings;
  isLoggedIn?: boolean;
}

const EXPERT_LINKS = [
  { label: "Talk to a Lawyer", href: "/talk-to-a-lawyer" },
  { label: "Talk to a Chartered Accountant", href: "/consult-expert/chartered-accountant" },
  { label: "Talk to a Trademark Lawyer", href: "/consult-expert/trademark-lawyer" },
  { label: "Talk to a Company Secretary", href: "/consult-expert/company-secretary" },
];

export function TalkToLawyerHeader({
  settings,
  isLoggedIn,
}: TalkToLawyerHeaderProps) {
  const { language, setLanguage, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [expertOpen, setExpertOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);

  const phone = settings.contact_phone?.trim() || "8122570684";

  const loginRoleOptions = [
    { label: t.nav.loginAsClient, href: "/login?role=client" },
    { label: t.nav.loginAsAdvocate, href: "/login?role=advocate" },
    { label: t.nav.loginAsJuniorAdvocate, href: "/login?role=junior_advocate" },
    { label: t.nav.loginAsLawStudent, href: "/login?role=law_student" },
  ];

  const legalLinks = [
    { label: "Legal Services", href: "/services" },
    { label: "Our Associates", href: "/associates" },
    { label: "Free Legal Aid", href: "/free-legal-aid" },
    { label: "Important Links", href: "/important-links" },
    { label: "About Us", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Privacy Policy", href: "/privacy-policy" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white/98 shadow-xs backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:px-5 lg:px-6">
        <BrandLogo
          logoUrl={settings.logo_url}
          brandName={settings.brand_name}
          tagline={settings.tagline}
          size="sm"
          variant="light"
        />

        {/* Desktop Compact Nav */}
        <div className="hidden items-center gap-3.5 lg:flex">
          {/* Consult an Expert */}
          <div
            className="relative"
            onMouseEnter={() => setExpertOpen(true)}
            onMouseLeave={() => setExpertOpen(false)}
          >
            <button
              type="button"
              onClick={() => setExpertOpen((v) => !v)}
              className="inline-flex items-center gap-1 py-1.5 text-xs font-bold text-[#082D4A] hover:text-[#20A45A]"
            >
              <span>Consult an Expert</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {expertOpen && (
              <div className="absolute left-0 top-full z-50 w-60 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xl">
                {EXPERT_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setExpertOpen(false)}
                    className="block rounded-lg px-3 py-2 text-xs font-semibold text-[#082D4A] hover:bg-[#F5F8FB] hover:text-[#20A45A]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Legal */}
          <div
            className="relative"
            onMouseEnter={() => setLegalOpen(true)}
            onMouseLeave={() => setLegalOpen(false)}
          >
            <button
              type="button"
              onClick={() => setLegalOpen((v) => !v)}
              className="inline-flex items-center gap-1 py-1.5 text-xs font-bold text-[#082D4A] hover:text-[#20A45A]"
            >
              <span>{t.nav.legalSection}</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {legalOpen && (
              <div className="absolute left-0 top-full z-50 w-52 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xl">
                {legalLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setLegalOpen(false)}
                    className="block rounded-lg px-3 py-2 text-xs font-semibold text-[#082D4A] hover:bg-[#F5F8FB] hover:text-[#20A45A]"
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
            className="inline-flex items-center gap-1 rounded-lg border border-[#082D4A]/25 px-2.5 py-1 text-xs font-bold text-[#082D4A] hover:border-[#082D4A]"
          >
            <Phone className="h-3 w-3" />
            <span>{t.nav.callNow}</span>
          </a>

          {/* WhatsApp */}
          <WhatsAppButton
            whatsappNumber={settings.whatsapp_number || phone}
            variant="pill"
            label={t.nav.whatsapp}
          />

          {/* Language Selector */}
          <div className="flex items-center gap-1 border-l border-neutral-200 pl-3">
            <Globe2 className="h-3.5 w-3.5 text-[#082D4A]" />
            <label htmlFor="ttl-lang-select" className="sr-only">
              Language Selection
            </label>
            <select
              id="ttl-lang-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs font-semibold text-[#082D4A] outline-none"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.code === "en" ? "English" : l.nativeName}
                </option>
              ))}
            </select>
          </div>

          {/* Login / My Account */}
          {isLoggedIn ? (
            <Link
              href="/account"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#082D4A] px-3 py-1 text-xs font-bold text-[#082D4A] transition hover:bg-[#082D4A] hover:text-white"
            >
              <User className="h-3.5 w-3.5" />
              {t.nav.myAccount}
            </Link>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => setLoginOpen((v) => !v)}
                aria-expanded={loginOpen}
                className="inline-flex items-center gap-1 rounded-lg border border-[#082D4A] px-3 py-1 text-xs font-bold text-[#082D4A] transition hover:bg-[#082D4A] hover:text-white"
              >
                {t.nav.login}
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {loginOpen && (
                <div className="absolute right-0 top-full z-50 mt-1.5 w-56 rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl">
                  {loginRoleOptions.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setLoginOpen(false)}
                      className="block rounded-xl px-3 py-2 text-xs font-semibold text-[#082D4A] transition hover:bg-[#F5F8FB] hover:text-[#20A45A]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          <Link
            href="#consultation-form-card"
            className="rounded-lg bg-[#082D4A] px-3 py-1.5 text-xs font-extrabold text-[#F5BD36] transition hover:bg-[#0B3656]"
          >
            Talk to Lawyer
          </Link>
        </div>

        {/* Mobile Right */}
        <div className="flex items-center gap-2 lg:hidden">
          <a
            href={`tel:${phone}`}
            className="inline-flex items-center gap-1 rounded-md border border-[#082D4A]/25 px-2 py-1 text-[11px] font-bold text-[#082D4A]"
          >
            <Phone className="h-3 w-3" />
            <span>{t.nav.callNow}</span>
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center rounded-lg border border-neutral-300 p-1.5 text-[#082D4A]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="max-h-[82vh] overflow-y-auto border-t border-neutral-200 bg-white px-4 py-4 shadow-lg lg:hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              aria-label="Language Selection"
              className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-xs font-semibold text-[#082D4A]"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.code === "en" ? "English" : l.nativeName}
                </option>
              ))}
            </select>
            <WhatsAppButton
              whatsappNumber={settings.whatsapp_number || phone}
              variant="pill"
              label={t.nav.whatsapp}
            />
          </div>

          <div className="mt-3 space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#20A45A]">
              Consult an Expert
            </p>
            {EXPERT_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#082D4A] hover:bg-[#F5F8FB]"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="mt-3 border-t border-neutral-100 pt-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#20A45A]">
              {t.nav.legalSection}
            </p>
            <div className="mt-1 grid grid-cols-2 gap-1">
              {legalLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#082D4A] hover:bg-[#F5F8FB]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {!isLoggedIn && (
            <div className="mt-3 border-t border-neutral-100 pt-3 grid grid-cols-2 gap-1.5">
              {loginRoleOptions.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-[#F5F8FB] px-3 py-2 text-xs font-semibold text-[#082D4A]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
