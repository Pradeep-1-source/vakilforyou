"use client";

import React, { useEffect, useState } from "react";
import { BarChart3, Loader2, Save } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { DEFAULT_SITE_STATS, type SiteStatsConfig } from "@/types/upgrade";

export function WebsiteStatsTab() {
  const { showToast } = useToast();
  const [stats, setStats] = useState<SiteStatsConfig>(DEFAULT_SITE_STATS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        if (json.settings?.site_stats) {
          setStats({ ...DEFAULT_SITE_STATS, ...json.settings.site_stats });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ site_stats: stats }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save statistics");
      showToast({
        title: "Website Statistics Updated",
        description: "Consult Now page indicators have been updated.",
        type: "success",
      });
    } catch (err) {
      showToast({
        title: "Save Error",
        description: err instanceof Error ? err.message : "Could not save stats",
        type: "error",
      });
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

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="rounded-2xl border border-neutral-200 bg-white p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#092B50] text-[#F5BD36]">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#092B50]">
              Website Statistics &amp; Activity Indicators
            </h2>
            <p className="text-xs text-neutral-600">
              Manage the sample/configurable Live Activity pills and Trust &amp; Experience stats shown on the Consult Now page (`/talk-to-a-lawyer`). Update or toggle these off until verified live figures are connected.
            </p>
          </div>
        </div>
      </div>

      {/* A. Live Activity Indicators */}
      <div className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
          <h3 className="font-serif text-lg font-bold text-[#092B50]">
            A. Live Activity Indicators
          </h3>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#092B50]">
            <input
              type="checkbox"
              checked={stats.show_live_activity}
              onChange={(e) =>
                setStats({ ...stats, show_live_activity: e.target.checked })
              }
              className="h-4 w-4 rounded accent-[#092B50]"
            />
            Display on Consult Now Page
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2 rounded-xl bg-[#F8F8F8] p-4">
            <label className="block text-xs font-bold">Lawyers Online Count</label>
            <input
              value={stats.lawyers_online_count}
              onChange={(e) =>
                setStats({ ...stats, lawyers_online_count: e.target.value })
              }
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-bold"
            />
            <label className="block text-xs font-bold">Label</label>
            <input
              value={stats.lawyers_online_label}
              onChange={(e) =>
                setStats({ ...stats, lawyers_online_label: e.target.value })
              }
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs"
            />
          </div>

          <div className="space-y-2 rounded-xl bg-[#F8F8F8] p-4">
            <label className="block text-xs font-bold">Active Calls Count</label>
            <input
              value={stats.active_calls_count}
              onChange={(e) =>
                setStats({ ...stats, active_calls_count: e.target.value })
              }
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-bold"
            />
            <label className="block text-xs font-bold">Label</label>
            <input
              value={stats.active_calls_label}
              onChange={(e) =>
                setStats({ ...stats, active_calls_label: e.target.value })
              }
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs"
            />
          </div>

          <div className="space-y-2 rounded-xl bg-[#F8F8F8] p-4">
            <label className="block text-xs font-bold">Active Chats Count</label>
            <input
              value={stats.active_chats_count}
              onChange={(e) =>
                setStats({ ...stats, active_chats_count: e.target.value })
              }
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-bold"
            />
            <label className="block text-xs font-bold">Label</label>
            <input
              value={stats.active_chats_label}
              onChange={(e) =>
                setStats({ ...stats, active_chats_label: e.target.value })
              }
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs"
            />
          </div>
        </div>
      </div>

      {/* B. Trust & Experience Statistics */}
      <div className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
          <h3 className="font-serif text-lg font-bold text-[#092B50]">
            B. Trust &amp; Experience Statistics
          </h3>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#092B50]">
            <input
              type="checkbox"
              checked={stats.show_trust_stats}
              onChange={(e) =>
                setStats({ ...stats, show_trust_stats: e.target.checked })
              }
              className="h-4 w-4 rounded accent-[#092B50]"
            />
            Display on Consult Now Page
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2 rounded-xl bg-[#F8F8F8] p-4">
            <label className="block text-xs font-bold">Rating Value</label>
            <input
              value={stats.rating_value}
              onChange={(e) =>
                setStats({ ...stats, rating_value: e.target.value })
              }
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-bold"
            />
            <label className="block text-xs font-bold">Rating Subtitle</label>
            <input
              value={stats.rating_label}
              onChange={(e) =>
                setStats({ ...stats, rating_label: e.target.value })
              }
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs"
            />
          </div>

          <div className="space-y-2 rounded-xl bg-[#F8F8F8] p-4">
            <label className="block text-xs font-bold">Experienced Lawyers</label>
            <input
              value={stats.experienced_lawyers_value}
              onChange={(e) =>
                setStats({ ...stats, experienced_lawyers_value: e.target.value })
              }
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-bold"
            />
            <label className="block text-xs font-bold">Label</label>
            <input
              value={stats.experienced_lawyers_label}
              onChange={(e) =>
                setStats({ ...stats, experienced_lawyers_label: e.target.value })
              }
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs"
            />
          </div>

          <div className="space-y-2 rounded-xl bg-[#F8F8F8] p-4">
            <label className="block text-xs font-bold">Satisfied Clients</label>
            <input
              value={stats.satisfied_clients_value}
              onChange={(e) =>
                setStats({ ...stats, satisfied_clients_value: e.target.value })
              }
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-bold"
            />
            <label className="block text-xs font-bold">Label</label>
            <input
              value={stats.satisfied_clients_label}
              onChange={(e) =>
                setStats({ ...stats, satisfied_clients_label: e.target.value })
              }
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs"
            />
          </div>

          <div className="space-y-2 rounded-xl bg-[#F8F8F8] p-4">
            <label className="block text-xs font-bold">Years Experience</label>
            <input
              value={stats.years_experience_value}
              onChange={(e) =>
                setStats({ ...stats, years_experience_value: e.target.value })
              }
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-bold"
            />
            <label className="block text-xs font-bold">Label</label>
            <input
              value={stats.years_experience_label}
              onChange={(e) =>
                setStats({ ...stats, years_experience_label: e.target.value })
              }
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#050505] px-7 py-3 text-sm font-bold text-[#F5BD36] hover:bg-[#1a1a1a] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving Statistics..." : "Save Website Statistics"}
        </button>
      </div>
    </form>
  );
}
