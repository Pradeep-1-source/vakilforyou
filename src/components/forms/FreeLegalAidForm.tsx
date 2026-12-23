"use client";

import React, { useState } from "react";
import { ArrowRight, HeartHandshake, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { PrivateFileUploader } from "@/components/forms/PrivateFileUploader";
import { FormSuccessCard } from "@/components/forms/FormSuccessCard";

export function FreeLegalAidForm({ eligibilityText }: { eligibilityText?: string | null }) {
  const { showToast } = useToast();
  const [applicantName, setApplicantName] = useState("");
  const [age, setAge] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState("");
  const [annualIncome, setAnnualIncome] = useState("");
  const [legalProblem, setLegalProblem] = useState("");
  const [incomeProofPaths, setIncomeProofPaths] = useState<string[]>([]);
  const [docPaths, setDocPaths] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [refCode, setRefCode] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/submissions/free-legal-aid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicant_name: applicantName,
          age: age ? Number(age) : null,
          mobile,
          email,
          district,
          annual_income: annualIncome || null,
          legal_problem: legalProblem,
          income_proof_path: incomeProofPaths[0] ?? null,
          supporting_doc_paths: docPaths,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Request failed");
      setRefCode(json.request.reference_code);
      showToast({
        title: "Free Legal Aid Request Submitted",
        description: `Reference ID: ${json.request.reference_code}`,
        type: "success",
      });
    } catch (err) {
      showToast({
        title: "Submission Error",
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
          <HeartHandshake className="h-4 w-4" />
          Free Legal Aid Eligibility &amp; Welfare Support
        </span>
        <h2 className="mt-3 font-serif text-2xl font-bold">
          Who Can Request Free Legal Aid?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-neutral-200">
          {eligibilityText ||
            "Free Legal Aid assistance is intended for eligible individuals facing financial hardship, senior citizens, women, persons with disabilities, and deserving cases under legal aid criteria, subject to verification."}
        </p>
      </div>

      {refCode ? (
        <FormSuccessCard
          title="Free Legal Aid Application Received"
          referenceCode={refCode}
          description="Your application and supporting income documents have been stored privately for review by our team and volunteering Free Legal Aid advocates."
          onReset={() => {
            setRefCode(null);
            setIncomeProofPaths([]);
            setDocPaths([]);
            setLegalProblem("");
          }}
        />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-6 shadow-md sm:p-8"
        >
          <h3 className="font-serif text-2xl font-bold text-[#092B50]">
            Free Legal Aid Request Form
          </h3>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Applicant Name *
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
                Age
              </label>
              <input
                type="number"
                min={1}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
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
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                District *
              </label>
              <input
                type="text"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Annual Household Income
              </label>
              <input
                type="text"
                value={annualIncome}
                onChange={(e) => setAnnualIncome(e.target.value)}
                placeholder="e.g. Below Rs. 1,00,000"
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
              Legal Problem Description *
            </label>
            <textarea
              rows={4}
              required
              value={legalProblem}
              onChange={(e) => setLegalProblem(e.target.value)}
              placeholder="Explain your legal concern and assistance needed..."
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <PrivateFileUploader
              label="Income Proof Upload (PDF / Image)"
              hint="Income certificate, ration card, or supporting proof"
              bucket="client-uploads"
              folder="free-legal-aid-income"
              accept=".pdf,image/jpeg,image/png,image/webp"
              multiple={false}
              maxFiles={1}
              value={incomeProofPaths}
              onChange={setIncomeProofPaths}
            />
            <PrivateFileUploader
              label="Case Documents (Optional)"
              bucket="client-uploads"
              folder="free-legal-aid-docs"
              accept=".pdf,image/jpeg,image/png,image/webp"
              multiple={true}
              maxFiles={4}
              value={docPaths}
              onChange={setDocPaths}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#092B50] px-6 py-3.5 text-sm font-bold text-[#F5BD36] transition hover:bg-[#050505] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting Application...
              </>
            ) : (
              <>
                Submit Free Legal Aid Request
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
