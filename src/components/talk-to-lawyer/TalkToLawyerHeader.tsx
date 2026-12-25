"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, Globe2, Menu, User, X } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import {
  SUPPORTED_LANGUAGES,
  useLanguage,
} from "@/components/providers/LanguageProvider";
import type { LanguageCode } from "@/lib/i18n/translations";
import type { WebsiteSettings } from "@/types/database";
import { TALK_TO_LAWYER_CATEGORIES } from "@/lib/talk-to-lawyer-constants";

interface TalkToLawyerHeaderProps {
  settings: WebsiteSettings;
  isLoggedIn?: boolean;
}

export function TalkToLawyerHeader({
  settings,
  isLoggedIn,
}: TalkToLawyerHeaderProps) {
  const { language, setLanguage, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  const loginRoleOptions = [
    { label: t.nav.loginAsClient, href: "/login?role=client" },
    { label: t.nav.loginAsAdvocate, href: "/login?role=advocate" },
    { label: t.nav.loginAsJuniorAdvocate, href: "/login?role=junior_advocate" },
    { label: t.nav.loginAsLawStudent, href: "/login?role=law_student" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: VAKIL FOR YOU Logo */}
        <BrandLogo
          logoUrl={settings.logo_url}
          brandName={settings.brand_name}
          tagline={settings.tagline}
          size="md"
          variant="light"
        />

        {/* Right: Desktop Navigation */}
        <div className="hidden items-center gap-6 lg:flex">
          <nav
            aria-label="Talk to a Lawyer navigation"
            className="flex items-center gap-5 text-sm font-semibold text-[#092B50]"
          >
            <Link href="/" className="transition-colors hover:text-[#d9a01c]">
              Home
            </Link>
            <Link href="/about" className="transition-colors hover:text-[#d9a01c]">
              About Us
            </Link>

            {/* Legal Services Dropdown */}
            <div className="group relative">
              <button
                type="button"
                className="inline-flex items-center gap-1 py-2 transition-colors hover:text-[#d9a01c]"
              >
                Legal Services
                <ChevronDown className="h-4 w-4" />
              </button>
              <div className="invisible absolute left-0 top-full z-50 w-64 rounded-2xl border border-neutral-200 bg-white p-2 opacity-0 shadow-xl transition-all group-hover:visible group-hover:opacity-100">
                <div className="max-h-72 overflow-y-auto">
                  {TALK_TO_LAWYER_CATEGORIES.map((cat) => (
                    <a
                      key={cat}
                      href="#consultation-categories"
                      className="block rounded-xl px-3 py-2 text-xs font-semibold text-[#092B50] transition hover:bg-[#F7FAFF] hover:text-[#d9a01c]"
                    >
                      {cat}
                    </a>
                  ))}
                </div>
                <div className="mt-1 border-t border-neutral-100 pt-1">
                  <Link
                    href="/services"
                    className="block rounded-xl px-3 py-2 text-xs font-bold text-[#092B50] hover:bg-[#FFFDF5]"
                  >
                    Browse All Legal Services →
                  </Link>
                </div>
              </div>
            </div>

            <Link
              href="/associates"
              className="transition-colors hover:text-[#d9a01c]"
            >
              Our Associates
            </Link>
            <Link
              href="/contact"
              className="transition-colors hover:text-[#d9a01c]"
            >
              Contact
            </Link>
          </nav>

          {/* Language Selection */}
          <div className="flex items-center gap-2 border-l border-neutral-200 pl-4">
            <Globe2 className="h-4 w-4 text-[#092B50]" />
            <label htmlFor="ttl-lang-select" className="sr-only">
              Language Selection
            </label>
            <select
              id="ttl-lang-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#092B50] outline-none focus:border-[#092B50]"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName}
                </option>
              ))}
            </select>
            <Link
              href="/language"
              className="text-xs font-semibold text-[#092B50] underline underline-offset-2 hover:text-[#d9a01c]"
            >
              Languages
            </Link>
          </div>

          {/* Login / My Account */}
          {isLoggedIn ? (
            <Link
              href="/account"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#092B50] px-4 py-2 text-xs font-bold text-[#092B50] transition hover:bg-[#092B50] hover:text-white"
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#092B50] px-4 py-2 text-xs font-bold text-[#092B50] transition hover:bg-[#092B50] hover:text-white"
              >
                {t.nav.login}
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {loginOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl">
                  {loginRoleOptions.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setLoginOpen(false)}
                      className="block rounded-xl px-3 py-2 text-xs font-semibold text-[#092B50] transition hover:bg-[#F7FAFF] hover:text-[#d9a01c]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Hamburger Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-xl border border-neutral-300 p-2.5 text-[#092B50] transition hover:border-[#092B50] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 py-5 shadow-lg lg:hidden">
          <nav className="flex flex-col space-y-2 text-sm font-semibold text-[#092B50]">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 hover:bg-[#F7FAFF]"
            >
              Home
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 hover:bg-[#F7FAFF]"
            >
              About Us
            </Link>
            <Link
              href="/services"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 hover:bg-[#F7FAFF]"
            >
              Legal Services
            </Link>
            <Link
              href="/associates"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 hover:bg-[#F7FAFF]"
            >
              Our Associates
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 hover:bg-[#F7FAFF]"
            >
              Contact
            </Link>
            <Link
              href="/language"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 hover:bg-[#F7FAFF]"
            >
              Language Selection
            </Link>
            {isLoggedIn ? (
              <Link
                href="/account"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl bg-[#092B50] px-4 py-3 text-center text-white"
              >
                {t.nav.myAccount}
              </Link>
            ) : (
              <div className="space-y-1.5 rounded-xl border border-neutral-200 bg-[#F7FAFF] p-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#092B50]">
                  {t.nav.login}
                </p>
                {loginRoleOptions.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#092B50] shadow-xs hover:text-[#d9a01c]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
