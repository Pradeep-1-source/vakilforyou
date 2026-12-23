"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { slugify } from "@/lib/validations";
import type { AvailabilityStatus, Lawyer, ServiceCategory } from "@/types/database";

export function LawyersTab() {
  const { showToast } = useToast();
  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [slug, setSlug] = useState("");
  const [qualification, setQualification] = useState("LL.B., Advocate");
  const [barCouncilId, setBarCouncilId] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [experienceYears, setExperienceYears] = useState(5);
  const [languagesText, setLanguagesText] = useState("English, Hindi");
  const [consultationFee, setConsultationFee] = useState(999);
  const [availabilityStatus, setAvailabilityStatus] =
    useState<AvailabilityStatus>("Available");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [bio, setBio] = useState("");
  const [profileImageUrl, setProfileImageUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [lRes, cRes] = await Promise.all([
        fetch("/api/admin/lawyers"),
        fetch("/api/admin/categories"),
      ]);
      const [lJson, cJson] = await Promise.all([lRes.json(), cRes.json()]);
      setLawyers(lJson.lawyers ?? []);
      setCategories(cJson.categories ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/admin/lawyers"), fetch("/api/admin/categories")])
      .then(([lRes, cRes]) => Promise.all([lRes.json(), cRes.json()]))
      .then(([lJson, cJson]) => {
        if (!active) return;
        setLawyers(lJson.lawyers ?? []);
        setCategories(cJson.categories ?? []);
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
    setSlug("");
    setQualification("LL.B., Advocate");
    setBarCouncilId("");
    setSpecialization("");
    setSelectedCategoryIds([]);
    setExperienceYears(5);
    setLanguagesText("English, Hindi");
    setConsultationFee(999);
    setAvailabilityStatus("Available");
    setCity("");
    setStateName("");
    setBio("");
    setProfileImageUrl("");
    setIsActive(true);
    setIsFeatured(false);
    setFormOpen(true);
  }

  function openEdit(l: Lawyer) {
    setEditingId(l.id);
    setFullName(l.full_name);
    setSlug(l.slug);
    setQualification(l.qualification);
    setBarCouncilId(l.bar_council_id ?? "");
    setSpecialization(l.specialization);
    setSelectedCategoryIds(l.service_category_ids ?? []);
    setExperienceYears(l.experience_years);
    setLanguagesText((l.languages ?? []).join(", "));
    setConsultationFee(l.consultation_fee);
    setAvailabilityStatus(l.availability_status);
    setCity(l.city ?? "");
    setStateName(l.state ?? "");
    setBio(l.bio ?? "");
    setProfileImageUrl(l.profile_image_url ?? "");
    setIsActive(l.is_active);
    setIsFeatured(l.is_featured);
    setFormOpen(true);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("bucket", "lawyer-images");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");
      setProfileImageUrl(json.url);
      showToast({ title: "Profile Image Uploaded", type: "success" });
    } catch (err) {
      showToast({
        title: "Upload Error",
        description: err instanceof Error ? err.message : "Upload failed",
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
      slug: slug || slugify(fullName),
      qualification,
      bar_council_id: barCouncilId || null,
      specialization,
      service_category_ids: selectedCategoryIds,
      experience_years: Number(experienceYears),
      languages: languagesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      consultation_fee: Number(consultationFee),
      availability_status: availabilityStatus,
      city: city || null,
      state: stateName || null,
      bio: bio || null,
      profile_image_url: profileImageUrl || null,
      is_active: isActive,
      is_featured: isFeatured,
    };

    try {
      const url = editingId
        ? `/api/admin/lawyers/${editingId}`
        : "/api/admin/lawyers";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save lawyer");
      showToast({
        title: editingId ? "Lawyer Profile Updated" : "Lawyer Added",
        type: "success",
      });
      setFormOpen(false);
      loadData();
    } catch (err) {
      showToast({
        title: "Save Error",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(l: Lawyer) {
    await fetch(`/api/admin/lawyers/${l.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !l.is_active }),
    });
    loadData();
  }

  async function deleteLawyer(id: string) {
    if (!confirm("Delete this lawyer profile?")) return;
    await fetch(`/api/admin/lawyers/${id}`, { method: "DELETE" });
    showToast({ title: "Lawyer Deleted", type: "success" });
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
      <div className="flex items-center justify-between">
        <p className="text-sm text-neutral-600">
          Add and manage lawyers visible on the homepage, directory, and booking
          wizard.
        </p>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#050505] px-5 py-2.5 text-xs font-bold text-[#F5BD36]"
        >
          <Plus className="h-4 w-4" />
          Add Lawyer
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-[#F5BD36] bg-white p-6 shadow-md"
        >
          <h3 className="font-serif text-xl font-bold">
            {editingId ? "Edit Lawyer Profile" : "Add New Lawyer"}
          </h3>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold">Full Name *</label>
              <input
                required
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (!editingId) setSlug(slugify(e.target.value));
                }}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Slug *</label>
              <input
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">
                Qualification *
              </label>
              <input
                required
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold">
                Specialization *
              </label>
              <input
                required
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                placeholder="e.g., Criminal & Bail Matters"
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">
                Experience (Years) *
              </label>
              <input
                type="number"
                min={0}
                required
                value={experienceYears}
                onChange={(e) => setExperienceYears(Number(e.target.value))}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">
                Consultation Fee (₹) *
              </label>
              <input
                type="number"
                min={0}
                required
                value={consultationFee}
                onChange={(e) => setConsultationFee(Number(e.target.value))}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-bold">
                Availability
              </label>
              <select
                value={availabilityStatus}
                onChange={(e) =>
                  setAvailabilityStatus(e.target.value as AvailabilityStatus)
                }
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
              >
                <option value="Available">Available</option>
                <option value="Busy">Busy</option>
                <option value="Unavailable">Unavailable</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">
                Languages (comma separated) *
              </label>
              <input
                required
                value={languagesText}
                onChange={(e) => setLanguagesText(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">City</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">State</label>
              <input
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">
              Practice Categories
            </label>
            <div className="flex flex-wrap gap-2 rounded-xl border border-neutral-200 p-3">
              {categories.map((cat) => {
                const checked = selectedCategoryIds.includes(cat.id);
                return (
                  <label
                    key={cat.id}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold ${
                      checked
                        ? "border-[#050505] bg-[#050505] text-[#F5BD36]"
                        : "border-neutral-300 text-neutral-700"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedCategoryIds((prev) =>
                          checked
                            ? prev.filter((id) => id !== cat.id)
                            : [...prev, cat.id]
                        )
                      }
                      className="sr-only"
                    />
                    {cat.name}
                  </label>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">
                Profile Image URL or Upload
              </label>
              <div className="flex gap-2">
                <input
                  value={profileImageUrl}
                  onChange={(e) => setProfileImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-neutral-300 bg-[#F8F8F8] px-3 py-2 text-xs font-bold">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? "..." : "Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">
                Bar Council ID (Optional)
              </label>
              <input
                value={barCouncilId}
                onChange={(e) => setBarCouncilId(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">Biography</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-5">
              <label className="inline-flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Active Profile
              </label>
              <label className="inline-flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                Featured on Homepage
              </label>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-xl border border-neutral-300 px-5 py-2.5 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#050505] px-6 py-2.5 text-xs font-bold text-[#F5BD36]"
              >
                {saving ? "Saving..." : "Save Lawyer"}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-[#F8F8F8] text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Lawyer</th>
              <th className="px-4 py-3">Specialization</th>
              <th className="px-4 py-3">Experience</th>
              <th className="px-4 py-3">Fee</th>
              <th className="px-4 py-3">Availability</th>
              <th className="px-4 py-3">Profile</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {lawyers.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-neutral-500">
                  No lawyers added yet. Click “Add Lawyer” to create a profile.
                </td>
              </tr>
            ) : (
              lawyers.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#050505]">{l.full_name}</p>
                    <p className="text-xs text-neutral-500">{l.qualification}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">{l.specialization}</td>
                  <td className="px-4 py-3 text-xs">{l.experience_years} yrs</td>
                  <td className="px-4 py-3 font-bold">
                    ₹{l.consultation_fee.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    {l.availability_status}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleActive(l)}
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        l.is_active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-neutral-200 text-neutral-600"
                      }`}
                    >
                      {l.is_active ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(l)}
                        className="rounded-lg border border-neutral-300 p-1.5"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteLawyer(l.id)}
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
