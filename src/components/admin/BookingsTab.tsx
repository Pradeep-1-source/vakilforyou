"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save, XCircle } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { PrivateFileLinkButton } from "@/components/admin/PrivateFileLinkButton";
import type { Booking, BookingStatus, Lawyer, PaymentStatus } from "@/types/database";

const BOOKING_STATUSES: BookingStatus[] = [
  "Pending Payment",
  "Confirmed",
  "Assigned",
  "In Progress",
  "Completed",
  "Cancelled",
];

const PAYMENT_STATUSES: PaymentStatus[] = [
  "Pending",
  "Payment Pending Verification",
  "Successful",
  "Failed",
  "Refunded",
  "Rejected",
];

export function BookingsTab() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [statusDraft, setStatusDraft] = useState<BookingStatus>("Confirmed");
  const [paymentStatusDraft, setPaymentStatusDraft] =
    useState<PaymentStatus>("Pending");
  const [lawyerDraft, setLawyerDraft] = useState<string>("");
  const [notesDraft, setNotesDraft] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      const [bRes, lRes] = await Promise.all([
        fetch("/api/admin/bookings"),
        fetch("/api/admin/lawyers"),
      ]);
      const [bJson, lJson] = await Promise.all([bRes.json(), lRes.json()]);
      setBookings(bJson.bookings ?? []);
      setLawyers(lJson.lawyers ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/admin/bookings"), fetch("/api/admin/lawyers")])
      .then(([bRes, lRes]) => Promise.all([bRes.json(), lRes.json()]))
      .then(([bJson, lJson]) => {
        if (!active) return;
        setBookings(bJson.bookings ?? []);
        setLawyers(lJson.lawyers ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function openInspector(b: Booking) {
    setSelectedBooking(b);
    setStatusDraft(b.booking_status);
    setPaymentStatusDraft(b.payment_status);
    setLawyerDraft(b.lawyer_id ?? "");
    setNotesDraft(b.admin_notes ?? "");
  }

  async function submitBookingPatch(
    bookingId: string,
    payload: {
      booking_status: BookingStatus;
      payment_status: PaymentStatus;
      lawyer_id: string | null;
      admin_notes: string | null;
    }
  ) {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed");
      showToast({
        title: "Booking & Payment Updated",
        description: `${selectedBooking?.booking_code || ""} saved.`,
        type: "success",
      });
      setSelectedBooking(null);
      loadData();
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

  async function handleSaveUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBooking) return;
    await submitBookingPatch(selectedBooking.id, {
      booking_status: statusDraft,
      payment_status: paymentStatusDraft,
      lawyer_id: lawyerDraft || null,
      admin_notes: notesDraft || null,
    });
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
      {selectedBooking && (
        <form
          onSubmit={handleSaveUpdate}
          className="space-y-4 rounded-2xl border border-[#F5BD36] bg-white p-6 shadow-md"
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="font-mono text-xs font-bold text-[#d9a01c]">
                {selectedBooking.booking_code}
              </span>
              <h3 className="font-serif text-xl font-bold">
                {selectedBooking.customer_name} — {selectedBooking.legal_problem_title}
              </h3>
              <p className="text-xs text-neutral-600">
                {selectedBooking.customer_phone} • {selectedBooking.customer_email} •{" "}
                {[selectedBooking.city, selectedBooking.state, selectedBooking.country]
                  .filter(Boolean)
                  .join(", ")}{" "}
                ({selectedBooking.preferred_language})
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedBooking(null)}
              className="text-xs font-bold text-neutral-500 hover:text-[#050505]"
            >
              Close
            </button>
          </div>

          <div className="rounded-xl bg-[#F8F8F8] p-4 text-xs text-neutral-700 space-y-2">
            <p>
              <strong>Problem Description:</strong>{" "}
              {selectedBooking.problem_description}
            </p>
            {(selectedBooking.payment_indication_submitted_at ||
              selectedBooking.payment_indication_note) && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-amber-950">
                <strong>Payment Indication:</strong>{" "}
                {selectedBooking.payment_indication_note || "Submitted"}{" "}
                {selectedBooking.payment_indication_submitted_at &&
                  `(${new Date(selectedBooking.payment_indication_submitted_at).toLocaleString("en-IN")})`}
              </div>
            )}
            {((selectedBooking.evidence_paths?.length ?? 0) > 0 ||
              selectedBooking.voice_path) && (
              <div className="flex flex-wrap gap-2 pt-1">
                {selectedBooking.evidence_paths?.map((ref, idx) => (
                  <PrivateFileLinkButton
                    key={`${ref}-${idx}`}
                    storageRef={ref}
                    label={`Evidence ${idx + 1}`}
                  />
                ))}
                {selectedBooking.voice_path && (
                  <PrivateFileLinkButton
                    storageRef={selectedBooking.voice_path}
                    label="Voice Note"
                  />
                )}
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold">
                Payment Verification Status
              </label>
              <select
                value={paymentStatusDraft}
                onChange={(e) =>
                  setPaymentStatusDraft(e.target.value as PaymentStatus)
                }
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
              >
                {PAYMENT_STATUSES.map((pst) => (
                  <option key={pst} value={pst}>
                    {pst}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">
                Booking Status
              </label>
              <select
                value={statusDraft}
                onChange={(e) => setStatusDraft(e.target.value as BookingStatus)}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
              >
                {BOOKING_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">
                Assign / Reassign Lawyer
              </label>
              <select
                value={lawyerDraft}
                onChange={(e) => setLawyerDraft(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">Unassigned</option>
                {lawyers.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.full_name} ({l.specialization})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  submitBookingPatch(selectedBooking.id, {
                    payment_status: "Successful",
                    booking_status: "Confirmed",
                    lawyer_id: lawyerDraft || null,
                    admin_notes: notesDraft || "Payment verified by Admin",
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verify &amp; Confirm Payment
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  submitBookingPatch(selectedBooking.id, {
                    payment_status: "Rejected",
                    booking_status: "Cancelled",
                    lawyer_id: lawyerDraft || null,
                    admin_notes: notesDraft || "Payment indication rejected by Admin",
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-60"
              >
                <XCircle className="h-3.5 w-3.5" />
                Reject Payment
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">
              Internal Admin Notes
            </label>
            <textarea
              rows={2}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#050505] px-6 py-2.5 text-xs font-bold text-[#F5BD36]"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Update Booking"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-[#F8F8F8] text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Booking ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Lawyer</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Fee</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {bookings.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-neutral-500">
                  No consultation bookings recorded yet.
                </td>
              </tr>
            ) : (
              bookings.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3 font-mono text-xs font-bold text-[#050505]">
                    {b.booking_code}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-bold">{b.customer_name}</p>
                    <p className="text-xs text-neutral-500">{b.customer_phone}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">{b.legal_problem_title}</td>
                  <td className="px-4 py-3 text-xs">
                    {b.lawyer?.full_name || "Unassigned"}
                  </td>
                  <td className="px-4 py-3 text-xs text-neutral-600">
                    {new Date(b.created_at).toLocaleDateString("en-IN")}
                  </td>
                  <td className="px-4 py-3 font-bold">
                    ₹{b.consultation_fee.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        b.payment_status === "Successful"
                          ? "bg-emerald-50 text-emerald-700"
                          : b.payment_status === "Failed"
                          ? "bg-red-50 text-red-700"
                          : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {b.payment_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    {b.booking_status}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openInspector(b)}
                      className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-bold hover:border-[#050505]"
                    >
                      Manage
                    </button>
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
