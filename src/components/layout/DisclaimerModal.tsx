"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Scale, ShieldAlert } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { DisclaimerRecord } from "@/types/upgrade";

export function DisclaimerModal() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const [disclaimer, setDisclaimer] = useState<DisclaimerRecord | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) {
      return;
    }

    let active = true;
    fetch("/api/public/site-extras", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (!active || !data?.disclaimer) return;
        const d = data.disclaimer as DisclaimerRecord;
        const key = `vfy_disclaimer_accepted_${d.id}_${d.updated_at || "v1"}`;
        try {
          if (window.sessionStorage.getItem(key) === "1") {
            return;
          }
        } catch {
          // Ignore storage restrictions
        }
        setDisclaimer(d);
        setOpen(true);
      })
      .catch(() => {
        // Gracefully skip if unavailable
      });

    return () => {
      active = false;
    };
  }, [pathname]);

  if (!open || !disclaimer || pathname?.startsWith("/admin")) {
    return null;
  }

  function handleAgree() {
    if (!disclaimer) return;
    const key = `vfy_disclaimer_accepted_${disclaimer.id}_${disclaimer.updated_at || "v1"}`;
    try {
      window.sessionStorage.setItem(key, "1");
    } catch {
      // Ignore storage errors
    }
    setOpen(false);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vfy-disclaimer-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-hidden rounded-3xl border border-[#F5BD36]/50 bg-white shadow-2xl">
        <div className="flex items-center gap-3 bg-[#092B50] px-6 py-4 text-white">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5BD36] text-[#050505]">
            <Scale className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#F5BD36]">
              {t.disclaimer.closeNotice}
            </p>
            <h2 id="vfy-disclaimer-title" className="font-serif text-xl font-bold">
              {disclaimer.title}
            </h2>
          </div>
        </div>

        <div className="max-h-[55vh] overflow-y-auto px-6 py-5 text-sm leading-relaxed text-neutral-700 whitespace-pre-line">
          {disclaimer.content}
        </div>

        <div className="flex flex-col gap-3 border-t border-neutral-200 bg-[#FFFDF5] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs text-neutral-600">
            <ShieldAlert className="h-4 w-4 shrink-0 text-[#092B50]" />
            VakilforYou — All Problem One Solution
          </span>
          <button
            type="button"
            onClick={handleAgree}
            className="inline-flex w-full items-center justify-center rounded-xl bg-[#092B50] px-6 py-3 text-sm font-bold text-[#F5BD36] shadow transition hover:bg-[#050505] sm:w-auto"
          >
            {disclaimer.agree_button_text || t.disclaimer.agreeContinue}
          </button>
        </div>
      </div>
    </div>
  );
}
