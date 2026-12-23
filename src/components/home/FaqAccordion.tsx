"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { FAQ } from "@/types/database";

export function FaqAccordion({ faqs }: { faqs: FAQ[] }) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  if (faqs.length === 0) {
    return (
      <div className="rounded-2xl border border-neutral-200 bg-[#F8F8F8] p-8 text-center text-sm text-neutral-600">
        No frequently asked questions are available right now.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {faqs.map((faq) => {
        const isOpen = openId === faq.id;
        return (
          <div
            key={faq.id}
            className="overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-colors hover:border-[#F5BD36]/70"
          >
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : faq.id)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
            >
              <span className="text-sm font-bold text-[#050505] sm:text-base">
                {faq.question}
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-[#d9a01c] transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-neutral-100 bg-[#F8F8F8]/60 px-6 py-4 text-sm leading-relaxed text-neutral-700">
                {faq.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
