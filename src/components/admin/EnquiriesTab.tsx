"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, Save, Search, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { PrivateFileLinkButton } from "@/components/admin/PrivateFileLinkButton";
import type { EnquiryStatus } from "@/types/database";
import type { ExtendedEnquiry } from "@/types/upgrade";

const ENQUIRY_STATUSES: EnquiryStatus[] = [
  "New",
  "Contacted",
  "In Progress",
  "Resolved",
  "Closed",
];

export function EnquiriesTab() {
  const { showToast } = useToast();
  const [enquiries, setEnquiries] = useState<ExtendedEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [selected, setSelected] = useState<ExtendedEnquiry | null>(null);
  const [statusDraft, setStatusDraft] = useState<EnquiryStatus>("New");
  const [notesDraft, setNotesDraft] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/enquiries");
      const json = await res.json();
      setEnquiries(json.enquiries ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/enquiries")
      .then((res) => res.json())
      .then((json) => {
        if (active) setEnquiries(json.enquiries ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((eq) => {
      const matchesStatus = statusFilter === "All" || eq.status === statusFilter;
      const matchesQ =
        !q ||
        eq.name.toLowerCase().includes(q) ||
        eq.phone.toLowerCase().includes(q) ||
        eq.legal_problem.toLowerCase().includes(q) ||
        (eq.district ?? "").toLowerCase().includes(q) ||
        (eq.enquiry_code ?? "").toLowerCase().includes(q);
      return matchesStatus && matchesQ;
    });
  }, [enquiries, search, statusFilter]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: statusDraft,
          internal_notes: notesDraft || null,
        }),
      });
      if (!res.ok) throw new Error("Update failed");
      showToast({ title: "Enquiry Updated", type: "success" });
      setSelected(null);
      loadData();
    } catch {
      showToast({ title: "Update Error", type: "error" });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this client enquiry?")) return;
    await fetch(`/api/admin/enquiries/${id}`, { method: "DELETE" });
    showToast({ title: "Enquiry Deleted", type: "success" });
    loadData();
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#F5BD36]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, mobile, district, legal problem..."
            className="w-full rounded-xl border border-neutral-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#092B50]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
        >
          <option value="All">All Statuses</option>
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {selected && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-[#F5BD36] bg-white p-6 shadow-md"
        >
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-serif text-xl font-bold text-[#092B50]">
                {selected.name} {selected.age ? `(Age ${selected.age})` : ""}
              </h3>
              <p className="text-xs text-neutral-600">
                {selected.enquiry_code ? `${selected.enquiry_code} • ` : ""}
                {selected.phone} • {selected.email} • {selected.legal_problem}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="text-xs font-bold text-neutral-500 hover:text-black"
            >
              Close
            </button>
          </div>

          {(selected.district || selected.police_station || selected.nearby_court || selected.opponent_district) && (
            <div className="grid gap-2 rounded-xl border border-neutral-200 bg-[#F7FAFF] p-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
              {selected.district && <p><strong>District:</strong> {selected.district}</p>}
              {selected.taluk && <p><strong>Taluk:</strong> {selected.taluk}</p>}
              {selected.police_station && <p><strong>Police Station:</strong> {selected.police_station}</p>}
              {selected.nearby_court && <p><strong>Nearby Court:</strong> {selected.nearby_court}</p>}
              {selected.nearby_landmark && <p><strong>Landmark:</strong> {selected.nearby_landmark}</p>}
              {selected.opponent_district && (
                <p>
                  <strong>Opponent:</strong> {selected.opponent_district}
                  {selected.opponent_taluk ? `, ${selected.opponent_taluk}` : ""}
                </p>
              )}
            </div>
          )}

          <div className="rounded-xl bg-[#F8F8F8] p-4 text-sm whitespace-pre-wrap text-neutral-800">
            {selected.message}
          </div>

          {/* Private Uploaded Documents, Photos & Voice */}
          {((selected.document_paths?.length ?? 0) > 0 ||
            (selected.photo_paths?.length ?? 0) > 0 ||
            selected.voice_path) && (
            <div className="space-y-2 rounded-xl border border-neutral-200 p-4">
              <p className="text-xs font-bold uppercase text-[#092B50]">
                Confidential Client Attachments (Expiring Signed URLs)
              </p>
              <div className="flex flex-wrap gap-2">
                {(selected.document_paths ?? []).map((ref, idx) => (
                  <PrivateFileLinkButton
                    key={ref}
                    storageRef={ref}
                    label={`Document #${idx + 1}`}
                    variant="download"
                  />
                ))}
                {(selected.photo_paths ?? []).map((ref, idx) => (
                  <PrivateFileLinkButton
                    key={ref}
                    storageRef={ref}
                    label={`Photo #${idx + 1}`}
                  />
                ))}
                {selected.voice_path && (
                  <PrivateFileLinkButton
                    storageRef={selected.voice_path}
                    label="Play / Download Voice Note"
                  />
                )}
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">Status</label>
              <select
                value={statusDraft}
                onChange={(e) => setStatusDraft(e.target.value as EnquiryStatus)}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
              >
                {ENQUIRY_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Internal Remarks</label>
              <input
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#092B50] px-5 py-2.5 text-xs font-bold text-[#F5BD36]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Enquiry
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-[#F8F8F8] text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">District / Source</th>
              <th className="px-4 py-3">Legal Problem</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">
                  No matching client enquiries found.
                </td>
              </tr>
            ) : (
              filtered.map((eq) => (
                <tr key={eq.id}>
                  <td className="px-4 py-3">
                    <p className="font-bold">{eq.name}</p>
                    <p className="text-xs text-neutral-500">
                      {eq.phone} • {eq.email}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <p className="font-semibold">{eq.district || "—"}</p>
                    <p className="text-neutral-500">{eq.source_type || "contact"}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">{eq.legal_problem}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-[#F7FAFF] px-2.5 py-1 text-xs font-bold text-[#092B50]">
                      {eq.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-neutral-500">
                    {new Date(eq.created_at).toLocaleDateString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(eq);
                          setStatusDraft(eq.status);
                          setNotesDraft(eq.internal_notes ?? "");
                        }}
                        className="rounded-lg border border-neutral-300 px-3 py-1 text-xs font-bold hover:border-[#092B50]"
                      >
                        Inspect
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(eq.id)}
                        className="rounded-lg border border-red-200 p-1.5 text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
