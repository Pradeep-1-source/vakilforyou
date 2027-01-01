"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  Award,
  Briefcase,
  Eye,
  Loader2,
  Plus,
  Save,
  Scale,
  Trash2,
  Upload,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import type { FounderProfile } from "@/types/upgrade";

export function FounderAdminTab() {
  const { showToast } = useToast();
  const [items, setItems] = useState<FounderProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [migrationPending, setMigrationPending] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [designation, setDesignation] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [shortBio, setShortBio] = useState("");
  const [background, setBackground] = useState("");
  const [experience, setExperience] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/modules/founder_profiles");
      const json = await res.json();
      setItems(json.items ?? []);
      setMigrationPending(Boolean(json.migrationPending));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/modules/founder_profiles")
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        const rows = (json.items as FounderProfile[]) ?? [];
        setItems(rows);
        setMigrationPending(Boolean(json.migrationPending));
        if (rows[0]) {
          const first = rows[0];
          setEditingId(first.id);
          setFullName(first.full_name);
          setDesignation(first.designation);
          setPhotoUrl(first.photo_url ?? "");
          setShortBio(first.short_biography);
          setBackground(first.professional_background ?? "");
          setExperience(first.experience_details ?? "");
          setAdditionalInfo(first.additional_info ?? "");
          setIsPublished(first.is_published);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function startNew() {
    setEditingId(null);
    setFullName("");
    setDesignation("");
    setPhotoUrl("");
    setShortBio("");
    setBackground("");
    setExperience("");
    setAdditionalInfo("");
    setIsPublished(true);
  }

  function loadIntoEditor(item: FounderProfile) {
    setEditingId(item.id);
    setFullName(item.full_name);
    setDesignation(item.designation);
    setPhotoUrl(item.photo_url ?? "");
    setShortBio(item.short_biography);
    setBackground(item.professional_background ?? "");
    setExperience(item.experience_details ?? "");
    setAdditionalInfo(item.additional_info ?? "");
    setIsPublished(item.is_published);
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("bucket", "founder-images");
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");
      setPhotoUrl(json.url);
      showToast({ title: "Founder Photo Uploaded", type: "success" });
    } catch (err) {
      showToast({
        title: "Upload Error",
        description: err instanceof Error ? err.message : "Could not upload photo",
        type: "error",
      });
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (fullName.trim().length < 2 || designation.trim().length < 2 || shortBio.trim().length < 10) {
      showToast({
        title: "Required Fields Missing",
        description: "Enter founder name, designation, and short biography.",
        type: "error",
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        full_name: fullName.trim(),
        designation: designation.trim(),
        photo_url: photoUrl.trim() || null,
        short_biography: shortBio.trim(),
        professional_background: background.trim() || null,
        experience_details: experience.trim() || null,
        additional_info: additionalInfo.trim() || null,
        is_published: isPublished,
      };
      const url = editingId
        ? `/api/admin/modules/founder_profiles/${editingId}`
        : "/api/admin/modules/founder_profiles";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save founder profile");
      if (json.item?.id) setEditingId(json.item.id);
      showToast({
        title: isPublished ? "Founder Profile Saved & Published" : "Founder Profile Saved (Draft)",
        type: "success",
      });
      loadData();
    } catch (err) {
      showToast({
        title: "Save Error",
        description: err instanceof Error ? err.message : "Unable to save",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this founder profile?")) return;
    await fetch(`/api/admin/modules/founder_profiles/${id}`, { method: "DELETE" });
    if (editingId === id) startNew();
    showToast({ title: "Founder Profile Deleted", type: "success" });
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
      {migrationPending && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          Run <code>supabase/migrations/013_stats_and_improvements.sql</code> in Supabase SQL Editor to create the{" "}
          <code>founder_profiles</code> table before saving.
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#092B50]">
            Founder Profile Management
          </h2>
          <p className="text-xs text-neutral-600">
            Manage the dynamic Founder section displayed on the About Us page.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#092B50] px-4 py-2 text-xs font-bold text-[#092B50] hover:bg-[#F7FAFF]"
          >
            <Eye className="h-3.5 w-3.5" />
            {showPreview ? "Hide Preview" : "Preview Before Publishing"}
          </button>
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#092B50] px-4 py-2 text-xs font-bold text-[#F5BD36]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Profile
          </button>
        </div>
      </div>

      {/* Preview Card */}
      {showPreview && (
        <div className="overflow-hidden rounded-3xl border-2 border-[#F5BD36] bg-white shadow-lg">
          <div className="bg-[#092B50] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#F5BD36]">
            Live About Us Preview ({isPublished ? "Will Publish" : "Draft Only"})
          </div>
          <div className="grid lg:grid-cols-12">
            <div className="relative min-h-[220px] bg-[#092B50] lg:col-span-4 flex items-center justify-center overflow-hidden">
              {photoUrl ? (
                <Image
                  src={photoUrl}
                  alt={fullName || "Founder Preview"}
                  fill
                  unoptimized
                  className="object-cover object-top"
                />
              ) : (
                <Scale className="h-12 w-12 text-[#F5BD36]" />
              )}
            </div>
            <div className="space-y-3 p-6 lg:col-span-8">
              <span className="inline-flex items-center gap-1 text-xs font-bold uppercase text-[#092B50]">
                <Award className="h-3.5 w-3.5 text-[#F5BD36]" /> Founder Profile
              </span>
              <h3 className="font-serif text-2xl font-bold text-[#092B50]">
                {fullName || "Founder Name"}
              </h3>
              <p className="text-xs font-bold text-[#d9a01c]">
                {designation || "Designation"}
              </p>
              <p className="text-sm text-neutral-700 whitespace-pre-line">
                {shortBio || "Short biography preview will appear here."}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {background && (
                  <div className="rounded-xl bg-[#F7FAFF] p-3 text-xs text-neutral-700">
                    <strong className="flex items-center gap-1 text-[#092B50]">
                      <Briefcase className="h-3 w-3" /> Professional Background
                    </strong>
                    <p className="mt-1 whitespace-pre-line">{background}</p>
                  </div>
                )}
                {experience && (
                  <div className="rounded-xl bg-[#FFFDF5] p-3 text-xs text-neutral-700">
                    <strong className="text-[#092B50]">Experience</strong>
                    <p className="mt-1 whitespace-pre-line">{experience}</p>
                  </div>
                )}
              </div>
              {additionalInfo && (
                <p className="text-xs text-neutral-600 whitespace-pre-line">
                  {additionalInfo}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Editor Form */}
      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold">Founder Name *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter founder's full name"
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Designation *</label>
            <input
              type="text"
              required
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              placeholder="e.g., Founder & Managing Advocate"
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 items-end">
          <div>
            <label className="mb-1 block text-xs font-bold">
              Founder Photograph URL (auto-filled after upload)
            </label>
            <input
              type="url"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              placeholder="Click Upload Founder Photo or paste direct image URL"
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="flex items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#092B50] bg-[#F7FAFF] px-4 py-2.5 text-xs font-bold text-[#092B50] hover:bg-[#092B50] hover:text-[#F5BD36]">
              {uploadingPhoto ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              <span>{uploadingPhoto ? "Uploading..." : "Upload Founder Photo"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold">Short Biography *</label>
          <textarea
            rows={4}
            required
            value={shortBio}
            onChange={(e) => setShortBio(e.target.value)}
            placeholder="Write the founder's biography..."
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold">
              Professional Background
            </label>
            <textarea
              rows={3}
              value={background}
              onChange={(e) => setBackground(e.target.value)}
              placeholder="Qualifications, courts, key practice areas..."
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Experience</label>
            <textarea
              rows={3}
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="Years of practice and notable milestones..."
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold">
            Additional Information
          </label>
          <textarea
            rows={2}
            value={additionalInfo}
            onChange={(e) => setAdditionalInfo(e.target.value)}
            placeholder="Optional vision statement or public note..."
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-100 pt-4">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#092B50]">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 rounded accent-[#092B50]"
            />
            Publish on About Us Page
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#050505] px-6 py-3 text-xs font-bold text-[#F5BD36] hover:bg-[#1a1a1a] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {editingId ? "Save Changes" : "Save Founder Profile"}
          </button>
        </div>
      </form>

      {/* Saved Profiles List */}
      {items.length > 0 && (
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h3 className="text-sm font-bold text-[#092B50]">Saved Founder Profiles</h3>
          <div className="mt-3 divide-y divide-neutral-100">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
              >
                <div>
                  <p className="font-bold text-[#050505]">{item.full_name}</p>
                  <p className="text-neutral-600">{item.designation}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-bold ${
                      item.is_published
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    {item.is_published ? "Published" : "Draft"}
                  </span>
                  <button
                    type="button"
                    onClick={() => loadIntoEditor(item)}
                    className="rounded-lg border border-neutral-300 px-3 py-1.5 font-bold hover:border-[#092B50]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="rounded-lg border border-red-200 px-2.5 py-1.5 text-red-600 hover:bg-red-50"
                    aria-label="Delete founder profile"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
