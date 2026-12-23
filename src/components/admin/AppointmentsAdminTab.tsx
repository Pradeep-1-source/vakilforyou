"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarOff, Loader2, Plus, Save, Search, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import type {
  AppointmentBlockedDate,
  AppointmentRecord,
  AppointmentSlot,
  AppointmentStatus,
} from "@/types/upgrade";

const STATUSES: AppointmentStatus[] = ["Pending", "Confirmed", "Completed", "Cancelled"];

export function AppointmentsAdminTab() {
  const { showToast } = useToast();
  const [subTab, setSubTab] = useState<"appointments" | "slots" | "blocked">("appointments");
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [slots, setSlots] = useState<AppointmentSlot[]>([]);
  const [blockedDates, setBlockedDates] = useState<AppointmentBlockedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [migrationPending, setMigrationPending] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Edit Appointment
  const [selected, setSelected] = useState<AppointmentRecord | null>(null);
  const [editStatus, setEditStatus] = useState<AppointmentStatus>("Pending");
  const [editDate, setEditDate] = useState("");
  const [editSlotId, setEditSlotId] = useState("");
  const [editRemarks, setEditRemarks] = useState("");
  const [saving, setSaving] = useState(false);

  // New Slot
  const [slotLabel, setSlotLabel] = useState("");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("10:30");

  // Block Date
  const [blockDate, setBlockDate] = useState("");
  const [blockSlotId, setBlockSlotId] = useState("");
  const [blockReason, setBlockReason] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [aRes, sRes, bRes] = await Promise.all([
        fetch("/api/admin/modules/appointments"),
        fetch("/api/admin/modules/appointment_slots"),
        fetch("/api/admin/modules/appointment_blocked_dates"),
      ]);
      const [aJson, sJson, bJson] = await Promise.all([
        aRes.json(),
        sRes.json(),
        bRes.json(),
      ]);
      setAppointments(aJson.items ?? []);
      setSlots(sJson.items ?? []);
      setBlockedDates(bJson.items ?? []);
      setMigrationPending(Boolean(aJson.migrationPending));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/modules/appointments"),
      fetch("/api/admin/modules/appointment_slots"),
      fetch("/api/admin/modules/appointment_blocked_dates"),
    ])
      .then(([aRes, sRes, bRes]) => Promise.all([aRes.json(), sRes.json(), bRes.json()]))
      .then(([aJson, sJson, bJson]) => {
        if (!active) return;
        setAppointments(aJson.items ?? []);
        setSlots(sJson.items ?? []);
        setBlockedDates(bJson.items ?? []);
        setMigrationPending(Boolean(aJson.migrationPending));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appointments.filter((a) => {
      const matchS = statusFilter === "All" || a.status === statusFilter;
      const matchQ =
        !q ||
        a.client_name.toLowerCase().includes(q) ||
        a.reference_code.toLowerCase().includes(q) ||
        a.mobile.toLowerCase().includes(q) ||
        a.legal_problem.toLowerCase().includes(q);
      return matchS && matchQ;
    });
  }, [appointments, search, statusFilter]);

  async function saveAppointment(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const slotObj = slots.find((s) => s.id === editSlotId);
      const res = await fetch(`/api/admin/modules/appointments/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          appointment_date: editDate,
          slot_id: editSlotId,
          slot_label: slotObj?.slot_label ?? selected.slot_label,
          admin_remarks: editRemarks || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed");
      showToast({ title: "Appointment Updated", type: "success" });
      setSelected(null);
      loadAll();
    } catch (err) {
      showToast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to update",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function addSlot(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/modules/appointment_slots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slot_label: slotLabel,
        start_time: startTime,
        end_time: endTime,
        display_order: slots.length + 1,
        is_active: true,
      }),
    });
    if (res.ok) {
      setSlotLabel("");
      showToast({ title: "Time Slot Added", type: "success" });
      loadAll();
    }
  }

  async function toggleSlot(slot: AppointmentSlot) {
    await fetch(`/api/admin/modules/appointment_slots/${slot.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !slot.is_active }),
    });
    loadAll();
  }

  async function addBlockedDate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/modules/appointment_blocked_dates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        blocked_date: blockDate,
        slot_id: blockSlotId || null,
        reason: blockReason || null,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast({ title: "Error", description: json.error, type: "error" });
      return;
    }
    setBlockDate("");
    setBlockSlotId("");
    setBlockReason("");
    showToast({ title: "Date / Slot Blocked", type: "success" });
    loadAll();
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
        Please run <code>supabase/upgrade_009_010_all_in_one.sql</code> in the Supabase SQL Editor to activate Appointment Calendar tables.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSubTab("appointments")}
          className={`rounded-xl px-4 py-2 text-xs font-bold ${
            subTab === "appointments" ? "bg-[#092B50] text-[#F5BD36]" : "bg-white border border-neutral-200"
          }`}
        >
          Appointments ({appointments.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab("slots")}
          className={`rounded-xl px-4 py-2 text-xs font-bold ${
            subTab === "slots" ? "bg-[#092B50] text-[#F5BD36]" : "bg-white border border-neutral-200"
          }`}
        >
          Time Slots ({slots.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab("blocked")}
          className={`rounded-xl px-4 py-2 text-xs font-bold ${
            subTab === "blocked" ? "bg-[#092B50] text-[#F5BD36]" : "bg-white border border-neutral-200"
          }`}
        >
          Blocked Dates ({blockedDates.length})
        </button>
      </div>

      {subTab === "appointments" && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-3 rounded-2xl border border-neutral-200 bg-white p-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reference ID, client name, mobile..."
                className="w-full rounded-xl border border-neutral-300 py-2 pl-9 pr-3 text-sm"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
            >
              <option value="All">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {selected && (
            <form
              onSubmit={saveAppointment}
              className="space-y-4 rounded-2xl border border-[#F5BD36] bg-white p-6 shadow-md"
            >
              <div className="flex justify-between">
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#092B50]">
                    {selected.client_name} ({selected.reference_code})
                  </h3>
                  <p className="text-xs text-neutral-600">
                    {selected.mobile} • {selected.email} • {selected.legal_problem}
                  </p>
                </div>
                <button type="button" onClick={() => setSelected(null)} className="text-xs font-bold">
                  Close
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-bold">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as AppointmentStatus)}
                    className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Reschedule Date</label>
                  <input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Reschedule Slot</label>
                  <select
                    value={editSlotId}
                    onChange={(e) => setEditSlotId(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
                  >
                    {slots.map((sl) => (
                      <option key={sl.id} value={sl.id}>{sl.slot_label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Admin Remarks</label>
                  <input
                    value={editRemarks}
                    onChange={(e) => setEditRemarks(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#092B50] px-5 py-2.5 text-xs font-bold text-[#F5BD36]"
              >
                <Save className="h-3.5 w-3.5" />
                Save Changes
              </button>
            </form>
          )}

          <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 bg-[#F8F8F8] text-xs uppercase text-neutral-500">
                <tr>
                  <th className="px-4 py-3">Ref ID</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Date &amp; Slot</th>
                  <th className="px-4 py-3">Legal Problem</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filtered.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#092B50]">
                      {a.reference_code}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold">{a.client_name}</p>
                      <p className="text-xs text-neutral-500">{a.mobile}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-bold">{a.appointment_date}</p>
                      <p className="text-neutral-500">{a.slot_label}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">{a.legal_problem}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-[#F7FAFF] px-2.5 py-1 text-xs font-bold text-[#092B50]">
                        {a.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(a);
                          setEditStatus(a.status);
                          setEditDate(a.appointment_date);
                          setEditSlotId(a.slot_id);
                          setEditRemarks(a.admin_remarks ?? "");
                        }}
                        className="rounded-lg border border-neutral-300 px-3 py-1 text-xs font-bold"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">
                      No appointments found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === "slots" && (
        <div className="space-y-5">
          <form onSubmit={addSlot} className="flex flex-wrap items-end gap-3 rounded-2xl border border-neutral-200 bg-white p-5">
            <div className="flex-1 min-w-[180px]">
              <label className="mb-1 block text-xs font-bold">Slot Label</label>
              <input
                required
                value={slotLabel}
                onChange={(e) => setSlotLabel(e.target.value)}
                placeholder="e.g. 06:00 PM – 06:30 PM"
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Start Time</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">End Time</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-[#092B50] px-4 py-2.5 text-xs font-bold text-[#F5BD36]">
              <Plus className="h-4 w-4" /> Add Slot
            </button>
          </form>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {slots.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white p-4">
                <div>
                  <p className="font-bold text-sm">{s.slot_label}</p>
                  <p className="text-xs text-neutral-500">{s.is_active ? "Active" : "Disabled"}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSlot(s)}
                  className="rounded-lg border border-neutral-300 px-3 py-1 text-xs font-bold"
                >
                  {s.is_active ? "Disable" : "Enable"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === "blocked" && (
        <div className="space-y-5">
          <form onSubmit={addBlockedDate} className="flex flex-wrap items-end gap-3 rounded-2xl border border-neutral-200 bg-white p-5">
            <div>
              <label className="mb-1 block text-xs font-bold">Date to Block *</label>
              <input
                type="date"
                required
                value={blockDate}
                onChange={(e) => setBlockDate(e.target.value)}
                className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Slot (Blank = Full Day)</label>
              <select
                value={blockSlotId}
                onChange={(e) => setBlockSlotId(e.target.value)}
                className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">Block Entire Day</option>
                {slots.map((s) => (
                  <option key={s.id} value={s.id}>{s.slot_label}</option>
                ))}
              </select>
            </div>
            <div className="flex-1 min-w-[180px]">
              <label className="mb-1 block text-xs font-bold">Reason</label>
              <input
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder="Court holiday / chamber closed"
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white">
              <CalendarOff className="h-4 w-4" /> Block Date
            </button>
          </form>

          <div className="space-y-2">
            {blockedDates.map((b) => (
              <div key={b.id} className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white p-4 text-sm">
                <div>
                  <strong>{b.blocked_date}</strong>{" "}
                  <span className="text-xs text-neutral-500">
                    ({b.slot_id ? "Single Slot" : "Full Day"}) {b.reason ? `— ${b.reason}` : ""}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/modules/appointment_blocked_dates/${b.id}`, {
                      method: "DELETE",
                    });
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
      )}
    </div>
  );
}
