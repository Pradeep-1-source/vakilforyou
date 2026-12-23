"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Phone } from "lucide-react";

interface FormSuccessCardProps {
  title: string;
  referenceCode: string;
  description: string;
  onReset?: () => void;
  resetLabel?: string;
}

export function FormSuccessCard({
  title,
  referenceCode,
  description,
  onReset,
  resetLabel = "Submit Another Request",
}: FormSuccessCardProps) {
  return (
    <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-lg">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
        <CheckCircle2 className="h-8 w-8" />
      </div>
      <h2 className="mt-4 font-serif text-2xl font-bold text-[#050505]">{title}</h2>
      <div className="mt-3 inline-block rounded-lg border border-[#F5BD36]/50 bg-[#FFFDF5] px-4 py-2">
        <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
          Reference ID
        </span>
        <p className="font-mono text-lg font-extrabold text-[#092B50]">{referenceCode}</p>
      </div>
      <p className="mx-auto mt-3 max-w-lg text-sm text-neutral-600">{description}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="rounded-xl border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-[#050505] transition hover:border-[#092B50]"
          >
            {resetLabel}
          </button>
        )}
        <a
          href="tel:8122570684"
          className="inline-flex items-center gap-2 rounded-xl bg-[#092B50] px-5 py-2.5 text-sm font-bold text-[#F5BD36] transition hover:bg-[#050505]"
        >
          <Phone className="h-4 w-4" />
          Call Support: 8122570684
        </a>
        <Link
          href="/"
          className="rounded-xl bg-[#F5BD36] px-5 py-2.5 text-sm font-bold text-[#050505] transition hover:bg-[#e5ae26]"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
