"use client";

import React, { useState } from "react";
import { ArrowRight, FileWarning, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { PrivateFileUploader } from "@/components/forms/PrivateFileUploader";
import { FormSuccessCard } from "@/components/forms/FormSuccessCard";

export function LegalNoticeForm({ aidNote }: { aidNote?: string | null }) {
  const { showToast } = useToast();
  const [applicantName, setApplicantName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [legalProblem, setLegalProblem] = useState("");
  const [oppositeParty, setOppositeParty] = useState("");
  const [isSponsored, setIsSponsored] = useState(false);
  const [docPaths, setDocPaths] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [refCode, setRefCode] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/submissions/legal-notice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicant_name: applicantName,
          mobile,
          email,
          legal_problem: legalProblem,
          opposite_party_details: oppositeParty,
          is_sponsored_aid_request: isSponsored,
          document_paths: docPaths,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Request failed");
      setRefCode(json.request.reference_code);
      showToast({
        title: "Legal Notice Request Submitted",
        description: `Reference ID: ${json.request.reference_code}`,
        type: "success",
      });
    } catch (err) {
      showToast({
        title: "Submission Failed",
        description: err instanceof Error ? err.message : "Could not submit.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-[#F5BD36]/40 bg-[#092B50] p-6 text-white shadow-md sm:p-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#F5BD36]/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#F5BD36]">
          <FileWarning className="h-4 w-4" />
          Sponsored Free Legal Notice Information
        </span>
        <p className="mt-3 text-sm leading-relaxed text-neutral-200">
          {aidNote ||
            "Sponsored free legal notice assistance may be available for eligible applicants subject to document verification and applicable terms."}
        </p>
      </div>

      {refCode ? (
        <FormSuccessCard
          title="Legal Notice Request Received"
          referenceCode={refCode}
          description="Our team will review your dispute and opposite party details alongside your uploaded supporting documents."
          onReset={() => {
            setRefCode(null);
            setDocPaths([]);
            setLegalProblem("");
            setOppositeParty("");
          }}
        />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-6 shadow-md sm:p-8"
        >
          <h2 className="font-serif text-2xl font-bold text-[#092B50]">
            Submit Legal Notice Request
          </h2>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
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
              Legal Problem / Notice Subject *
            </label>
            <textarea
              rows={4}
              required
              value={legalProblem}
              onChange={(e) => setLegalProblem(e.target.value)}
              placeholder="Describe facts, dates, amounts, and relief sought..."
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
              Opposite Party Details (Name, Address, Contact if known) *
            </label>
            <textarea
              rows={3}
              required
              value={oppositeParty}
              onChange={(e) => setOppositeParty(e.target.value)}
              placeholder="Full name / company name and postal address for serving notice..."
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
            />
          </div>

          <PrivateFileUploader
            label="Supporting Documents"
            hint="Agreements, bounced cheque/memo, receipts, invoices, or prior correspondence"
            bucket="client-uploads"
            folder="legal-notice"
            accept=".pdf,image/jpeg,image/png,image/webp"
            multiple={true}
            maxFiles={5}
            value={docPaths}
            onChange={setDocPaths}
          />

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#F5BD36]/50 bg-[#FFFDF5] p-4">
            <input
              type="checkbox"
              checked={isSponsored}
              onChange={(e) => setIsSponsored(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#092B50]"
            />
            <span className="text-sm font-semibold text-[#092B50]">
              Apply under Sponsored Free Legal Notice Assistance (subject to eligibility &amp; terms).
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#092B50] px-6 py-3.5 text-sm font-bold text-[#F5BD36] transition hover:bg-[#050505] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting Request...
              </>
            ) : (
              <>
                Submit Legal Notice Request
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
