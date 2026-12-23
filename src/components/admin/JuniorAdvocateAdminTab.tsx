"use client";

import React, { useCallback, useEffect, useState } from "react";
import { BookOpen, Loader2, Plus, Save, Trash2, Upload } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { PrivateFileLinkButton } from "@/components/admin/PrivateFileLinkButton";
import type { JuniorAdvocateRegistration, LegalResource } from "@/types/upgrade";

const CATEGORIES = [
  "Vakalat Forms",
  "Legal Document Formats",
  "Original Suit Formats",
  "Criminal Case Formats",
  "Bail Petition Formats",
  "Petition References",
  "Legal Judgments",
  "Case Resources",
];

export function JuniorAdvocateAdminTab() {
  const { showToast } = useToast();
  const [subTab, setSubTab] = useState<"resources" | "registrations">("registrations");
  const [resources, setResources] = useState<LegalResource[]>([]);
  const [registrations, setRegistrations] = useState<JuniorAdvocateRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [migrationPending, setMigrationPending] = useState(false);

  // Selected Registration Inspector
  const [selectedReg, setSelectedReg] = useState<JuniorAdvocateRegistration | null>(null);
  const [regStatus, setRegStatus] = useState<"Pending" | "Approved" | "Rejected">("Pending");
  const [regRemarks, setRegRemarks] = useState("");
  const [savingReg, setSavingReg] = useState(false);

  // Add resource state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [filePath, setFilePath] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [rRes, jRes] = await Promise.all([
        fetch("/api/admin/modules/legal_resources"),
        fetch("/api/admin/modules/junior_advocate_registrations"),
      ]);
      const [rJson, jJson] = await Promise.all([rRes.json(), jRes.json()]);
      setResources(rJson.items ?? []);
      setRegistrations(jJson.items ?? []);
      setMigrationPending(Boolean(rJson.migrationPending));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/modules/legal_resources"),
      fetch("/api/admin/modules/junior_advocate_registrations"),
    ])
      .then(([rRes, jRes]) => Promise.all([rRes.json(), jRes.json()]))
      .then(([rJson, jJson]) => {
        if (!active) return;
        setResources(rJson.items ?? []);
        setRegistrations(jJson.items ?? []);
        setMigrationPending(Boolean(rJson.migrationPending));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("bucket", "legal-resources");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");
      setFilePath(json.storageRef || json.url);
      showToast({ title: "Format Uploaded", type: "success" });
    } catch (err) {
      showToast({
        title: "Upload Error",
        description: err instanceof Error ? err.message : "Failed",
        type: "error",
      });
    } finally {
      setUploading(false);
    }
  }

  async function handleAddResource(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/modules/legal_resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          description: description || null,
          file_path: filePath || null,
          external_url: externalUrl || null,
          is_published: true,
          display_order: resources.length + 1,
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      setTitle("");
      setDescription("");
      setFilePath("");
      setExternalUrl("");
      showToast({ title: "Legal Resource Published", type: "success" });
      loadAll();
    } catch {
      showToast({ title: "Save Failed", type: "error" });
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveReg(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedReg) return;
    setSavingReg(true);
    try {
      const res = await fetch(`/api/admin/modules/junior_advocate_registrations/${selectedReg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: regStatus,
          admin_remarks: regRemarks || null,
        }),
      });
      if (!res.ok) throw new Error("Update failed");
      showToast({ title: "Junior Advocate Registration Updated", type: "success" });
      setSelectedReg(null);
      loadAll();
    } catch {
      showToast({ title: "Update Error", type: "error" });
    } finally {
      setSavingReg(false);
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
        Run <code>supabase/upgrade_009_010_all_in_one.sql</code> to enable Junior Advocate &amp; Legal Resources management.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSubTab("registrations")}
          className={`rounded-xl px-4 py-2 text-xs font-bold ${
            subTab === "registrations" ? "bg-[#092B50] text-[#F5BD36]" : "bg-white border"
          }`}
        >
          Junior Advocate Registrations ({registrations.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab("resources")}
          className={`rounded-xl px-4 py-2 text-xs font-bold ${
            subTab === "resources" ? "bg-[#092B50] text-[#F5BD36]" : "bg-white border"
          }`}
        >
          Legal Reference Formats ({resources.length})
        </button>
      </div>

      {subTab === "resources" ? (
        <div className="space-y-6">
          <form onSubmit={handleAddResource} className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6">
            <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-[#092B50]">
              <BookOpen className="h-5 w-5 text-[#F5BD36]" />
              Upload Legal Format / Judgment Reference
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Format Title (e.g. Anticipatory Bail Petition Format)"
                className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief notes on when to use this format..."
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex gap-2">
                <input
                  value={filePath}
                  onChange={(e) => setFilePath(e.target.value)}
                  placeholder="Upload PDF/DOC/DOCX ->"
                  className="flex-1 rounded-xl border border-neutral-300 px-3 py-2 text-xs"
                />
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border bg-[#F7FAFF] px-3 py-2 text-xs font-bold">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? "..." : "Upload File"}
                  <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
              <input
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="Or External Judgment URL (optional)"
                className="rounded-xl border border-neutral-300 px-3 py-2 text-xs"
              />
            </div>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-xl bg-[#092B50] px-5 py-2.5 text-xs font-bold text-[#F5BD36]">
              <Plus className="h-4 w-4" /> Publish Resource
            </button>
          </form>

          <div className="space-y-2">
            {resources.map((r) => (
              <div key={r.id} className="flex items-center justify-between rounded-xl border bg-white p-4">
                <div>
                  <span className="rounded bg-[#F7FAFF] px-2 py-0.5 text-[11px] font-bold text-[#092B50]">{r.category}</span>
                  <p className="mt-1 font-bold text-sm">{r.title}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/modules/legal_resources/${r.id}`, { method: "DELETE" });
                    loadAll();
                  }}
                  className="text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {selectedReg && (
            <form onSubmit={handleSaveReg} className="space-y-4 rounded-2xl border border-[#F5BD36] bg-white p-6 shadow-md">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#092B50]">{selectedReg.full_name}</h3>
                  <p className="font-mono text-xs text-neutral-500">
                    {selectedReg.registration_code} • {selectedReg.mobile} • {selectedReg.email}
                  </p>
                </div>
                <button type="button" onClick={() => setSelectedReg(null)} className="text-xs font-bold">
                  Close
                </button>
              </div>

              <div className="grid gap-3 rounded-xl bg-[#F7FAFF] p-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
                <p><strong>District:</strong> {selectedReg.district}</p>
                {selectedReg.qualification && <p><strong>Qualification:</strong> {selectedReg.qualification}</p>}
                {selectedReg.college_university && <p><strong>College/University:</strong> {selectedReg.college_university}</p>}
                {selectedReg.experience_details && <p><strong>Experience:</strong> {selectedReg.experience_details}</p>}
                {selectedReg.enrolment_number && <p><strong>Enrolment No:</strong> {selectedReg.enrolment_number}</p>}
                {selectedReg.current_practice_details && (
                  <p className="sm:col-span-2 lg:col-span-3">
                    <strong>Current Practice:</strong> {selectedReg.current_practice_details}
                  </p>
                )}
              </div>

              {(selectedReg.document_paths?.length ?? 0) > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedReg.document_paths.map((ref, idx) => (
                    <PrivateFileLinkButton
                      key={ref}
                      storageRef={ref}
                      label={`Supporting Doc #${idx + 1}`}
                      variant="download"
                    />
                  ))}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">Status</label>
                  <select
                    value={regStatus}
                    onChange={(e) => setRegStatus(e.target.value as "Pending" | "Approved" | "Rejected")}
                    className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Admin Remarks</label>
                  <input
                    value={regRemarks}
                    onChange={(e) => setRegRemarks(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={savingReg}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#092B50] px-5 py-2.5 text-xs font-bold text-[#F5BD36]"
              >
                <Save className="h-3.5 w-3.5" />
                Save Update
              </button>
            </form>
          )}

          <div className="overflow-x-auto rounded-2xl border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-[#F8F8F8] text-xs uppercase text-neutral-500">
                <tr>
                  <th className="px-4 py-3">Ref ID</th>
                  <th className="px-4 py-3">Junior Advocate</th>
                  <th className="px-4 py-3">District / Practice</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {registrations.map((reg) => (
                  <tr key={reg.id}>
                    <td className="px-4 py-3 font-mono text-xs font-bold">{reg.registration_code}</td>
                    <td className="px-4 py-3">
                      <p className="font-bold">{reg.full_name}</p>
                      <p className="text-xs text-neutral-500">{reg.mobile} • {reg.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {reg.district} {reg.qualification ? `• ${reg.qualification}` : ""}
                    </td>
                    <td className="px-4 py-3 text-xs font-bold">{reg.status}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedReg(reg);
                            setRegStatus(reg.status);
                            setRegRemarks(reg.admin_remarks || "");
                          }}
                          className="rounded-lg border px-3 py-1 text-xs font-bold"
                        >
                          Inspect
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!confirm("Delete registration?")) return;
                            await fetch(`/api/admin/modules/junior_advocate_registrations/${reg.id}`, {
                              method: "DELETE",
                            });
                            loadAll();
                          }}
                          className="rounded-lg border border-red-200 p-1.5 text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {registrations.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-neutral-500">
                      No junior advocate registrations yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
