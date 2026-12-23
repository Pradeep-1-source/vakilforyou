"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Save, Upload } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import type { ExtendedWebsiteSettings } from "@/types/upgrade";

export function SettingsTab() {
  const { showToast } = useToast();
  const [settings, setSettings] = useState<ExtendedWebsiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((json) => setSettings(json.settings ?? null))
      .finally(() => setLoading(false));
  }, []);

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !settings) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("bucket", "site-assets");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");
      setSettings({ ...settings, logo_url: json.url });
      showToast({ title: "Logo Uploaded", type: "success" });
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

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand_name: settings.brand_name,
          tagline: settings.tagline,
          logo_url: settings.logo_url,
          hero_headline: settings.hero_headline,
          hero_subheading: settings.hero_subheading,
          about_title: settings.about_title,
          about_content: settings.about_content,
          contact_phone: settings.contact_phone,
          contact_email: settings.contact_email,
          office_address: settings.office_address,
          whatsapp_number: settings.whatsapp_number,
          mission_text: settings.mission_text ?? null,
          vision_text: settings.vision_text ?? null,
          how_we_help_text: settings.how_we_help_text ?? null,
          registration_info: settings.registration_info ?? null,
          free_legal_aid_eligibility: settings.free_legal_aid_eligibility ?? null,
          legal_notice_aid_note: settings.legal_notice_aid_note ?? null,
          map_embed_url: settings.map_embed_url ?? null,
          social_links: settings.social_links,
          footer_text: settings.footer_text,
          default_consultation_fee: Number(settings.default_consultation_fee),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save settings");
      setSettings(json.settings);
      showToast({
        title: "Website Settings Saved",
        description: "Public website content has been updated.",
        type: "success",
      });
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

  if (loading || !settings) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#F5BD36]" />
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSave}
      className="space-y-6 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold">Brand Name</label>
          <input
            required
            value={settings.brand_name}
            onChange={(e) =>
              setSettings({ ...settings, brand_name: e.target.value })
            }
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold">Tagline</label>
          <input
            required
            value={settings.tagline}
            onChange={(e) =>
              setSettings({ ...settings, tagline: e.target.value })
            }
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold">Website Logo URL</label>
          <div className="flex gap-2">
            <input
              required
              value={settings.logo_url}
              onChange={(e) =>
                setSettings({ ...settings, logo_url: e.target.value })
              }
              className="flex-1 rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-neutral-300 bg-[#F8F8F8] px-3 py-2 text-xs font-bold">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? "..." : "Upload"}
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold">
            Default Consultation Fee (₹)
          </label>
          <input
            type="number"
            min={0}
            required
            value={settings.default_consultation_fee}
            onChange={(e) =>
              setSettings({
                ...settings,
                default_consultation_fee: Number(e.target.value),
              })
            }
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="border-t border-neutral-200 pt-5 space-y-4">
        <h3 className="font-serif text-lg font-bold">Homepage Content</h3>
        <div>
          <label className="mb-1 block text-xs font-bold">Hero Headline</label>
          <input
            required
            value={settings.hero_headline}
            onChange={(e) =>
              setSettings({ ...settings, hero_headline: e.target.value })
            }
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold">Hero Subheading</label>
          <textarea
            rows={2}
            required
            value={settings.hero_subheading}
            onChange={(e) =>
              setSettings({ ...settings, hero_subheading: e.target.value })
            }
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold">About Title</label>
          <input
            required
            value={settings.about_title}
            onChange={(e) =>
              setSettings({ ...settings, about_title: e.target.value })
            }
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold">About Content</label>
          <textarea
            rows={3}
            required
            value={settings.about_content}
            onChange={(e) =>
              setSettings({ ...settings, about_content: e.target.value })
            }
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold">Our Mission</label>
            <textarea
              rows={2}
              value={settings.mission_text || ""}
              onChange={(e) =>
                setSettings({ ...settings, mission_text: e.target.value })
              }
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Our Vision</label>
            <textarea
              rows={2}
              value={settings.vision_text || ""}
              onChange={(e) =>
                setSettings({ ...settings, vision_text: e.target.value })
              }
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">How VakilForYou Helps</label>
            <textarea
              rows={2}
              value={settings.how_we_help_text || ""}
              onChange={(e) =>
                setSettings({ ...settings, how_we_help_text: e.target.value })
              }
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Registration Info</label>
            <textarea
              rows={2}
              value={settings.registration_info || ""}
              onChange={(e) =>
                setSettings({ ...settings, registration_info: e.target.value })
              }
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Free Legal Aid Eligibility</label>
            <textarea
              rows={2}
              value={settings.free_legal_aid_eligibility || ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  free_legal_aid_eligibility: e.target.value,
                })
              }
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Sponsored Legal Notice Note</label>
            <textarea
              rows={2}
              value={settings.legal_notice_aid_note || ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  legal_notice_aid_note: e.target.value,
                })
              }
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-neutral-200 pt-5 space-y-4">
        <h3 className="font-serif text-lg font-bold">Contact & Footer</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold">Contact Phone</label>
            <input
              required
              value={settings.contact_phone}
              onChange={(e) =>
                setSettings({ ...settings, contact_phone: e.target.value })
              }
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Contact Email</label>
            <input
              type="email"
              required
              value={settings.contact_email}
              onChange={(e) =>
                setSettings({ ...settings, contact_email: e.target.value })
              }
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">
              Office Address
            </label>
            <input
              required
              value={settings.office_address}
              onChange={(e) =>
                setSettings({ ...settings, office_address: e.target.value })
              }
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          {(
            [
              "youtube",
              "instagram",
              "facebook",
              "telegram",
              "x",
              "whatsapp_business",
              "twitter",
              "linkedin",
            ] as const
          ).map((net) => (
            <div key={net}>
              <label className="mb-1 block text-xs font-bold capitalize">
                {net.replace("_", " ")} URL
              </label>
              <input
                value={(settings.social_links as Record<string, string> | undefined)?.[net] || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    social_links: {
                      ...(settings.social_links || {}),
                      [net]: e.target.value,
                    },
                  })
                }
                placeholder="https://..."
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-xs"
              />
            </div>
          ))}
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold">
            WhatsApp Number &amp; Google Map Embed URL
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              value={settings.whatsapp_number || ""}
              onChange={(e) =>
                setSettings({ ...settings, whatsapp_number: e.target.value })
              }
              placeholder="8122570684"
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
            <input
              value={settings.map_embed_url || ""}
              onChange={(e) =>
                setSettings({ ...settings, map_embed_url: e.target.value })
              }
              placeholder="https://maps.google.com/..."
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold">
            Footer Information
          </label>
          <textarea
            rows={2}
            required
            value={settings.footer_text}
            onChange={(e) =>
              setSettings({ ...settings, footer_text: e.target.value })
            }
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#050505] px-7 py-3 text-sm font-bold text-[#F5BD36]"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving Settings..." : "Save Website Settings"}
        </button>
      </div>
    </form>
  );
}
