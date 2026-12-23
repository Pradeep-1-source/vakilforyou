"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import type { Service } from "@/types/database";

export function ContactEnquiryForm({ services }: { services: Service[] }) {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [legalProblem, setLegalProblem] = useState(
    services[0]?.title ?? "General Legal Consultation"
  );
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          legal_problem: legalProblem,
          message,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        const errText = data.error || "Unable to submit enquiry. Please check your details.";
        setErrorMsg(errText);
        showToast({
          title: "Submission Failed",
          description: errText,
          type: "error",
        });
        return;
      }

      setSubmitted(true);
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
      showToast({
        title: "Enquiry Received",
        description: "Our legal support team will reach out to you shortly.",
        type: "success",
      });
    } catch {
      const errText = "Network error while submitting your enquiry.";
      setErrorMsg(errText);
      showToast({
        title: "Network Error",
        description: errText,
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-[#F5BD36]/40 bg-[#050505] p-8 text-center text-white">
        <CheckCircle2 className="mx-auto h-12 w-12 text-[#F5BD36]" />
        <h3 className="mt-4 font-serif text-2xl font-bold">
          Thank You for Reaching Out
        </h3>
        <p className="mt-2 text-sm text-neutral-300">
          Your enquiry has been securely recorded. A VakilforYou coordinator will
          contact you shortly.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-6 rounded-xl bg-[#F5BD36] px-6 py-2.5 text-sm font-bold text-[#050505] hover:bg-[#e5ae26]"
        >
          Send Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8"
    >
      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700"
          >
            Full Name *
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm text-[#050505] focus:border-[#050505] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-phone"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700"
          >
            Phone Number *
          </label>
          <input
            id="contact-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm text-[#050505] focus:border-[#050505] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700"
          >
            Email Address *
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm text-[#050505] focus:border-[#050505] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-problem"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700"
          >
            Legal Problem *
          </label>
          <select
            id="contact-problem"
            value={legalProblem}
            onChange={(e) => setLegalProblem(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm text-[#050505] focus:border-[#050505] focus:outline-none"
          >
            {services.map((s) => (
              <option key={s.id} value={s.title}>
                {s.title}
              </option>
            ))}
            <option value="General Legal Consultation">
              General Legal Consultation
            </option>
            <option value="Other Legal Matter">Other Legal Matter</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700"
        >
          Message *
        </label>
        <textarea
          id="contact-message"
          rows={4}
          required
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Briefly describe your legal issue and preferred time to connect..."
          className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm text-[#050505] focus:border-[#050505] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#050505] px-6 py-3.5 text-sm font-bold text-[#F5BD36] transition-colors hover:bg-[#1a1a1a] disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting Enquiry...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Submit Enquiry
          </>
        )}
      </button>
    </form>
  );
}
