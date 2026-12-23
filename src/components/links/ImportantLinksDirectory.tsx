"use client";

import React, { useMemo, useState } from "react";
import { ExternalLink, Globe, Search } from "lucide-react";
import type { ImportantLinkItem } from "@/types/upgrade";

const LINK_CATEGORIES = [
  "All",
  "Police Station Contacts",
  "District Collector",
  "Deputy Collector",
  "RDO",
  "Tahsildar",
  "VAO",
  "Municipal Corporation",
  "Town Panchayat",
  "Village Panchayat",
  "District Courts",
  "High Court",
  "Supreme Court",
  "Case Status",
  "Judgment Download",
  "LLB and LLM Admissions",
  "Court Video Conferencing",
  "RTI",
  "Government Orders",
];

export function ImportantLinksDirectory({ links }: { links: ImportantLinkItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return links.filter((item) => {
      const catMatch = selectedCategory === "All" || item.category === selectedCategory;
      const textMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.description ?? "").toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [links, selectedCategory, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Police, Collector, Tahsildar, eCourts, RTI, TNDALU..."
            className="w-full rounded-xl border border-neutral-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#092B50]"
          />
        </div>
        <span className="text-xs font-bold text-[#092B50]">
          {filtered.length} Verified Portal{filtered.length === 1 ? "" : "s"}
        </span>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {LINK_CATEGORIES.map((cat) => (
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

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center">
          <Globe className="mx-auto h-10 w-10 text-[#092B50]/40" />
          <h2 className="mt-3 font-serif text-xl font-bold text-[#092B50]">
            No Matching Links Found
          </h2>
          <p className="mt-1 text-xs text-neutral-600">
            {links.length === 0
              ? "Run migration 010_seed_upgrade_data.sql or add links in the Admin Dashboard under Important Links Management."
              : "Try clearing the search query or selecting All categories."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#F5BD36] hover:shadow-md"
            >
              <div>
                <span className="inline-block rounded-full bg-[#F7FAFF] px-3 py-1 text-[11px] font-bold text-[#092B50]">
                  {item.category}
                </span>
                <h3 className="mt-3 font-serif text-lg font-bold text-[#050505] group-hover:text-[#092B50]">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="mt-2 text-xs leading-relaxed text-neutral-600">
                    {item.description}
                  </p>
                )}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-3 text-xs font-bold text-[#092B50]">
                <span className="truncate max-w-[200px] text-neutral-400 font-normal">
                  {item.url}
                </span>
                <span className="inline-flex items-center gap-1 text-[#092B50] group-hover:text-[#F5BD36]">
                  Visit Portal
                  <ExternalLink className="h-3.5 w-3.5" />
                </span>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
