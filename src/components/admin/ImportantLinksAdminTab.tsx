"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import type { ImportantLinkItem } from "@/types/upgrade";

const LINK_CATEGORIES = [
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

export function ImportantLinksAdminTab() {
  const { showToast } = useToast();
  const [links, setLinks] = useState<ImportantLinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [migrationPending, setMigrationPending] = useState(false);

  const [category, setCategory] = useState(LINK_CATEGORIES[0]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");

  const loadLinks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/modules/important_links");
      const json = await res.json();
      setLinks(json.items ?? []);
      setMigrationPending(Boolean(json.migrationPending));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/modules/important_links")
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        setLinks(json.items ?? []);
        setMigrationPending(Boolean(json.migrationPending));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/modules/important_links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category,
        title,
        url,
        description: description || null,
        display_order: links.length + 1,
        is_active: true,
      }),
    });
    if (res.ok) {
      setTitle("");
      setUrl("");
      setDescription("");
      showToast({ title: "Important Link Added", type: "success" });
      loadLinks();
    } else {
      showToast({ title: "Failed to add link", type: "error" });
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#F5BD36]" />
      </div>
    );
  }

  if (migrationPending) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Run <code>supabase/upgrade_009_010_all_in_one.sql</code> to seed and manage Important Links.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="space-y-4 rounded-2xl border bg-white p-6">
        <h3 className="font-serif text-lg font-bold text-[#092B50]">Add Official Important Link</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
          >
            {LINK_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Portal Name"
            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
          <input
            required
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://official-portal.gov.in"
            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="flex gap-3">
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description..."
            className="flex-1 rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
          <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-[#092B50] px-5 py-2 text-xs font-bold text-[#F5BD36]">
            <Plus className="h-4 w-4" /> Add Link
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-2xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-[#F8F8F8] text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Title &amp; URL</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {links.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-3 text-xs font-bold text-[#092B50]">{l.category}</td>
                <td className="px-4 py-3">
                  <p className="font-bold">{l.title}</p>
                  <p className="text-xs text-neutral-500">{l.url}</p>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/modules/important_links/${l.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ is_active: !l.is_active }),
                      });
                      loadLinks();
                    }}
                    className="rounded-full bg-[#F7FAFF] px-2.5 py-1 text-xs font-bold"
                  >
                    {l.is_active ? "Active" : "Hidden"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/modules/important_links/${l.id}`, { method: "DELETE" });
                      loadLinks();
                    }}
                    className="text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
