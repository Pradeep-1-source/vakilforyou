"use client";

import React, { useMemo, useState } from "react";
import { BookOpen, Download, ExternalLink, FileText, Lock } from "lucide-react";
import type { LegalResource } from "@/types/upgrade";

const JUNIOR_DASHBOARD_SECTIONS = [
  "All Sections",
  "Legal Document Formats",
  "Petition References",
  "Criminal Case Formats",
  "Bail Petition Formats",
  "Original Suit Formats",
  "Section 138 Case Formats",
  "Legal Learning Resources",
] as const;

export function JuniorDashboardClient({
  resources,
}: {
  resources: LegalResource[];
}) {
  const [activeSection, setActiveSection] = useState<string>("All Sections");

  const filtered = useMemo(() => {
    if (activeSection === "All Sections") return resources;
    const key = activeSection.toLowerCase();
    return resources.filter((r) => {
      const cat = (r.category || "").toLowerCase();
      if (key.includes("138")) return cat.includes("138") || r.title.toLowerCase().includes("138");
      if (key.includes("bail")) return cat.includes("bail");
      if (key.includes("criminal")) return cat.includes("criminal");
      if (key.includes("original suit")) return cat.includes("suit");
      if (key.includes("petition")) return cat.includes("petition") || cat.includes("vakalat");
      if (key.includes("learning")) return cat.includes("judgment") || cat.includes("resource") || cat.includes("learning");
      return cat.includes("format") || cat.includes("vakalat") || cat.includes("document");
    });
  }, [resources, activeSection]);

  return (
    <div className="space-y-8">
      {/* 7 Dedicated Learning & Format Category Sections */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {JUNIOR_DASHBOARD_SECTIONS.filter((s) => s !== "All Sections").map((sec) => {
          const active = activeSection === sec;
          return (
            <button
              key={sec}
              type="button"
              onClick={() => setActiveSection(active ? "All Sections" : sec)}
              className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                active
                  ? "border-[#092B50] bg-[#092B50] text-[#F5BD36] shadow-md"
                  : "border-neutral-200 bg-white text-[#092B50] hover:border-[#F5BD36]"
              }`}
            >
              <BookOpen className="h-5 w-5 shrink-0" />
              <span className="text-xs font-bold">{sec}</span>
            </button>
          );
        })}
      </div>

      {/* Paid Document Policy Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#F5BD36]/40 bg-[#FFFDF5] p-4 text-xs text-[#092B50]">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#d9a01c]" />
        <p>
          <strong>Resource Access Policy:</strong> Free published court formats can be downloaded directly. Paid specialized drafting packs require verified payment before download access is granted.
        </p>
      </div>

      {/* Filtered Resources */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold text-[#092B50]">
            {activeSection}
          </h2>
          {activeSection !== "All Sections" && (
            <button
              type="button"
              onClick={() => setActiveSection("All Sections")}
              className="text-xs font-bold text-[#092B50] underline"
            >
              Show All Sections
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center">
            <FileText className="mx-auto h-10 w-10 text-[#092B50]/40" />
            <h3 className="mt-3 font-serif text-lg font-bold text-[#092B50]">
              No Published Formats In This Section Yet
            </h3>
            <p className="mx-auto mt-1 max-w-lg text-xs text-neutral-600">
              Court formats, Section 138 complaints, Bail petitions, Original Suits, and learning materials uploaded and published in the Admin Dashboard appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const isPaid = Boolean(
                (item as LegalResource & { is_paid?: boolean }).is_paid
              );
              const fee = (item as LegalResource & { fee_inr?: number }).fee_inr ?? 0;

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#F7FAFF] px-2.5 py-0.5 text-[11px] font-bold text-[#092B50]">
                        {item.category}
                      </span>
                      {isPaid && fee > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                          <Lock className="h-3 w-3" /> Paid (₹{fee})
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                          Free Access
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 font-serif text-lg font-bold text-[#050505]">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 border-t border-neutral-100 pt-3">
                    {isPaid || fee > 0 ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800">
                        <Lock className="h-3.5 w-3.5" />
                        Payment verification required before download
                      </span>
                    ) : item.file_path ? (
                      <a
                        href={`/api/legal-resources/${item.id}/download`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#092B50] hover:text-[#d9a01c]"
                      >
                        <Download className="h-4 w-4" />
                        Download Format
                      </a>
                    ) : item.external_url ? (
                      <a
                        href={item.external_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#092B50] hover:text-[#d9a01c]"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Open Resource
                      </a>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
