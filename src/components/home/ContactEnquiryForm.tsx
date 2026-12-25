"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { PrivateFileUploader } from "@/components/forms/PrivateFileUploader";
import { VoiceMessageInput } from "@/components/forms/VoiceMessageInput";
import type { Service } from "@/types/database";

export function ContactEnquiryForm({ services }: { services: Service[] }) {
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [legalProblem, setLegalProblem] = useState(
    services[0]?.title ?? "General Legal Consultation"
  );
  const [message, setMessage] = useState("");
  const [documentPaths, setDocumentPaths] = useState<string[]>([]);
  const [voicePath, setVoicePath] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState<{
    enquiryCode: string;
    emailSent: boolean;
    emailNote?: string;
  } | null>(null);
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
          document_paths: documentPaths,
          voice_path: voicePath,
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

      const emailSent = Boolean(data.emailStatus?.userEmailSent);
      const emailNote =
        !emailSent && data.emailStatus?.error ? String(data.emailStatus.error) : undefined;

      setSubmittedInfo({
        enquiryCode: data.enquiryCode || "SAVED",
        emailSent,
        emailNote,
      });
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
      setDocumentPaths([]);
      setVoicePath(null);
      showToast({
        title: "Enquiry Received",
        description: `Reference ID: ${data.enquiryCode || "Recorded"}`,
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

  if (submittedInfo) {
    return (
      <div className="rounded-2xl border border-[#F5BD36]/40 bg-[#050505] p-8 text-center text-white">
        <CheckCircle2 className="mx-auto h-12 w-12 text-[#F5BD36]" />
        <h3 className="mt-4 font-serif text-2xl font-bold">
          {t.common.successTitle}
        </h3>
        <p className="mt-2 font-mono text-sm font-bold text-[#F5BD36]">
          {t.common.referenceId}: {submittedInfo.enquiryCode}
        </p>
        <p className="mt-2 text-sm text-neutral-300">
          Your enquiry and any uploaded evidence/voice recordings have been securely recorded.
        </p>
        {submittedInfo.emailSent ? (
          <p className="mt-2 text-xs text-emerald-400">
            Acknowledgement email sent to your email address.
          </p>
        ) : (
          submittedInfo.emailNote && (
            <p className="mt-2 text-xs text-amber-300">
              Note: {submittedInfo.emailNote}
            </p>
          )
        )}
        <button
          type="button"
          onClick={() => setSubmittedInfo(null)}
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
            {t.forms.fullName} *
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
            {t.forms.mobile} *
          </label>
          <input
            id="contact-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile number"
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
            {t.forms.email} *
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
            {t.forms.problemType} *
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
          {t.forms.problemDescription} *
        </label>
        <textarea
          id="contact-message"
          rows={3}
          required
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Briefly describe your legal issue..."
          className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm text-[#050505] focus:border-[#050505] focus:outline-none"
        />
      </div>

      {/* Evidence Upload + Voice Recording/Upload */}
      <PrivateFileUploader
        label={t.forms.uploadDocs}
        hint="FIR, Notice, Deed, Photo evidence (PDF, JPG, PNG, WebP — Max 20 MB)"
        bucket="client-uploads"
        folder="home-evidence"
        accept=".pdf,image/jpeg,image/png,image/webp"
        multiple={true}
        maxFiles={5}
        value={documentPaths}
        onChange={setDocumentPaths}
      />

      <VoiceMessageInput
        value={voicePath}
        onChange={setVoicePath}
        label={t.forms.voiceMessage}
      />

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#050505] px-6 py-3.5 text-sm font-bold text-[#F5BD36] transition-colors hover:bg-[#1a1a1a] disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {t.common.submitting}
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            {t.common.submit}
          </>
        )}
      </button>
    </form>
  );
}
