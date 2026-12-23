"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Download, ExternalLink, FileText, UserPlus } from "lucide-react";
import type { LegalResource } from "@/types/upgrade";

const RESOURCE_CATEGORIES = [
  "All",
  "Vakalat Forms",
  "Legal Document Formats",
  "Original Suit Formats",
  "Criminal Case Formats",
  "Bail Petition Formats",
  "Petition References",
  "Legal Judgments",
  "Case Resources",
];

export function JuniorAdvocatePortal({ resources }: { resources: LegalResource[] }) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredResources = useMemo(() => {
    if (selectedCategory === "All") return resources;
    return resources.filter((r) => r.category === selectedCategory);
  }, [resources, selectedCategory]);

  return (
    <div className="space-y-10">
      {/* Legal Reference Documents Section */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#092B50]">
              <BookOpen className="h-4 w-4 text-[#F5BD36]" />
              Drafting Library &amp; Court Formats
            </span>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#050505]">
              Legal Reference Documents &amp; Formats
            </h2>
          </div>

          <Link
            href="/register/junior-advocate"
            className="inline-flex items-center gap-2 rounded-xl bg-[#092B50] px-5 py-2.5 text-xs font-bold text-[#F5BD36] transition hover:bg-[#050505]"
          >
            <UserPlus className="h-4 w-4" />
            Junior Advocate Registration
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {RESOURCE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                selectedCategory === cat
                  ? "bg-[#092B50] text-[#F5BD36]"
                  : "border border-neutral-300 bg-white text-neutral-700 hover:border-[#092B50]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filteredResources.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center">
            <FileText className="mx-auto h-10 w-10 text-[#092B50]/40" />
            <h3 className="mt-3 font-serif text-lg font-bold text-[#092B50]">
              Legal Reference Formats Managed via Admin Dashboard
            </h3>
            <p className="mx-auto mt-1 max-w-xl text-xs leading-relaxed text-neutral-600">
              Vakalat forms, Original Suit formats, Criminal &amp; Bail petitions, Petition references, and Judgments uploaded by the VakilforYou administration appear here automatically once published.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredResources.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:border-[#F5BD36]"
              >
                <div>
                  <span className="rounded-full bg-[#F7FAFF] px-2.5 py-1 text-[11px] font-bold text-[#092B50]">
                    {item.category}
                  </span>
                  <h3 className="mt-3 font-serif text-lg font-bold text-[#050505]">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="mt-2 text-xs leading-relaxed text-neutral-600">
                      {item.description}
                    </p>
                  )}
                </div>
                <div className="mt-4 border-t border-neutral-100 pt-3">
                  {item.file_path ? (
                    <a
                      href={`/api/legal-resources/${item.id}/download`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#092B50] hover:text-[#F5BD36]"
                    >
                      <Download className="h-4 w-4" />
                      Download Reference Format
                    </a>
                  ) : item.external_url ? (
                    <a
                      href={item.external_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#092B50] hover:text-[#F5BD36]"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Open Reference Link
                    </a>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
