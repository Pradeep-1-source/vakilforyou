"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import type { Testimonial } from "@/types/database";

export function TestimonialsTab() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [clientName, setClientName] = useState("");
  const [roleOrCity, setRoleOrCity] = useState("");
  const [serviceName, setServiceName] = useState("");
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/testimonials");
      const json = await res.json();
      setItems(json.testimonials ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/testimonials")
      .then((res) => res.json())
      .then((json) => {
        if (active) setItems(json.testimonials ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function resetForm() {
    setEditingId(null);
    setClientName("");
    setRoleOrCity("");
    setServiceName("");
    setRating(5);
    setContent("");
    setIsPublished(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId
        ? `/api/admin/testimonials/${editingId}`
        : "/api/admin/testimonials";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_name: clientName,
          client_role_or_city: roleOrCity || null,
          service_name: serviceName || null,
          rating: Number(rating),
          content,
          is_published: isPublished,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Save failed");
      showToast({
        title: editingId ? "Testimonial Updated" : "Testimonial Added",
        type: "success",
      });
      resetForm();
      loadData();
    } catch (err) {
      showToast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to save",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(t: Testimonial) {
    await fetch(`/api/admin/testimonials/${t.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_published: !t.is_published }),
    });
    loadData();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this testimonial?")) return;
    await fetch(`/api/admin/testimonials/${id}`, { method: "DELETE" });
    showToast({ title: "Testimonial Deleted", type: "success" });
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
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 lg:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-xl font-bold">
            {editingId ? "Edit Testimonial" : "Add Verified Client Review"}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-bold text-neutral-500"
            >
              New
            </button>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold">Client Name *</label>
          <input
            required
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold">City / Role</label>
            <input
              value={roleOrCity}
              onChange={(e) => setRoleOrCity(e.target.value)}
              placeholder="e.g., Delhi"
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Rating (1–5)</label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} Stars
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold">Service Used</label>
          <input
            value={serviceName}
            onChange={(e) => setServiceName(e.target.value)}
            placeholder="e.g., Property Disputes"
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold">Review Content *</label>
          <textarea
            rows={4}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <label className="inline-flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
          />
          Publish on Homepage
        </label>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#050505] py-2.5 text-xs font-bold text-[#F5BD36]"
        >
          <Plus className="h-3.5 w-3.5" />
          {saving ? "Saving..." : "Save Testimonial"}
        </button>
      </form>

      <div className="space-y-3 lg:col-span-7">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center text-sm text-neutral-500">
            No testimonials added yet. Add verified client feedback on the left.
          </div>
        ) : (
          items.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl border border-neutral-200 bg-white p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-1 text-[#F5BD36]">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-[#F5BD36]" />
                    ))}
                  </div>
                  <p className="mt-2 text-sm text-neutral-700">“{t.content}”</p>
                  <p className="mt-2 text-xs font-bold text-[#050505]">
                    {t.client_name}{" "}
                    <span className="font-normal text-neutral-500">
                      {[t.client_role_or_city, t.service_name]
                        .filter(Boolean)
                        .join(" • ")}
                    </span>
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <button
                    type="button"
                    onClick={() => togglePublish(t)}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      t.is_published
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-neutral-200 text-neutral-600"
                    }`}
                  >
                    {t.is_published ? "Published" : "Draft"}
                  </button>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(t.id);
                        setClientName(t.client_name);
                        setRoleOrCity(t.client_role_or_city ?? "");
                        setServiceName(t.service_name ?? "");
                        setRating(t.rating);
                        setContent(t.content);
                        setIsPublished(t.is_published);
                      }}
                      className="rounded-lg border border-neutral-300 p-1.5"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(t.id)}
                      className="rounded-lg border border-red-200 p-1.5 text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
