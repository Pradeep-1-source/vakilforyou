"use client";

import React, { useState } from "react";
import { ArrowRight, FileCheck2, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { PrivateFileUploader } from "@/components/forms/PrivateFileUploader";
import { FormSuccessCard } from "@/components/forms/FormSuccessCard";

export function LegalOpinionForm() {
  const { showToast } = useToast();
  const [applicantName, setApplicantName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [propertyLocation, setPropertyLocation] = useState("");
  const [documentNumber, setDocumentNumber] = useState("");
  const [surveyNumber, setSurveyNumber] = useState("");
  const [pattaNumber, setPattaNumber] = useState("");
  const [ecNumber, setEcNumber] = useState("");
  const [propertyDetails, setPropertyDetails] = useState("");
  const [docPaths, setDocPaths] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [refCode, setRefCode] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/submissions/legal-opinion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicant_name: applicantName,
          mobile,
          email,
          property_location: propertyLocation,
          document_number: documentNumber || null,
          survey_number: surveyNumber || null,
          patta_number: pattaNumber || null,
          ec_number: ecNumber || null,
          property_details: propertyDetails,
          document_paths: docPaths,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Request failed");
      setRefCode(json.request.reference_code);
      showToast({
        title: "Property Opinion Request Submitted",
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

  if (refCode) {
    return (
      <FormSuccessCard
        title="Property Legal Opinion Request Received"
        referenceCode={refCode}
        description="Your Document, Survey, Patta, EC details and uploaded property deeds are securely saved for review."
        onReset={() => {
          setRefCode(null);
          setDocPaths([]);
        }}
      />
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-6 shadow-md sm:p-8"
    >
      <div className="flex items-center gap-2 border-b border-neutral-200 pb-4">
        <FileCheck2 className="h-6 w-6 text-[#092B50]" />
        <h2 className="font-serif text-2xl font-bold text-[#092B50]">
          Property Legal Opinion Request Form
        </h2>
      </div>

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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 lg:col-span-1">
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
            Property Location (District / SRO) *
          </label>
          <input
            type="text"
            required
            value={propertyLocation}
            onChange={(e) => setPropertyLocation(e.target.value)}
            placeholder="Village, Taluk, District, SRO"
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
            Document Number
          </label>
          <input
            type="text"
            value={documentNumber}
            onChange={(e) => setDocumentNumber(e.target.value)}
            placeholder="Sale / Settlement Deed No."
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
            Survey Number
          </label>
          <input
            type="text"
            value={surveyNumber}
            onChange={(e) => setSurveyNumber(e.target.value)}
            placeholder="S.F. No. / T.S. No."
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
            Patta Number
          </label>
          <input
            type="text"
            value={pattaNumber}
            onChange={(e) => setPattaNumber(e.target.value)}
            placeholder="Patta / Chitta No."
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
            EC Number
          </label>
          <input
            type="text"
            value={ecNumber}
            onChange={(e) => setEcNumber(e.target.value)}
            placeholder="Encumbrance Certificate No."
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
          Property Details &amp; Questions *
        </label>
        <textarea
          rows={4}
          required
          value={propertyDetails}
          onChange={(e) => setPropertyDetails(e.target.value)}
          placeholder="Describe extent, parent deeds, boundaries, or whether buying/loan/partition scrutiny is needed..."
          className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
        />
      </div>

      <PrivateFileUploader
        label="Upload Supporting Property Documents (Sale Deed, Patta, EC, FMB)"
        hint="PDF or Image scans stored privately"
        bucket="client-uploads"
        folder="legal-opinion"
        accept=".pdf,image/jpeg,image/png,image/webp"
        multiple={true}
        maxFiles={8}
        value={docPaths}
        onChange={setDocPaths}
      />

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#092B50] px-6 py-3.5 text-sm font-bold text-[#F5BD36] transition hover:bg-[#050505] disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting Opinion Request...
          </>
        ) : (
          <>
            Request Property Legal Opinion
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
