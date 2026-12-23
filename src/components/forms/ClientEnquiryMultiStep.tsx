"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Lock, ShieldCheck } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { PrivateFileUploader } from "@/components/forms/PrivateFileUploader";
import { VoiceMessageInput } from "@/components/forms/VoiceMessageInput";
import { FormSuccessCard } from "@/components/forms/FormSuccessCard";

const PROBLEM_TYPES = [
  "Criminal Matters",
  "Civil Matters",
  "Property Matters",
  "Family Disputes",
  "Divorce Matters",
  "Cheque Matters",
  "Corporate Matters",
  "Service Matters",
  "Contempt Cases",
  "FIR Quashing",
  "Charge Sheet Matters",
  "Appeals",
  "High Court Matters",
  "Supreme Court Matters",
  "Tribunal Matters",
  "NCLT",
  "ROC",
  "GST Registration",
  "Tax Matters",
  "Private Limited Company Registration",
  "Intellectual Property Rights",
  "Patent Filing",
  "Sale Deed Registration",
  "Cyber Crime",
  "Consumer Protection",
  "Labour & Employment",
  "Other Legal Matter",
];

export function ClientEnquiryMultiStep() {
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [submitting, setSubmitting] = useState(false);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  // Step 1: Personal
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  // Step 2: Location
  const [district, setDistrict] = useState("");
  const [taluk, setTaluk] = useState("");
  const [policeStation, setPoliceStation] = useState("");
  const [nearbyCourt, setNearbyCourt] = useState("");
  const [nearbyLandmark, setNearbyLandmark] = useState("");

  // Step 3: Legal Information
  const [legalProblem, setLegalProblem] = useState(PROBLEM_TYPES[0]);
  const [message, setMessage] = useState("");
  const [opponentDistrict, setOpponentDistrict] = useState("");
  const [opponentTaluk, setOpponentTaluk] = useState("");

  // Step 4: Documents, Photos & Voice
  const [documentPaths, setDocumentPaths] = useState<string[]>([]);
  const [photoPaths, setPhotoPaths] = useState<string[]>([]);
  const [voicePath, setVoicePath] = useState<string | null>(null);

  function goNext() {
    if (step === 1) {
      if (!name.trim() || !phone.trim() || !email.trim()) {
        showToast({
          title: "Missing Details",
          description: "Please fill in Name, Mobile Number, and Email Address.",
          type: "error",
        });
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!district.trim()) {
        showToast({
          title: "District Required",
          description: "Please enter your District.",
          type: "error",
        });
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (message.trim().length < 10) {
        showToast({
          title: "Problem Description Required",
          description: "Please enter at least 10 characters describing your legal matter.",
          type: "error",
        });
        return;
      }
      setStep(4);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries/extended", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          age: age ? Number(age) : null,
          phone,
          email,
          district,
          taluk: taluk || null,
          police_station: policeStation || null,
          nearby_court: nearbyCourt || null,
          nearby_landmark: nearbyLandmark || null,
          legal_problem: legalProblem,
          message,
          opponent_district: opponentDistrict || null,
          opponent_taluk: opponentTaluk || null,
          document_paths: documentPaths,
          photo_paths: photoPaths,
          voice_path: voicePath,
          source_type: "looking-for-advocate",
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Submission failed");

      setReferenceCode(json.referenceCode);
      showToast({
        title: "Enquiry Submitted",
        description: `Reference ID: ${json.referenceCode}`,
        type: "success",
      });
    } catch (err) {
      showToast({
        title: "Submission Error",
        description: err instanceof Error ? err.message : "Could not submit enquiry.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (referenceCode) {
    return (
      <FormSuccessCard
        title="Confidential Advocate Enquiry Received"
        referenceCode={referenceCode}
        description="Thank you for trusting VakilforYou. Our legal coordination team will review your district, jurisdiction, and case details confidentially and reach out shortly."
        onReset={() => {
          setReferenceCode(null);
          setStep(1);
          setMessage("");
          setDocumentPaths([]);
          setPhotoPaths([]);
          setVoicePath(null);
        }}
      />
    );
  }

  const steps = [
    { num: 1, label: "Personal Info" },
    { num: 2, label: "Jurisdiction & Location" },
    { num: 3, label: "Legal Details" },
    { num: 4, label: "Evidence & Voice" },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Privacy Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#092B50]/20 bg-[#F7FAFF] p-4 text-xs text-[#092B50]">
        <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#092B50]" />
        <div>
          <p className="font-bold uppercase tracking-wider">Privacy &amp; Confidentiality Assurance</p>
          <p className="mt-1 leading-relaxed text-neutral-700">{t.common.confidentialNotice}</p>
        </div>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {steps.map((s) => {
          const done = step > s.num;
          const active = step === s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => {
                if (s.num < step) setStep(s.num);
              }}
              className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-left text-xs font-bold transition ${
                active
                  ? "border-[#092B50] bg-[#092B50] text-[#F5BD36]"
                  : done
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-neutral-200 bg-white text-neutral-500"
              }`}
            >
              {done ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15 text-[11px]">
                  {s.num}
                </span>
              )}
              <span className="truncate">{s.label}</span>
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8"
      >
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#092B50]">
              Step 1: Personal Information
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                  {t.forms.fullName} *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                  {t.forms.age}
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g. 34"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                  {t.forms.mobile} *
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
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                  {t.forms.email} *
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
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#092B50]">
              Step 2: Location &amp; Jurisdiction Details
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                  {t.forms.district} *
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
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                  {t.forms.taluk}
                </label>
                <input
                  type="text"
                  value={taluk}
                  onChange={(e) => setTaluk(e.target.value)}
                  placeholder="Enter your Taluk"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                  {t.forms.policeStation}
                </label>
                <input
                  type="text"
                  value={policeStation}
                  onChange={(e) => setPoliceStation(e.target.value)}
                  placeholder="Nearest Police Station limit"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                  {t.forms.nearbyCourt}
                </label>
                <input
                  type="text"
                  value={nearbyCourt}
                  onChange={(e) => setNearbyCourt(e.target.value)}
                  placeholder="e.g. Egmore / Saidapet / District Court"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                  {t.forms.nearbyLandmark}
                </label>
                <input
                  type="text"
                  value={nearbyLandmark}
                  onChange={(e) => setNearbyLandmark(e.target.value)}
                  placeholder="Nearby prominent landmark"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#092B50]">
              Step 3: Legal Matter &amp; Opponent Information
            </h2>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                {t.forms.problemType} *
              </label>
              <select
                value={legalProblem}
                onChange={(e) => setLegalProblem(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
              >
                {PROBLEM_TYPES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                {t.forms.problemDescription} *
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe dates, notices/FIR received, or specific assistance required..."
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                  {t.forms.opponentDistrict}
                </label>
                <input
                  type="text"
                  value={opponentDistrict}
                  onChange={(e) => setOpponentDistrict(e.target.value)}
                  placeholder="Opposite party's district"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                  {t.forms.opponentTaluk}
                </label>
                <input
                  type="text"
                  value={opponentTaluk}
                  onChange={(e) => setOpponentTaluk(e.target.value)}
                  placeholder="Opposite party's taluk"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <h2 className="font-serif text-2xl font-bold text-[#092B50]">
              Step 4: Supporting Documents, Photographs &amp; Voice Message
            </h2>

            <PrivateFileUploader
              label={t.forms.uploadDocs}
              hint="FIR copy, Notice, Deed, Agreement, Petition PDF or Image (Max 15 MB)"
              bucket="client-uploads"
              folder="enquiry-docs"
              accept=".pdf,image/jpeg,image/png,image/webp"
              maxFiles={5}
              value={documentPaths}
              onChange={setDocumentPaths}
            />

            <PrivateFileUploader
              label={t.forms.uploadPhotos}
              hint="Property photos, document pages, or supporting images"
              bucket="client-uploads"
              folder="enquiry-photos"
              accept="image/jpeg,image/png,image/webp"
              maxFiles={5}
              value={photoPaths}
              onChange={setPhotoPaths}
            />

            <VoiceMessageInput value={voicePath} onChange={setVoicePath} />
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
              className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-[#050505] hover:border-[#092B50]"
            >
              <ArrowLeft className="h-4 w-4" />
              {t.common.back}
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 text-xs text-neutral-500">
              <ShieldCheck className="h-4 w-4 text-[#092B50]" />
              Zero public exposure of your details
            </div>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-2 rounded-xl bg-[#092B50] px-6 py-3 text-sm font-bold text-[#F5BD36] transition hover:bg-[#050505]"
            >
              {t.common.next}
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F5BD36] px-6 py-3 text-sm font-bold text-[#050505] shadow-md transition hover:bg-[#e5ae26] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t.common.submitting}
                </>
              ) : (
                <>
                  {t.common.submit}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
