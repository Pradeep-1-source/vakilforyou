"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, Loader2, Save, Search, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { PrivateFileLinkButton } from "@/components/admin/PrivateFileLinkButton";

export type SubmissionModuleKey =
  | "advocate_registrations"
  | "law_student_registrations"
  | "free_legal_aid_requests"
  | "legal_notice_requests"
  | "legal_opinion_requests"
  | "work_from_home_applications";

const STATUS_OPTIONS: Record<SubmissionModuleKey, string[]> = {
  advocate_registrations: ["Pending", "Approved", "Rejected"],
  law_student_registrations: ["Pending", "Reviewed", "Shortlisted", "Archived"],
  free_legal_aid_requests: ["Pending", "Under Review", "Approved", "Declined", "Closed"],
  legal_notice_requests: ["Pending", "Under Review", "In Progress", "Completed", "Closed"],
  legal_opinion_requests: ["Pending", "Under Review", "Completed", "Closed"],
  work_from_home_applications: ["Pending", "Shortlisted", "Rejected", "Hired"],
};

export function SubmissionsAdminTab({ module }: { module: SubmissionModuleKey }) {
  const { showToast } = useToast();
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [migrationPending, setMigrationPending] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null);
  const [statusDraft, setStatusDraft] = useState("");
  const [remarksDraft, setRemarksDraft] = useState("");
  const [saving, setSaving] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/modules/${module}`);
      const json = await res.json();
      setItems(json.items ?? []);
      setMigrationPending(Boolean(json.migrationPending));
      setSelected(null);
    } finally {
      setLoading(false);
    }
  }, [module]);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/modules/${module}`)
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        setItems(json.items ?? []);
        setMigrationPending(Boolean(json.migrationPending));
        setSelected(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [module]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const status = String(item.status || "");
      const matchS = statusFilter === "All" || status === statusFilter;
      const haystack = JSON.stringify(item).toLowerCase();
      return matchS && (!q || haystack.includes(q));
    });
  }, [items, search, statusFilter]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/modules/${module}/${String(selected.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: statusDraft,
          admin_remarks: remarksDraft || null,
        }),
      });
      if (!res.ok) throw new Error("Failed to update");
      showToast({ title: "Record Updated", type: "success" });
      loadItems();
    } catch {
      showToast({ title: "Update Error", type: "error" });
    } finally {
      setSaving(false);
    }
  }

  async function handleApproveAndPublishAssociate(regId: string) {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/modules/advocate_registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "publish_associate",
          registrationId: regId,
          admin_remarks: remarksDraft || "Verified and published to Associates.",
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Publish failed");
      showToast({
        title: "Approved & Published",
        description: "Advocate is now listed in Our Associates.",
        type: "success",
      });
      loadItems();
    } catch (err) {
      showToast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this record permanently?")) return;
    await fetch(`/api/admin/modules/${module}/${id}`, { method: "DELETE" });
    showToast({ title: "Deleted", type: "success" });
    loadItems();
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
        Run <code>supabase/upgrade_009_010_all_in_one.sql</code> in Supabase SQL Editor to enable <code>{module}</code>.
      </div>
    );
  }

  const statuses = STATUS_OPTIONS[module];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3 rounded-2xl border border-neutral-200 bg-white p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search submissions..."
            className="w-full rounded-xl border border-neutral-300 py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
        >
          <option value="All">All Statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>{s}</option>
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
                {String(selected.full_name || selected.applicant_name || "Submission")}
              </h3>
              <p className="font-mono text-xs text-neutral-500">
                {String(selected.registration_code || selected.reference_code || "")}
              </p>
            </div>
            <button type="button" onClick={() => setSelected(null)} className="text-xs font-bold">
              Close
            </button>
          </div>

          <div className="grid gap-3 rounded-xl bg-[#F7FAFF] p-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(selected)
              .filter(
                ([k, v]) =>
                  v !== null &&
                  v !== "" &&
                  !["id", "document_paths", "supporting_doc_paths", "photo_path", "resume_path", "income_proof_path", "updated_at"].includes(k)
              )
              .map(([k, v]) => (
                <div key={k} className="break-words">
                  <span className="font-bold uppercase text-neutral-500">{k.replace(/_/g, " ")}: </span>
                  <span className="text-[#050505]">
                    {Array.isArray(v) ? v.join(", ") : String(v)}
                  </span>
                </div>
              ))}
          </div>

          {/* Private File Attachments */}
          <div className="flex flex-wrap gap-2">
            {typeof selected.photo_path === "string" && selected.photo_path && (
              <PrivateFileLinkButton storageRef={selected.photo_path} label="View Profile Photo" />
            )}
            {typeof selected.resume_path === "string" && selected.resume_path && (
              <PrivateFileLinkButton storageRef={selected.resume_path} label="Download Resume" variant="download" />
            )}
            {typeof selected.income_proof_path === "string" && selected.income_proof_path && (
              <PrivateFileLinkButton storageRef={selected.income_proof_path} label="View Income Proof" variant="download" />
            )}
            {Array.isArray(selected.document_paths) &&
              selected.document_paths.map((ref, idx) => (
                <PrivateFileLinkButton
                  key={String(ref)}
                  storageRef={String(ref)}
                  label={`Document #${idx + 1}`}
                  variant="download"
                />
              ))}
            {Array.isArray(selected.supporting_doc_paths) &&
              selected.supporting_doc_paths.map((ref, idx) => (
                <PrivateFileLinkButton
                  key={String(ref)}
                  storageRef={String(ref)}
                  label={`Supporting Doc #${idx + 1}`}
                  variant="download"
                />
              ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">Application Status</label>
              <select
                value={statusDraft}
                onChange={(e) => setStatusDraft(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Admin Remarks</label>
              <input
                value={remarksDraft}
                onChange={(e) => setRemarksDraft(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-3">
            {module === "advocate_registrations" && (
              <button
                type="button"
                disabled={saving}
                onClick={() => handleApproveAndPublishAssociate(String(selected.id))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
              >
                <CheckCircle2 className="h-4 w-4" />
                Approve &amp; Publish to Our Associates
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#092B50] px-5 py-2.5 text-xs font-bold text-[#F5BD36]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Update
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-[#F8F8F8] text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Ref ID</th>
              <th className="px-4 py-3">Applicant</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Submitted</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {filtered.map((item) => (
              <tr key={String(item.id)}>
                <td className="px-4 py-3 font-mono text-xs font-bold text-[#092B50]">
                  {String(item.registration_code || item.reference_code || "—")}
                </td>
                <td className="px-4 py-3 font-bold">
                  {String(item.full_name || item.applicant_name || "—")}
                </td>
                <td className="px-4 py-3 text-xs text-neutral-600">
                  {String(item.mobile || "")} • {String(item.email || "")}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-[#F7FAFF] px-2.5 py-1 text-xs font-bold text-[#092B50]">
                    {String(item.status || "Pending")}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-neutral-500">
                  {new Date(String(item.created_at)).toLocaleDateString("en-IN")}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(item);
                        setStatusDraft(String(item.status || statuses[0]));
                        setRemarksDraft(String(item.admin_remarks || ""));
                      }}
                      className="rounded-lg border border-neutral-300 px-3 py-1 text-xs font-bold"
                    >
                      Inspect
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(String(item.id))}
                      className="rounded-lg border border-red-200 p-1.5 text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">
                  No submissions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
