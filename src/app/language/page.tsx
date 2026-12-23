"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Globe2 } from "lucide-react";
import { useLanguage, SUPPORTED_LANGUAGES } from "@/components/providers/LanguageProvider";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { LanguageCode } from "@/lib/i18n/translations";

export default function LanguageSelectionPage() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();

  function handleSelect(code: LanguageCode) {
    setLanguage(code);
    router.push("/");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#050505] via-[#092B50] to-[#050505] text-white">
      <div className="mx-auto flex max-w-5xl flex-col px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <BrandLogo
            logoUrl="/images/vakilforyou-logo.jpg"
            brandName="VakilforYou"
            tagline="All Problem One Solution"
            size="md"
            variant="dark"
          />
          <button
            type="button"
            onClick={() => router.push("/")}
            className="inline-flex items-center gap-2 rounded-full border border-[#F5BD36]/40 bg-white/5 px-4 py-2 text-xs font-semibold text-[#F5BD36] transition hover:bg-[#F5BD36] hover:text-[#050505]"
          >
            {t.common.continueBtn}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-12 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#F5BD36]/40 bg-[#F5BD36]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#F5BD36]">
            <Globe2 className="h-4 w-4" />
            Multilingual Legal Platform
          </span>
          <h1 className="mt-5 font-serif text-3xl font-bold sm:text-5xl">
            {t.common.chooseLanguageTitle}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-neutral-300 sm:text-base">
            {t.common.chooseLanguageSubtitle}
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SUPPORTED_LANGUAGES.map((opt) => {
            const active = language === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => handleSelect(opt.code)}
                className={`group relative flex flex-col justify-between rounded-2xl border p-6 text-left transition-all duration-200 hover:-translate-y-1 ${
                  active
                    ? "border-[#F5BD36] bg-[#F5BD36] text-[#050505] shadow-xl shadow-[#F5BD36]/20"
                    : "border-white/15 bg-white/5 text-white hover:border-[#F5BD36]/70 hover:bg-white/10"
                }`}
              >
                <div className="flex items-start justify-between">
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold uppercase tracking-wider ${
                      active
                        ? "bg-[#050505] text-[#F5BD36]"
                        : "bg-[#092B50] text-[#F5BD36]"
                    }`}
                  >
                    {opt.code}
                  </span>
                  {active ? (
                    <CheckCircle2 className="h-5 w-5 text-[#050505]" />
                  ) : (
                    <ArrowRight className="h-4 w-4 text-neutral-400 transition-transform group-hover:translate-x-1 group-hover:text-[#F5BD36]" />
                  )}
                </div>

                <div className="mt-6">
                  <p className="text-2xl font-extrabold tracking-tight">
                    {opt.nativeName}
                  </p>
                  <p
                    className={`mt-1 text-sm font-semibold ${
                      active ? "text-[#050505]/80" : "text-neutral-300"
                    }`}
                  >
                    {opt.englishName}
                  </p>
                  <p
                    className={`mt-2 text-xs ${
                      active ? "text-[#050505]/70" : "text-neutral-400"
                    }`}
                  >
                    {opt.regionHint}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <p className="mt-10 text-center text-xs text-neutral-400">
          English is the default platform language. You can switch languages anytime from the top navigation bar.
        </p>
      </div>
    </div>
  );
}
