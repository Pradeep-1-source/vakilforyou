"use client";

import React from "react";
import { ArrowLeft, ArrowRight, BookOpen, GraduationCap, Scale, Search } from "lucide-react";
import type { PublicAccountType } from "@/lib/role-routing";

export const ACCOUNT_TYPE_CARDS: Array<{
  type: PublicAccountType;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  badge: string;
}> = [
  {
    type: "client",
    title: "LOOKING FOR AN ADVOCATE",
    description:
      "Find a verified advocate and get legal assistance for your problem.",
    icon: Search,
    badge: "Client Account",
  },
  {
    type: "advocate",
    title: "ADVOCATE",
    description:
      "Register as an advocate, receive client enquiries and access advocate resources.",
    icon: Scale,
    badge: "Advocate Portal",
  },
  {
    type: "junior_advocate",
    title: "JUNIOR ADVOCATE",
    description:
      "Access legal document formats, references and professional learning resources.",
    icon: BookOpen,
    badge: "Junior Portal",
  },
  {
    type: "law_student",
    title: "LAW STUDENT",
    description:
      "Find internships, gain practical experience and get assistance with enrolment.",
    icon: GraduationCap,
    badge: "Student Portal",
  },
];

export function AccountTypeSelector({
  onSelect,
  onBackToLogin,
}: {
  onSelect: (type: PublicAccountType) => void;
  onBackToLogin: () => void;
}) {
  return (
    <div className="animate-fade-in-up w-full max-w-4xl overflow-hidden rounded-3xl border border-[#F5BD36]/40 bg-white shadow-2xl">
      <div className="bg-gradient-to-r from-[#050505] via-[#092B50] to-[#050505] px-6 py-7 text-white sm:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToLogin}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-neutral-200 transition hover:border-[#F5BD36] hover:text-[#F5BD36]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Login
          </button>
          <span className="rounded-full bg-[#F5BD36]/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F5BD36]">
            Step 1 of 2 • Account Type
          </span>
        </div>

        <h1 className="mt-4 font-serif text-3xl font-bold sm:text-4xl">
          Create Your VakilforYou Account
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-300">
          Select the category that best describes you to open your tailored registration form and role-specific dashboard.
        </p>
      </div>

      <div className="p-6 sm:p-10">
        <div className="grid gap-4 sm:grid-cols-2">
          {ACCOUNT_TYPE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.type}
                type="button"
                onClick={() => onSelect(card.type)}
                className="group flex flex-col justify-between rounded-2xl border border-neutral-200 bg-[#FFFDF5] p-6 text-left shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#092B50] hover:bg-white hover:shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#092B50] text-[#F5BD36] transition group-hover:bg-[#F5BD36] group-hover:text-[#050505]">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="rounded-full border border-[#092B50]/15 bg-[#F7FAFF] px-3 py-1 text-[11px] font-bold text-[#092B50]">
                      {card.badge}
                    </span>
                  </div>

                  <h2 className="mt-4 font-serif text-lg font-extrabold tracking-wide text-[#092B50]">
                    {card.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-neutral-600 sm:text-sm">
                    {card.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-1.5 text-xs font-bold text-[#092B50] group-hover:text-[#d9a01c]">
                  Continue with {card.title}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-8 border-t border-neutral-200 pt-5 text-center text-xs text-neutral-600">
          Already have an account?{" "}
          <button
            type="button"
            onClick={onBackToLogin}
            className="font-bold text-[#092B50] underline hover:text-[#d9a01c]"
          >
            Login here
          </button>
        </div>
      </div>
    </div>
  );
}
