"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Eye, Loader2, Plus, Save, Scale, ShieldAlert, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import type { DisclaimerRecord } from "@/types/upgrade";

export function DisclaimerAdminTab() {
  const { showToast } = useToast();
  const [items, setItems] = useState<DisclaimerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [migrationPending, setMigrationPending] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [agreeText, setAgreeText] = useState("Agree & Continue");
  const [isPublished, setIsPublished] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/modules/disclaimers");
      const json = await res.json();
      setItems(json.items ?? []);
      setMigrationPending(Boolean(json.migrationPending));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/modules/disclaimers")
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        const rows = (json.items as DisclaimerRecord[]) ?? [];
        setItems(rows);
        setMigrationPending(Boolean(json.migrationPending));
        if (rows[0]) {
          setEditingId(rows[0].id);
          setTitle(rows[0].title);
          setContent(rows[0].content);
          setAgreeText(rows[0].agree_button_text || "Agree & Continue");
          setIsPublished(rows[0].is_published);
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
    setTitle("");
    setContent("");
    setAgreeText("Agree & Continue");
    setIsPublished(false);
  }

  function loadIntoEditor(item: DisclaimerRecord) {
    setEditingId(item.id);
    setTitle(item.title);
    setContent(item.content);
    setAgreeText(item.agree_button_text || "Agree & Continue");
    setIsPublished(item.is_published);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim().length < 2 || content.trim().length < 10) {
      showToast({
        title: "Required Fields Missing",
        description: "Enter a disclaimer title and description/content.",
        type: "error",
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        content: content.trim(),
        agree_button_text: agreeText.trim() || "Agree & Continue",
        is_published: isPublished,
      };
      const url = editingId
        ? `/api/admin/modules/disclaimers/${editingId}`
        : "/api/admin/modules/disclaimers";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save disclaimer");
      if (json.item?.id) setEditingId(json.item.id);
      showToast({
        title: isPublished ? "Disclaimer Published" : "Disclaimer Saved (Unpublished)",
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

  async function togglePublish(item: DisclaimerRecord) {
    const nextState = !item.is_published;
    await fetch(`/api/admin/modules/disclaimers/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_published: nextState }),
    });
    if (editingId === item.id) setIsPublished(nextState);
    showToast({
      title: nextState ? "Disclaimer Published" : "Disclaimer Unpublished",
      type: "success",
    });
    loadData();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this disclaimer?")) return;
    await fetch(`/api/admin/modules/disclaimers/${id}`, { method: "DELETE" });
    if (editingId === id) startNew();
    showToast({ title: "Disclaimer Deleted", type: "success" });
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
          <code>disclaimers</code> table before saving.
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#092B50]">
            Disclaimer Management
          </h2>
          <p className="text-xs text-neutral-600">
            Create, preview, publish, or unpublish the website opening disclaimer modal.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#092B50] px-4 py-2 text-xs font-bold text-[#092B50] hover:bg-[#F7FAFF]"
          >
            <Eye className="h-3.5 w-3.5" />
            {showPreview ? "Hide Preview" : "Preview Disclaimer"}
          </button>
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#092B50] px-4 py-2 text-xs font-bold text-[#F5BD36]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Disclaimer
          </button>
        </div>
      </div>

      {/* Modal Preview */}
      {showPreview && (
        <div className="mx-auto max-w-xl overflow-hidden rounded-3xl border-2 border-[#F5BD36] bg-white shadow-xl">
          <div className="flex items-center gap-3 bg-[#092B50] px-6 py-4 text-white">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5BD36] text-[#050505]">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#F5BD36]">
                Public Website Modal Preview ({isPublished ? "Published" : "Unpublished"})
              </p>
              <h3 className="font-serif text-xl font-bold">
                {title || "Disclaimer Title"}
              </h3>
            </div>
          </div>
          <div className="px-6 py-5 text-sm leading-relaxed text-neutral-700 whitespace-pre-line">
            {content || "Disclaimer content preview will appear here."}
          </div>
          <div className="flex items-center justify-between border-t border-neutral-200 bg-[#FFFDF5] px-6 py-4">
            <span className="inline-flex items-center gap-1.5 text-xs text-neutral-600">
              <ShieldAlert className="h-4 w-4 text-[#092B50]" />
              VakilforYou
            </span>
            <span className="rounded-xl bg-[#092B50] px-5 py-2.5 text-xs font-bold text-[#F5BD36]">
              {agreeText || "Agree & Continue"}
            </span>
          </div>
        </div>
      )}

      {/* Editor */}
      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold">
              Disclaimer Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Bar Council Disclaimer & User Notice"
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">
              Agree Button Text
            </label>
            <input
              type="text"
              value={agreeText}
              onChange={(e) => setAgreeText(e.target.value)}
              placeholder="Agree & Continue"
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold">
            Disclaimer Description / Content *
          </label>
          <textarea
            rows={5}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Enter the exact disclaimer content to show visitors..."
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
            Publish Disclaimer on Public Website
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
            {editingId ? "Update Disclaimer" : "Save Disclaimer"}
          </button>
        </div>
      </form>

      {items.length > 0 && (
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h3 className="text-sm font-bold text-[#092B50]">Saved Disclaimers</h3>
          <div className="mt-3 divide-y divide-neutral-100">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[#050505]">{item.title}</p>
                  <p className="truncate text-neutral-500">{item.content}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => togglePublish(item)}
                    className={`rounded-full px-3 py-1 font-bold ${
                      item.is_published
                        ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                    }`}
                  >
                    {item.is_published ? "Published (Click to Unpublish)" : "Draft (Click to Publish)"}
                  </button>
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
                    aria-label="Delete disclaimer"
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
