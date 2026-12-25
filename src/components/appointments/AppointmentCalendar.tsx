"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { FormSuccessCard } from "@/components/forms/FormSuccessCard";
import type { AppointmentSlot } from "@/types/upgrade";
import type { Lawyer } from "@/types/database";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

export function AppointmentCalendar({ lawyers }: { lawyers: Lawyer[] }) {
  const { showToast } = useToast();

  const todayIso = useMemo(() => {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  }, []);
  const [istYear, istMonth] = todayIso.split("-").map(Number);

  const [viewYear, setViewYear] = useState(istYear);
  const [viewMonth, setViewMonth] = useState(istMonth - 1);
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);

  const [slots, setSlots] = useState<AppointmentSlot[]>([]);
  const [bookedSlotIds, setBookedSlotIds] = useState<string[]>([]);
  const [blockedSlotIds, setBlockedSlotIds] = useState<string[]>([]);
  const [passedSlotIds, setPassedSlotIds] = useState<string[]>([]);
  const [fullDayBlocked, setFullDayBlocked] = useState(false);
  const [blockedReason, setBlockedReason] = useState<string | null>(null);
  const [migrationPending, setMigrationPending] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(true);

  const [selectedSlotId, setSelectedSlotId] = useState<string>("");
  const [clientName, setClientName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [legalProblem, setLegalProblem] = useState("");
  const [lawyerId, setLawyerId] = useState("");
  const [consultationMode, setConsultationMode] = useState("Office / Phone Consultation");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [confirmedApt, setConfirmedApt] = useState<{
    reference_code: string;
    appointment_date: string;
    slot_label: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/appointments/availability?date=${encodeURIComponent(selectedDate)}`)
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        setSlots(json.slots ?? []);
        setBookedSlotIds(json.bookedSlotIds ?? []);
        setBlockedSlotIds(json.blockedSlotIds ?? []);
        setPassedSlotIds(json.passedSlotIds ?? []);
        setFullDayBlocked(Boolean(json.fullDayBlocked));
        setBlockedReason(json.blockedReason ?? null);
        setMigrationPending(Boolean(json.migrationPending));
        setSelectedSlotId("");
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });
    return () => {
      active = false;
    };
  }, [selectedDate]);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOffset = new Date(viewYear, viewMonth, 1).getDay();

  function prevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  async function handleBook(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSlotId) {
      showToast({
        title: "Select a Time Slot",
        description: "Choose an available appointment slot first.",
        type: "error",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appointment_date: selectedDate,
          slot_id: selectedSlotId,
          client_name: clientName,
          mobile,
          email,
          legal_problem: legalProblem,
          lawyer_id: lawyerId || null,
          consultation_mode: consultationMode,
          notes: notes || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to book appointment.");

      setConfirmedApt(json.appointment);
      showToast({
        title: "Appointment Reserved",
        description: `Reference ID: ${json.appointment.reference_code}`,
        type: "success",
      });
    } catch (err) {
      showToast({
        title: "Booking Error",
        description: err instanceof Error ? err.message : "Could not book appointment.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedApt) {
    return (
      <FormSuccessCard
        title="Appointment Request Confirmed"
        referenceCode={confirmedApt.reference_code}
        description={`Scheduled for ${confirmedApt.appointment_date} (${confirmedApt.slot_label}). Keep your reference ID handy for updates or office visits at 9C Nelson Square, Chennai.`}
        onReset={() => {
          setConfirmedApt(null);
          setSelectedSlotId("");
          setNotes("");
          setLoadingSlots(true);
          setSelectedDate(selectedDate);
        }}
        resetLabel="Book Another Appointment"
      />
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Calendar + Slots Column */}
      <div className="space-y-6 lg:col-span-7">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-[#092B50]">
              <CalendarIcon className="h-5 w-5 text-[#F5BD36]" />
              {monthLabel}
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={prevMonth}
                className="rounded-lg border border-neutral-300 p-2 text-[#092B50] hover:border-[#092B50]"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={nextMonth}
                className="rounded-lg border border-neutral-300 p-2 text-[#092B50] hover:border-[#092B50]"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-7 gap-1.5 text-center text-xs font-bold uppercase text-neutral-500">
            {WEEKDAYS.map((d) => (
              <div key={d} className="py-1.5">
                {d}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDayOffset }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const iso = toIsoDate(viewYear, viewMonth, day);
              const isPast = iso < todayIso;
              const isSelected = iso === selectedDate;
              const isToday = iso === todayIso;
              return (
                <button
                  key={iso}
                  type="button"
                  disabled={isPast}
                  onClick={() => {
                    setLoadingSlots(true);
                    setSelectedDate(iso);
                  }}
                  className={`flex h-11 items-center justify-center rounded-xl text-sm font-semibold transition ${
                    isSelected
                      ? "bg-[#092B50] text-[#F5BD36] shadow-md ring-2 ring-[#F5BD36]"
                      : isPast
                      ? "cursor-not-allowed bg-neutral-100 text-neutral-300"
                      : isToday
                      ? "border border-[#F5BD36] bg-[#FFFDF5] text-[#092B50] hover:bg-[#F5BD36]/20"
                      : "border border-neutral-200 bg-white text-[#050505] hover:border-[#092B50] hover:bg-[#F7FAFF]"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {/* Time Slots */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-[#092B50]">
              <Clock className="h-5 w-5 text-[#F5BD36]" />
              Available Time Slots ({selectedDate})
            </h3>
            <span className="rounded-full bg-[#F7FAFF] px-3 py-1 text-[11px] font-bold text-[#092B50]">
              10:00 AM – 11:00 PM IST (Asia/Kolkata)
            </span>
          </div>

          {loadingSlots ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-[#092B50]" />
            </div>
          ) : migrationPending ? (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>
                Appointment database tables are awaiting migration <code>009</code> in Supabase SQL Editor. Once applied, live slots appear automatically here.
              </span>
            </div>
          ) : fullDayBlocked ? (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              This date is unavailable for appointments{blockedReason ? `: ${blockedReason}` : "."}
            </div>
          ) : slots.length === 0 ? (
            <p className="mt-4 text-sm text-neutral-500">
              No appointment time slots configured yet. Admin can add slots under Appointment Management.
            </p>
          ) : (
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {slots.map((slot) => {
                const isBookedOrBlocked =
                  bookedSlotIds.includes(slot.id) || blockedSlotIds.includes(slot.id);
                const isPassed = passedSlotIds.includes(slot.id);
                const disabled = isBookedOrBlocked || isPassed;
                const active = selectedSlotId === slot.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => setSelectedSlotId(slot.id)}
                    className={`rounded-xl border px-3 py-3 text-center text-xs font-bold transition ${
                      disabled
                        ? "cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-400 line-through"
                        : active
                        ? "border-[#092B50] bg-[#092B50] text-[#F5BD36] shadow"
                        : "border-neutral-200 bg-[#F7FAFF] text-[#092B50] hover:border-[#F5BD36]"
                    }`}
                  >
                    {slot.slot_label}
                    {isBookedOrBlocked && (
                      <span className="mt-0.5 block text-[10px] no-underline">
                        Booked / Blocked
                      </span>
                    )}
                    {!isBookedOrBlocked && isPassed && (
                      <span className="mt-0.5 block text-[10px] no-underline">
                        Slot Passed
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Client Details Form */}
      <div className="lg:col-span-5">
        <form
          onSubmit={handleBook}
          className="space-y-4 rounded-2xl border border-[#F5BD36]/40 bg-white p-6 shadow-md"
        >
          <h2 className="font-serif text-2xl font-bold text-[#092B50]">
            Complete Appointment Details
          </h2>
          <p className="text-xs text-neutral-600">
            Selected Date: <strong className="text-[#092B50]">{selectedDate}</strong>
          </p>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
              Legal Matter / Subject *
            </label>
            <input
              type="text"
              required
              value={legalProblem}
              onChange={(e) => setLegalProblem(e.target.value)}
              placeholder="e.g. Property Title Opinion, Divorce, FIR Quashing"
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
            />
          </div>

          {lawyers.length > 0 && (
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Preferred Advocate (Optional)
              </label>
              <select
                value={lawyerId}
                onChange={(e) => setLawyerId(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
              >
                <option value="">Any Available Advocate</option>
                {lawyers.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.full_name} — {l.specialization}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
              Consultation Mode
            </label>
            <select
              value={consultationMode}
              onChange={(e) => setConsultationMode(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
            >
              <option value="Office / Phone Consultation">Office Visit / Phone Call</option>
              <option value="Video Consultation">Video Consultation</option>
              <option value="Chennai Chamber Visit">Chennai Chamber Visit (Nelson Square)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
              Additional Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Brief summary..."
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !selectedSlotId}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#092B50] px-5 py-3 text-sm font-bold text-[#F5BD36] transition hover:bg-[#050505] disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Confirming Slot...
              </>
            ) : (
              "Confirm Calendar Appointment"
            )}
          </button>

          <div className="border-t border-neutral-200 pt-3 text-center">
            <Link
              href="/book"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#092B50] underline-offset-2 hover:underline"
            >
              <CreditCard className="h-3.5 w-3.5 text-[#F5BD36]" />
              Or proceed directly with Online Paid Consultation (Razorpay)
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
