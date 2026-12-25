"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck, CreditCard, Loader2, PhoneCall, ShieldCheck } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { FormSuccessCard } from "@/components/forms/FormSuccessCard";

const LEGAL_TOPICS = [
  "Criminal Matters / Bail / FIR",
  "Property Disputes & Registration",
  "Family Disputes & Divorce",
  "Civil Matters & Recovery",
  "Cheque Bounce (Section 138)",
  "Corporate / NCLT / ROC / GST",
  "High Court / Supreme Court Writ or Appeal",
  "Consumer / Labour / Service Matters",
  "Other Legal Matter",
];

export function TalkToLawyerForm() {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState("");
  const [problemType, setProblemType] = useState(LEGAL_TOPICS[0]);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [refCode, setRefCode] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries/extended", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          district: district || "Not Specified",
          legal_problem: problemType,
          message: description,
          source_type: "talk-to-lawyer",
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Request failed");
      setRefCode(json.referenceCode);
      showToast({
        title: "Callback Request Sent",
        description: `Reference ID: ${json.referenceCode}`,
        type: "success",
      });
    } catch (err) {
      showToast({
        title: "Submission Failed",
        description: err instanceof Error ? err.message : "Could not send request.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (refCode) {
    return (
      <FormSuccessCard
        title="Talk-to-Lawyer Request Submitted"
        referenceCode={refCode}
        description="Our team will contact you shortly regarding your legal problem. For urgent assistance, call or WhatsApp 8122570684."
        onReset={() => {
          setRefCode(null);
          setDescription("");
        }}
      />
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-5">
        <div className="rounded-2xl border border-[#F5BD36]/30 bg-[#092B50] p-7 text-white shadow-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5BD36]/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#F5BD36]">
            <PhoneCall className="h-3.5 w-3.5" />
            Confidential Legal Support
          </span>
          <h2 className="mt-4 font-serif text-3xl font-bold leading-snug">
            Explore Our Site Blueprint &amp; Consult Without Delays
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-neutral-200">
            Select your legal issue and leave your callback details, or choose a specific date and slot on our appointment calendar.
          </p>

          <div className="mt-6 space-y-3 border-t border-white/15 pt-5 text-sm">
            <div className="flex items-center gap-2 text-[#F5BD36]">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Private &amp; confidential handling</span>
            </div>
            <div className="flex items-center gap-2 text-neutral-200">
              <CalendarCheck className="h-4 w-4 shrink-0 text-[#F5BD36]" />
              <span>Direct Helpline: 8122570684</span>
            </div>
          </div>

          <div className="mt-6 grid gap-3">
            <Link
              href="/appointments"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#F5BD36] px-4 py-3 text-sm font-bold text-[#F5BD36] transition hover:bg-[#F5BD36] hover:text-[#050505]"
            >
              <CalendarCheck className="h-4 w-4" />
              Schedule via Appointment Calendar
            </Link>
            <Link
              href="/book"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <CreditCard className="h-4 w-4 text-[#F5BD36]" />
              Paid Consultation Booking (Razorpay)
            </Link>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-md sm:p-8 lg:col-span-7"
      >
        <h3 className="font-serif text-2xl font-bold text-[#092B50]">
          Request a Legal Consultation Callback
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
              Your Full Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter full name"
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
              Mobile Number *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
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
              placeholder="you@example.com"
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
              District / City *
            </label>
            <input
              type="text"
              required
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="e.g. Chennai"
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
            Select Legal Problem *
          </label>
          <select
            value={problemType}
            onChange={(e) => setProblemType(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          >
            {LEGAL_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
            Brief Description of Your Problem *
          </label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Share key facts cleanly..."
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5BD36] px-6 py-3.5 text-sm font-bold text-[#050505] shadow-md transition hover:bg-[#e5ae26] disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending Callback Request...
            </>
          ) : (
            <>
              Request Lawyer Callback
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
