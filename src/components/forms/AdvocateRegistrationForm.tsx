"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, Search, ShieldCheck } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { PrivateFileUploader } from "@/components/forms/PrivateFileUploader";
import { FormSuccessCard } from "@/components/forms/FormSuccessCard";

export function AdvocateRegistrationForm() {
  const { showToast } = useToast();

  // Registration State
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState<"Male" | "Female" | "Other">("Male");
  const [district, setDistrict] = useState("");
  const [practiceLocation, setPracticeLocation] = useState("");
  const [enrolmentNumber, setEnrolmentNumber] = useState("");
  const [enrolmentYear, setEnrolmentYear] = useState("2020");
  const [specialization, setSpecialization] = useState("");
  const [yearsOfPractice, setYearsOfPractice] = useState("4");
  const [practisingCourt, setPractisingCourt] = useState("");
  const [freeLegalAidInterest, setFreeLegalAidInterest] = useState(false);
  const [photoPaths, setPhotoPaths] = useState<string[]>([]);
  const [documentPaths, setDocumentPaths] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [registrationCode, setRegistrationCode] = useState<string | null>(null);

  // Status Tracker State
  const [trackCode, setTrackCode] = useState("");
  const [trackContact, setTrackContact] = useState("");
  const [tracking, setTracking] = useState(false);
  const [trackResult, setTrackResult] = useState<{
    registration_code: string;
    full_name: string;
    status: string;
    enrolment_number: string;
    admin_remarks: string | null;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/registrations/advocate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          mobile,
          email,
          gender,
          district,
          practice_location: practiceLocation,
          enrolment_number: enrolmentNumber,
          enrolment_year: Number(enrolmentYear),
          specialization,
          years_of_practice: Number(yearsOfPractice),
          practising_court: practisingCourt,
          free_legal_aid_interest: freeLegalAidInterest,
          photo_path: photoPaths[0] ?? null,
          document_paths: documentPaths,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Registration failed");
      setRegistrationCode(json.registration.registration_code);
      showToast({
        title: "Application Submitted",
        description: `Reference ID: ${json.registration.registration_code}`,
        type: "success",
      });
    } catch (err) {
      showToast({
        title: "Submission Error",
        description: err instanceof Error ? err.message : "Failed to register",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    setTracking(true);
    setTrackResult(null);
    try {
      const res = await fetch(
        `/api/registrations/advocate/status?code=${encodeURIComponent(trackCode)}&contact=${encodeURIComponent(trackContact)}`
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Not found");
      setTrackResult(json.registration);
    } catch (err) {
      showToast({
        title: "Lookup Error",
        description: err instanceof Error ? err.message : "Unable to locate application",
        type: "error",
      });
    } finally {
      setTracking(false);
    }
  }

  return (
    <div className="space-y-10">
      {registrationCode ? (
        <FormSuccessCard
          title="Advocate Registration Submitted for Verification"
          referenceCode={registrationCode}
          description="Only verified and approved advocates are listed in the Associates directory. Save your Reference ID above to track your approval status below."
          onReset={() => {
            setRegistrationCode(null);
            setPhotoPaths([]);
            setDocumentPaths([]);
          }}
          resetLabel="Register Another Advocate"
        />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-neutral-200 bg-white p-6 shadow-md sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#092B50]">
                Advocate Empanelment Application
              </h2>
              <p className="mt-1 text-xs text-neutral-600">
                All Bar Council credentials and documents are verified privately by Admin before listing.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7FAFF] px-3 py-1 text-xs font-bold text-[#092B50]">
              <ShieldCheck className="h-4 w-4 text-[#F5BD36]" />
              Verification Required
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Adv. Full Name"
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
                placeholder="10-digit mobile"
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
                placeholder="advocate@example.com"
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Gender *
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as "Male" | "Female" | "Other")}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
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
                placeholder="e.g. Chennai"
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Current Practice Location *
              </label>
              <input
                type="text"
                required
                value={practiceLocation}
                onChange={(e) => setPracticeLocation(e.target.value)}
                placeholder="City / Court Complex"
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Bar Council Enrolment Number *
              </label>
              <input
                type="text"
                required
                value={enrolmentNumber}
                onChange={(e) => setEnrolmentNumber(e.target.value)}
                placeholder="e.g. MS/1234/2018"
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Enrolment Year *
              </label>
              <input
                type="number"
                required
                min={1950}
                max={new Date().getFullYear()}
                value={enrolmentYear}
                onChange={(e) => setEnrolmentYear(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Years of Practice *
              </label>
              <input
                type="number"
                required
                min={0}
                max={75}
                value={yearsOfPractice}
                onChange={(e) => setYearsOfPractice(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-2">
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Area of Specialization *
              </label>
              <input
                type="text"
                required
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                placeholder="e.g. Criminal Law, Property Disputes, High Court Writs, Family Law"
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Currently Practising Court *
              </label>
              <input
                type="text"
                required
                value={practisingCourt}
                onChange={(e) => setPractisingCourt(e.target.value)}
                placeholder="e.g. Madras High Court / District Court"
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
              />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <PrivateFileUploader
              label="Profile Photograph"
              hint="JPG, PNG or WebP portrait (stored privately until approved)"
              bucket="registration-docs"
              folder="advocate-photos"
              accept="image/jpeg,image/png,image/webp"
              multiple={false}
              maxFiles={1}
              value={photoPaths}
              onChange={setPhotoPaths}
            />

            <PrivateFileUploader
              label="Supporting Credentials (Enrolment Certificate / ID)"
              hint="PDF or clear image of Bar Council ID / Enrolment Certificate"
              bucket="registration-docs"
              folder="advocate-docs"
              accept=".pdf,image/jpeg,image/png,image/webp"
              multiple={true}
              maxFiles={4}
              value={documentPaths}
              onChange={setDocumentPaths}
            />
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#F5BD36]/50 bg-[#FFFDF5] p-4">
            <input
              type="checkbox"
              checked={freeLegalAidInterest}
              onChange={(e) => setFreeLegalAidInterest(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#092B50]"
            />
            <span className="text-sm font-semibold text-[#092B50]">
              I am interested in providing Free Legal Aid to people who need assistance.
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
                Submitting Application...
              </>
            ) : (
              <>
                Submit Advocate Registration
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      )}

      {/* Status Tracker */}
      <div className="rounded-2xl border border-[#092B50]/20 bg-white p-6 shadow-sm sm:p-8">
        <h3 className="font-serif text-xl font-bold text-[#092B50]">
          Track Existing Advocate Application Status
        </h3>
        <p className="mt-1 text-xs text-neutral-600">
          Enter your Registration Reference ID (e.g. ADV-261219-XXXX) and registered Mobile/Email.
        </p>

        <form onSubmit={handleTrack} className="mt-4 grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={trackCode}
            onChange={(e) => setTrackCode(e.target.value)}
            placeholder="Reference ID (ADV-...)"
            className="rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
          <input
            type="text"
            required
            value={trackContact}
            onChange={(e) => setTrackContact(e.target.value)}
            placeholder="Registered Mobile or Email"
            className="rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
          <button
            type="submit"
            disabled={tracking}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F5BD36] px-5 py-2.5 text-sm font-bold text-[#050505] hover:bg-[#e5ae26] disabled:opacity-60"
          >
            {tracking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Check Status
          </button>
        </form>

        {trackResult && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-[#F7FAFF] p-4">
            <div>
              <p className="text-sm font-bold text-[#092B50]">{trackResult.full_name}</p>
              <p className="text-xs text-neutral-600">
                Code: {trackResult.registration_code} • Enrolment: {trackResult.enrolment_number}
              </p>
              {trackResult.admin_remarks && (
                <p className="mt-1 text-xs text-neutral-700">
                  Remarks: {trackResult.admin_remarks}
                </p>
              )}
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${
                trackResult.status === "Approved"
                  ? "bg-emerald-100 text-emerald-800"
                  : trackResult.status === "Rejected"
                  ? "bg-red-100 text-red-800"
                  : "bg-amber-100 text-amber-900"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {trackResult.status}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
