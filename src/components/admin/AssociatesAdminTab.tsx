"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import type { AssociateProfile } from "@/types/upgrade";

export function AssociatesAdminTab() {
  const { showToast } = useToast();
  const [associates, setAssociates] = useState<AssociateProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [migrationPending, setMigrationPending] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [designation, setDesignation] = useState("Advocate & Legal Associate");
  const [specialization, setSpecialization] = useState("");
  const [practiceLocation, setPracticeLocation] = useState("Chennai");
  const [experienceYears, setExperienceYears] = useState("5");
  const [barCouncilId, setBarCouncilId] = useState("");
  const [languages, setLanguages] = useState("English, Tamil");
  const [profileInfo, setProfileInfo] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/modules/associates");
      const json = await res.json();
      setAssociates(json.items ?? []);
      setMigrationPending(Boolean(json.migrationPending));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/modules/associates")
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        setAssociates(json.items ?? []);
        setMigrationPending(Boolean(json.migrationPending));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function openNew() {
    setEditingId(null);
    setFullName("");
    setDesignation("Advocate & Legal Associate");
    setSpecialization("");
    setPracticeLocation("Chennai");
    setExperienceYears("5");
    setBarCouncilId("");
    setLanguages("English, Tamil");
    setProfileInfo("");
    setPhotoUrl("");
    setDisplayOrder(String(associates.length + 1));
    setIsActive(true);
    setFormOpen(true);
  }

  function openEdit(a: AssociateProfile) {
    setEditingId(a.id);
    setFullName(a.full_name);
    setDesignation(a.designation);
    setSpecialization(a.specialization);
    setPracticeLocation(a.practice_location);
    setExperienceYears(String(a.experience_years));
    setBarCouncilId(a.bar_council_id || "");
    setLanguages((a.languages ?? []).join(", "));
    setProfileInfo(a.profile_info || "");
    setPhotoUrl(a.photo_url || "");
    setDisplayOrder(String(a.display_order));
    setIsActive(a.is_active);
    setFormOpen(true);
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("bucket", "associate-images");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");
      setPhotoUrl(json.url);
      showToast({ title: "Photograph Uploaded", type: "success" });
    } catch (err) {
      showToast({
        title: "Upload Failed",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      });
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      full_name: fullName,
      designation,
      specialization,
      practice_location: practiceLocation,
      experience_years: Number(experienceYears) || 0,
      bar_council_id: barCouncilId || null,
      languages: languages.split(",").map((s) => s.trim()).filter(Boolean),
      profile_info: profileInfo || null,
      photo_url: photoUrl || null,
      display_order: Number(displayOrder) || 0,
      is_active: isActive,
      is_verified: true,
    };

    try {
      const res = editingId
        ? await fetch(`/api/admin/modules/associates/${editingId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/admin/modules/associates", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
      if (!res.ok) throw new Error("Save failed");
      showToast({ title: "Associate Saved", type: "success" });
      setFormOpen(false);
      loadData();
    } catch {
      showToast({ title: "Error saving associate", type: "error" });
    } finally {
      setSaving(false);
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
        Please run <code>supabase/upgrade_009_010_all_in_one.sql</code> to manage Associates.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-neutral-600">
          Manage verified advocate associate profiles (supports 15+ profiles cleanly).
        </p>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#092B50] px-4 py-2.5 text-xs font-bold text-[#F5BD36]"
        >
          <Plus className="h-4 w-4" /> Add Associate
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-[#F5BD36] bg-white p-6 shadow-md">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold">Advocate Name *</label>
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Designation *</label>
              <input required value={designation} onChange={(e) => setDesignation(e.target.value)} className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Practice Location *</label>
              <input required value={practiceLocation} onChange={(e) => setPracticeLocation(e.target.value)} className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Specialization *</label>
              <input required value={specialization} onChange={(e) => setSpecialization(e.target.value)} className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Experience (Years)</label>
              <input type="number" value={experienceYears} onChange={(e) => setExperienceYears(e.target.value)} className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Display Order</label>
              <input type="number" value={displayOrder} onChange={(e) => setDisplayOrder(e.target.value)} className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">Profile Photo URL or Upload</label>
              <div className="flex gap-2">
                <input value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} placeholder="https://..." className="flex-1 rounded-xl border border-neutral-300 px-3 py-2 text-sm" />
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-neutral-300 bg-[#F7FAFF] px-3 py-2 text-xs font-bold">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? "..." : "Upload"}
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Languages (comma separated)</label>
              <input value={languages} onChange={(e) => setLanguages(e.target.value)} className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">Profile Information</label>
            <textarea rows={2} value={profileInfo} onChange={(e) => setProfileInfo(e.target.value)} className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm" />
          </div>

          <label className="flex items-center gap-2 text-xs font-bold">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
            Published on Public Associates Directory
          </label>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setFormOpen(false)} className="rounded-xl border px-4 py-2 text-xs font-bold">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-xl bg-[#092B50] px-5 py-2 text-xs font-bold text-[#F5BD36]">
              {saving ? "Saving..." : "Save Associate"}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {associates.map((a) => (
          <div key={a.id} className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-bold">{a.full_name}</h3>
                <span className="rounded-full bg-[#F7FAFF] px-2.5 py-0.5 text-[11px] font-bold text-[#092B50]">
                  {a.is_active ? "Active" : "Hidden"}
                </span>
              </div>
              <p className="text-xs font-semibold text-[#092B50]">{a.designation}</p>
              <p className="mt-2 text-xs text-neutral-600">{a.specialization} • {a.practice_location}</p>
            </div>
            <div className="mt-4 flex justify-end gap-2 border-t pt-3">
              <button type="button" onClick={() => openEdit(a)} className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold">
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!confirm("Remove this associate?")) return;
                  await fetch(`/api/admin/modules/associates/${a.id}`, { method: "DELETE" });
                  loadData();
                }}
                className="rounded-lg border border-red-200 p-1.5 text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
        {associates.length === 0 && (
          <p className="col-span-full rounded-2xl border border-dashed bg-white p-8 text-center text-sm text-neutral-500">
            No associates added yet. Click &ldquo;Add Associate&rdquo; or approve an Advocate Registration.
          </p>
        )}
      </div>
    </div>
  );
}
