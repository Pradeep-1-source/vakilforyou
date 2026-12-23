"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { slugify } from "@/lib/validations";
import type { CategoryType, FAQ, Service, ServiceCategory } from "@/types/database";

export function ServicesTab() {
  const { showToast } = useToast();
  const [subTab, setSubTab] = useState<"services" | "categories" | "faqs">(
    "services"
  );

  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);

  // Service (Subcategory) Form State
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [srvFormOpen, setSrvFormOpen] = useState(false);
  const [srvTitle, setSrvTitle] = useState("");
  const [srvSlug, setSrvSlug] = useState("");
  const [srvCategoryId, setSrvCategoryId] = useState("");
  const [srvShortDesc, setSrvShortDesc] = useState("");
  const [srvDesc, setSrvDesc] = useState("");
  const [srvIssuesText, setSrvIssuesText] = useState("");
  const [srvHelpText, setSrvHelpText] = useState("");
  const [srvFee, setSrvFee] = useState<string>("999");
  const [srvOriginalFee, setSrvOriginalFee] = useState<string>("");
  const [srvDuration, setSrvDuration] = useState(30);
  const [srvImageUrl, setSrvImageUrl] = useState("");
  const [srvSeoTitle, setSrvSeoTitle] = useState("");
  const [srvSeoDesc, setSrvSeoDesc] = useState("");
  const [srvOrder, setSrvOrder] = useState(0);
  const [srvActive, setSrvActive] = useState(true);
  const [srvFeatured, setSrvFeatured] = useState(true);
  const [savingSrv, setSavingSrv] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  // Category Form State
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catType, setCatType] = useState<CategoryType>("practice");
  const [catDesc, setCatDesc] = useState("");
  const [catIssuesText, setCatIssuesText] = useState("");
  const [catHelpText, setCatHelpText] = useState("");
  const [catImageUrl, setCatImageUrl] = useState("");
  const [catSeoTitle, setCatSeoTitle] = useState("");
  const [catSeoDesc, setCatSeoDesc] = useState("");
  const [catIcon, setCatIcon] = useState("Scale");
  const [catOrder, setCatOrder] = useState(0);
  const [catActive, setCatActive] = useState(true);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [uploadingCatImg, setUploadingCatImg] = useState(false);

  // FAQ Form State
  const [faqQuestion, setFaqQuestion] = useState("");
  const [faqAnswer, setFaqAnswer] = useState("");
  const [faqScope, setFaqScope] = useState<string>("general");
  const [faqOrder, setFaqOrder] = useState(0);
  const [faqActive, setFaqActive] = useState(true);
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, cRes, fRes] = await Promise.all([
        fetch("/api/admin/services"),
        fetch("/api/admin/categories"),
        fetch("/api/admin/faqs"),
      ]);
      const [sJson, cJson, fJson] = await Promise.all([
        sRes.json(),
        cRes.json(),
        fRes.json(),
      ]);
      setServices(sJson.services ?? []);
      setCategories(cJson.categories ?? []);
      setFaqs(fJson.faqs ?? []);
    } catch {
      showToast({
        title: "Load Failed",
        description: "Unable to load services data.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/services"),
      fetch("/api/admin/categories"),
      fetch("/api/admin/faqs"),
    ])
      .then(([sRes, cRes, fRes]) =>
        Promise.all([sRes.json(), cRes.json(), fRes.json()])
      )
      .then(([sJson, cJson, fJson]) => {
        if (!active) return;
        setServices(sJson.services ?? []);
        setCategories(cJson.categories ?? []);
        setFaqs(fJson.faqs ?? []);
      })
      .catch(() => {
        if (active) {
          showToast({
            title: "Load Failed",
            description: "Unable to load services data.",
            type: "error",
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  function openNewServiceForm() {
    setEditingServiceId(null);
    setSrvTitle("");
    setSrvSlug("");
    setSrvCategoryId(categories[0]?.id ?? "");
    setSrvShortDesc("");
    setSrvDesc("");
    setSrvIssuesText("");
    setSrvHelpText("");
    setSrvFee("999");
    setSrvOriginalFee("");
    setSrvDuration(30);
    setSrvImageUrl("");
    setSrvSeoTitle("");
    setSrvSeoDesc("");
    setSrvOrder(services.length + 1);
    setSrvActive(true);
    setSrvFeatured(true);
    setSrvFormOpen(true);
  }

  function openEditServiceForm(srv: Service) {
    setEditingServiceId(srv.id);
    setSrvTitle(srv.title);
    setSrvSlug(srv.slug);
    setSrvCategoryId(srv.category_id ?? "");
    setSrvShortDesc(srv.short_description);
    setSrvDesc(srv.description);
    setSrvIssuesText((srv.common_issues ?? []).join("\n"));
    setSrvHelpText((srv.how_we_help ?? []).join("\n"));
    setSrvFee(
      srv.consultation_fee != null ? String(srv.consultation_fee) : ""
    );
    setSrvOriginalFee(srv.original_fee ? String(srv.original_fee) : "");
    setSrvDuration(srv.duration_minutes);
    setSrvImageUrl(srv.image_url ?? "");
    setSrvSeoTitle(srv.seo_title ?? "");
    setSrvSeoDesc(srv.seo_description ?? "");
    setSrvOrder(srv.display_order);
    setSrvActive(srv.is_active);
    setSrvFeatured(srv.is_featured);
    setSrvFormOpen(true);
  }

  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    bucket: "service-images" | "category-images"
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (bucket === "service-images") setUploadingImg(true);
    else setUploadingCatImg(true);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("bucket", bucket);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");
      if (bucket === "service-images") setSrvImageUrl(json.url);
      else setCatImageUrl(json.url);
      showToast({ title: "Image Uploaded", type: "success" });
    } catch (err) {
      showToast({
        title: "Upload Error",
        description: err instanceof Error ? err.message : "Failed to upload",
        type: "error",
      });
    } finally {
      setUploadingImg(false);
      setUploadingCatImg(false);
    }
  }

  async function handleSaveService(e: React.FormEvent) {
    e.preventDefault();
    setSavingSrv(true);
    const payload = {
      title: srvTitle,
      slug: srvSlug || slugify(srvTitle),
      category_id: srvCategoryId || null,
      short_description: srvShortDesc,
      description: srvDesc,
      common_issues: srvIssuesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      how_we_help: srvHelpText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      consultation_fee: srvFee.trim() !== "" ? Number(srvFee) : null,
      original_fee: srvOriginalFee ? Number(srvOriginalFee) : null,
      duration_minutes: Number(srvDuration),
      image_url: srvImageUrl || null,
      seo_title: srvSeoTitle || null,
      seo_description: srvSeoDesc || null,
      display_order: Number(srvOrder),
      is_active: srvActive,
      is_featured: srvFeatured,
    };

    try {
      const url = editingServiceId
        ? `/api/admin/services/${editingServiceId}`
        : "/api/admin/services";
      const method = editingServiceId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save service");

      showToast({
        title: editingServiceId ? "Service Updated" : "Service Created",
        description: "Public website has been refreshed.",
        type: "success",
      });
      setSrvFormOpen(false);
      await loadAll();
    } catch (err) {
      showToast({
        title: "Save Failed",
        description: err instanceof Error ? err.message : "Error saving service",
        type: "error",
      });
    } finally {
      setSavingSrv(false);
    }
  }

  async function toggleServiceActive(srv: Service) {
    const res = await fetch(`/api/admin/services/${srv.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !srv.is_active }),
    });
    if (res.ok) {
      showToast({
        title: srv.is_active ? "Service Unpublished" : "Service Published",
        type: "success",
      });
      loadAll();
    }
  }

  async function deleteService(id: string) {
    if (!confirm("Delete this legal service permanently?")) return;
    const res = await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast({ title: "Service Deleted", type: "success" });
      loadAll();
    }
  }

  function resetCategoryForm() {
    setEditingCatId(null);
    setCatName("");
    setCatSlug("");
    setCatType("practice");
    setCatDesc("");
    setCatIssuesText("");
    setCatHelpText("");
    setCatImageUrl("");
    setCatSeoTitle("");
    setCatSeoDesc("");
    setCatIcon("Scale");
    setCatOrder(categories.length + 1);
    setCatActive(true);
  }

  async function handleSaveCategory(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      name: catName,
      slug: catSlug || slugify(catName),
      category_type: catType,
      description: catDesc || null,
      common_issues: catIssuesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      how_we_help: catHelpText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      image_url: catImageUrl || null,
      seo_title: catSeoTitle || null,
      seo_description: catSeoDesc || null,
      icon_name: catIcon || "Scale",
      display_order: Number(catOrder),
      is_active: catActive,
    };
    const url = editingCatId
      ? `/api/admin/categories/${editingCatId}`
      : "/api/admin/categories";
    const res = await fetch(url, {
      method: editingCatId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast({ title: "Error", description: json.error, type: "error" });
      return;
    }
    showToast({
      title: editingCatId ? "Category Updated" : "Category Created",
      description: "Changes published to website.",
      type: "success",
    });
    resetCategoryForm();
    loadAll();
  }

  async function toggleCategoryActive(cat: ServiceCategory) {
    await fetch(`/api/admin/categories/${cat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !cat.is_active }),
    });
    loadAll();
  }

  async function moveCategoryOrder(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= categories.length) return;
    const current = categories[index];
    const swapWith = categories[targetIndex];
    const currentOrder = current.display_order;
    const targetOrder =
      swapWith.display_order === currentOrder
        ? currentOrder + direction
        : swapWith.display_order;

    await Promise.all([
      fetch(`/api/admin/categories/${current.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ display_order: targetOrder }),
      }),
      fetch(`/api/admin/categories/${swapWith.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ display_order: currentOrder }),
      }),
    ]);
    showToast({ title: "Category Order Updated", type: "success" });
    loadAll();
  }

  async function deleteCategory(cat: ServiceCategory) {
    const linkedCount = services.filter((s) => s.category_id === cat.id).length;
    const msg =
      linkedCount > 0
        ? `Delete "${cat.name}"? ${linkedCount} linked service(s) will remain intact as uncategorized.`
        : `Delete "${cat.name}"?`;
    if (!confirm(msg)) return;
    await fetch(`/api/admin/categories/${cat.id}`, { method: "DELETE" });
    showToast({ title: "Category Deleted", type: "success" });
    loadAll();
  }

  async function handleSaveFaq(e: React.FormEvent) {
    e.preventDefault();
    let category_id: string | null = null;
    let service_id: string | null = null;

    if (faqScope.startsWith("cat:")) {
      category_id = faqScope.slice(4);
    } else if (faqScope.startsWith("srv:")) {
      service_id = faqScope.slice(4);
    }

    const payload = {
      category_id,
      service_id,
      question: faqQuestion,
      answer: faqAnswer,
      display_order: Number(faqOrder),
      is_active: faqActive,
    };
    const url = editingFaqId ? `/api/admin/faqs/${editingFaqId}` : "/api/admin/faqs";
    const res = await fetch(url, {
      method: editingFaqId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast({ title: "Error", description: json.error, type: "error" });
      return;
    }
    showToast({ title: "FAQ Saved", type: "success" });
    setEditingFaqId(null);
    setFaqQuestion("");
    setFaqAnswer("");
    setFaqScope("general");
    setFaqActive(true);
    loadAll();
  }

  async function toggleFaqActive(faq: FAQ) {
    await fetch(`/api/admin/faqs/${faq.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !faq.is_active }),
    });
    loadAll();
  }

  async function deleteFaq(id: string) {
    if (!confirm("Delete this FAQ?")) return;
    await fetch(`/api/admin/faqs/${id}`, { method: "DELETE" });
    loadAll();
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
      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "services", label: `Subcategories / Services (${services.length})` },
            { id: "categories", label: `Legal Categories (${categories.length})` },
            { id: "faqs", label: `FAQs (${faqs.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSubTab(item.id)}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${
              subTab === item.id
                ? "bg-[#050505] text-[#F5BD36]"
                : "border border-neutral-300 bg-white text-[#050505]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* SERVICES SUBTAB */}
      {subTab === "services" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-neutral-600">
              Manage subcategories and services under each legal category. Leave
              fee blank to hide pricing on public service cards.
            </p>
            <button
              type="button"
              onClick={openNewServiceForm}
              className="inline-flex items-center gap-2 rounded-xl bg-[#050505] px-5 py-2.5 text-xs font-bold text-[#F5BD36]"
            >
              <Plus className="h-4 w-4" />
              Add Service / Subcategory
            </button>
          </div>

          {srvFormOpen && (
            <form
              onSubmit={handleSaveService}
              className="space-y-4 rounded-2xl border border-[#F5BD36] bg-white p-6 shadow-md"
            >
              <h3 className="font-serif text-xl font-bold">
                {editingServiceId ? "Edit Legal Service" : "Add New Legal Service"}
              </h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">Title *</label>
                  <input
                    required
                    value={srvTitle}
                    onChange={(e) => {
                      setSrvTitle(e.target.value);
                      if (!editingServiceId) setSrvSlug(slugify(e.target.value));
                    }}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">URL Slug *</label>
                  <input
                    required
                    value={srvSlug}
                    onChange={(e) => setSrvSlug(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Parent Category</label>
                  <select
                    value={srvCategoryId}
                    onChange={(e) => setSrvCategoryId(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="">Uncategorized</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Consultation Fee (₹, optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={srvFee}
                    onChange={(e) => setSrvFee(e.target.value)}
                    placeholder="Leave blank if unconfigured"
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Original Fee (₹, optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={srvOriginalFee}
                    onChange={(e) => setSrvOriginalFee(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Duration (mins)
                  </label>
                  <input
                    type="number"
                    min={10}
                    value={srvDuration}
                    onChange={(e) => setSrvDuration(Number(e.target.value))}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={srvOrder}
                    onChange={(e) => setSrvOrder(Number(e.target.value))}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">
                  Short Description *
                </label>
                <input
                  required
                  value={srvShortDesc}
                  onChange={(e) => setSrvShortDesc(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">
                  Full Service Description *
                </label>
                <textarea
                  rows={4}
                  required
                  value={srvDesc}
                  onChange={(e) => setSrvDesc(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Common Legal Issues (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={srvIssuesText}
                    onChange={(e) => setSrvIssuesText(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    How We Can Help (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={srvHelpText}
                    onChange={(e) => setSrvHelpText(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    SEO Page Title
                  </label>
                  <input
                    value={srvSeoTitle}
                    onChange={(e) => setSrvSeoTitle(e.target.value)}
                    placeholder="Custom SEO title (optional)"
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    SEO Meta Description
                  </label>
                  <input
                    value={srvSeoDesc}
                    onChange={(e) => setSrvSeoDesc(e.target.value)}
                    placeholder="Custom meta description (optional)"
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Service Image URL or Upload
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={srvImageUrl}
                      onChange={(e) => setSrvImageUrl(e.target.value)}
                      placeholder="https://..."
                      className="flex-1 rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-neutral-300 bg-[#F8F8F8] px-3 py-2 text-xs font-bold">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingImg ? "..." : "Upload"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, "service-images")}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
                <div className="flex items-end gap-6 pb-2">
                  <label className="inline-flex items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={srvActive}
                      onChange={(e) => setSrvActive(e.target.checked)}
                    />
                    Published (Visible on Website)
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={srvFeatured}
                      onChange={(e) => setSrvFeatured(e.target.checked)}
                    />
                    Featured
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSrvFormOpen(false)}
                  className="rounded-xl border border-neutral-300 px-5 py-2.5 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSrv}
                  className="rounded-xl bg-[#050505] px-6 py-2.5 text-xs font-bold text-[#F5BD36]"
                >
                  {savingSrv ? "Saving..." : "Save Service"}
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 bg-[#F8F8F8] text-xs uppercase text-neutral-500">
                <tr>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Fee</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {services.map((srv) => (
                  <tr key={srv.id}>
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#050505]">{srv.title}</p>
                      <p className="font-mono text-xs text-neutral-500">
                        /services/{srv.slug}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-neutral-700">
                      {srv.category?.name || "—"}
                    </td>
                    <td className="px-4 py-3 font-bold">
                      {srv.consultation_fee != null && srv.consultation_fee > 0
                        ? `₹${srv.consultation_fee.toLocaleString("en-IN")}`
                        : "Unconfigured"}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleServiceActive(srv)}
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          srv.is_active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-neutral-200 text-neutral-600"
                        }`}
                      >
                        {srv.is_active ? "Published" : "Draft"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEditServiceForm(srv)}
                          className="rounded-lg border border-neutral-300 p-1.5 hover:border-[#050505]"
                          title="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteService(srv.id)}
                          className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CATEGORIES SUBTAB */}
      {subTab === "categories" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveCategory}
            className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold">
                {editingCatId ? "Edit Category" : "Add Legal Category"}
              </h3>
              {editingCatId && (
                <button
                  type="button"
                  onClick={resetCategoryForm}
                  className="text-xs font-bold text-neutral-500 hover:text-[#050505]"
                >
                  Cancel Edit
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold">Name *</label>
                <input
                  required
                  value={catName}
                  onChange={(e) => {
                    setCatName(e.target.value);
                    if (!editingCatId) setCatSlug(slugify(e.target.value));
                  }}
                  className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Type</label>
                <select
                  value={catType}
                  onChange={(e) => setCatType(e.target.value as CategoryType)}
                  className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="practice">Practice Area</option>
                  <option value="specialist">Specialist Category</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Slug *</label>
              <input
                required
                value={catSlug}
                onChange={(e) => setCatSlug(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Description</label>
              <textarea
                rows={3}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold">
                  Common Issues (1 per line)
                </label>
                <textarea
                  rows={3}
                  value={catIssuesText}
                  onChange={(e) => setCatIssuesText(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">
                  Legal Assistance (1 per line)
                </label>
                <textarea
                  rows={3}
                  value={catHelpText}
                  onChange={(e) => setCatHelpText(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">
                Category Image URL or Upload
              </label>
              <div className="flex gap-2">
                <input
                  value={catImageUrl}
                  onChange={(e) => setCatImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-neutral-300 bg-[#F8F8F8] px-3 py-2 text-xs font-bold">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingCatImg ? "..." : "Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, "category-images")}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">SEO Title</label>
              <input
                value={catSeoTitle}
                onChange={(e) => setCatSeoTitle(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">
                SEO Meta Description
              </label>
              <input
                value={catSeoDesc}
                onChange={(e) => setCatSeoDesc(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold">Icon Name</label>
                <input
                  value={catIcon}
                  onChange={(e) => setCatIcon(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Order</label>
                <input
                  type="number"
                  value={catOrder}
                  onChange={(e) => setCatOrder(Number(e.target.value))}
                  className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={catActive}
                onChange={(e) => setCatActive(e.target.checked)}
              />
              Published on Website
            </label>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#050505] py-2.5 text-xs font-bold text-[#F5BD36]"
            >
              {editingCatId ? "Update Category" : "Create Category"}
            </button>
          </form>

          <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white lg:col-span-7">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 bg-[#F8F8F8] text-xs uppercase text-neutral-500">
                <tr>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {categories.map((cat, idx) => (
                  <tr key={cat.id}>
                    <td className="px-4 py-3">
                      <p className="font-bold">{cat.name}</p>
                      <p className="font-mono text-xs text-neutral-500">
                        /categories/{cat.slug}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs capitalize">
                      {cat.category_type || "practice"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="inline-flex items-center gap-1">
                        <span className="text-xs font-bold">
                          {cat.display_order}
                        </span>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveCategoryOrder(idx, -1)}
                          className="rounded border border-neutral-200 p-1 disabled:opacity-30"
                          title="Move up"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === categories.length - 1}
                          onClick={() => moveCategoryOrder(idx, 1)}
                          className="rounded border border-neutral-200 p-1 disabled:opacity-30"
                          title="Move down"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleCategoryActive(cat)}
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          cat.is_active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-neutral-200 text-neutral-600"
                        }`}
                      >
                        {cat.is_active ? "Published" : "Draft"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCatId(cat.id);
                            setCatName(cat.name);
                            setCatSlug(cat.slug);
                            setCatType(cat.category_type || "practice");
                            setCatDesc(cat.description ?? "");
                            setCatIssuesText((cat.common_issues ?? []).join("\n"));
                            setCatHelpText((cat.how_we_help ?? []).join("\n"));
                            setCatImageUrl(cat.image_url ?? "");
                            setCatSeoTitle(cat.seo_title ?? "");
                            setCatSeoDesc(cat.seo_description ?? "");
                            setCatIcon(cat.icon_name ?? "Scale");
                            setCatOrder(cat.display_order);
                            setCatActive(cat.is_active);
                          }}
                          className="rounded-lg border border-neutral-300 p-1.5"
                          title="Edit category"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCategory(cat)}
                          className="rounded-lg border border-red-200 p-1.5 text-red-600"
                          title="Delete category"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FAQS SUBTAB */}
      {subTab === "faqs" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveFaq}
            className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold">
                {editingFaqId ? "Edit FAQ" : "Add FAQ"}
              </h3>
              {editingFaqId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingFaqId(null);
                    setFaqQuestion("");
                    setFaqAnswer("");
                    setFaqScope("general");
                  }}
                  className="text-xs font-bold text-neutral-500"
                >
                  Cancel
                </button>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">
                Scope (Homepage, Category, or Specific Service)
              </label>
              <select
                value={faqScope}
                onChange={(e) => setFaqScope(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
              >
                <option value="general">General Homepage FAQ</option>
                <optgroup label="Legal Categories">
                  {categories.map((c) => (
                    <option key={c.id} value={`cat:${c.id}`}>
                      Category: {c.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Specific Services / Subcategories">
                  {services.map((s) => (
                    <option key={s.id} value={`srv:${s.id}`}>
                      Service: {s.title}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Question *</label>
              <input
                required
                value={faqQuestion}
                onChange={(e) => setFaqQuestion(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Answer *</label>
              <textarea
                rows={4}
                required
                value={faqAnswer}
                onChange={(e) => setFaqAnswer(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="w-28">
                <label className="mb-1 block text-xs font-bold">Order</label>
                <input
                  type="number"
                  value={faqOrder}
                  onChange={(e) => setFaqOrder(Number(e.target.value))}
                  className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
              <label className="mt-4 inline-flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={faqActive}
                  onChange={(e) => setFaqActive(e.target.checked)}
                />
                Published
              </label>
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#050505] py-2.5 text-xs font-bold text-[#F5BD36]"
            >
              Save FAQ
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {faqs.map((faq) => {
              const srvName = services.find((s) => s.id === faq.service_id)?.title;
              const catNameMatch = categories.find(
                (c) => c.id === faq.category_id
              )?.name;
              const scopeLabel = srvName
                ? `Service: ${srvName}`
                : catNameMatch
                ? `Category: ${catNameMatch}`
                : "General Homepage";
              return (
                <div
                  key={faq.id}
                  className="rounded-2xl border border-neutral-200 bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="rounded-full bg-[#F8F8F8] px-2.5 py-0.5 text-[11px] font-bold text-[#d9a01c]">
                        {scopeLabel}
                      </span>
                      <h4 className="mt-2 font-bold text-[#050505]">
                        {faq.question}
                      </h4>
                      <p className="mt-1 text-xs text-neutral-600">{faq.answer}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <button
                        type="button"
                        onClick={() => toggleFaqActive(faq)}
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          faq.is_active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-neutral-200 text-neutral-600"
                        }`}
                      >
                        {faq.is_active ? "Published" : "Draft"}
                      </button>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingFaqId(faq.id);
                            setFaqScope(
                              faq.service_id
                                ? `srv:${faq.service_id}`
                                : faq.category_id
                                ? `cat:${faq.category_id}`
                                : "general"
                            );
                            setFaqQuestion(faq.question);
                            setFaqAnswer(faq.answer);
                            setFaqOrder(faq.display_order);
                            setFaqActive(faq.is_active);
                          }}
                          className="rounded-lg border border-neutral-300 p-1.5"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteFaq(faq.id)}
                          className="rounded-lg border border-red-200 p-1.5 text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
