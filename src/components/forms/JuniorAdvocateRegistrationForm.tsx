"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Loader2, ShieldCheck } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { PrivateFileUploader } from "@/components/forms/PrivateFileUploader";
import { FormSuccessCard } from "@/components/forms/FormSuccessCard";

export function JuniorAdvocateRegistrationForm() {
  const { showToast } = useToast();

  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState("");
  const [collegeUniversity, setCollegeUniversity] = useState("");
  const [qualification, setQualification] = useState("LL.B.");
  const [currentPracticeDetails, setCurrentPracticeDetails] = useState("");
  const [experienceDetails, setExperienceDetails] = useState("");
  const [enrolmentNumber, setEnrolmentNumber] = useState("");
  const [enrolmentYear, setEnrolmentYear] = useState("");
  const [documentPaths, setDocumentPaths] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [regCode, setRegCode] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/registrations/junior-advocate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          mobile,
          email,
          district,
          college_university: collegeUniversity || null,
          qualification,
          current_practice_details: currentPracticeDetails,
          experience_details: experienceDetails || null,
          enrolment_number: enrolmentNumber || null,
          enrolment_year: enrolmentYear ? Number(enrolmentYear) : null,
          document_paths: documentPaths,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Registration failed");
      setRegCode(json.registration.registration_code);
      showToast({
        title: "Junior Advocate Registered",
        description: `Reference ID: ${json.registration.registration_code}`,
        type: "success",
      });
    } catch (err) {
      showToast({
        title: "Submission Error",
        description: err instanceof Error ? err.message : "Could not submit registration.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (regCode) {
    return (
      <FormSuccessCard
        title="Junior Advocate Registration Submitted"
        referenceCode={regCode}
        description="Your Junior Advocate registration and supporting documents have been saved securely for admin review."
        onReset={() => {
          setRegCode(null);
          setDocumentPaths([]);
        }}
        resetLabel="Submit Another Application"
      />
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="animate-fade-in-up space-y-6 rounded-3xl border border-neutral-200 bg-white p-6 shadow-md sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#092B50] text-[#F5BD36]">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#092B50]">
              Junior Advocate Registration Form
            </h2>
            <p className="text-xs text-neutral-600">
              Looking for court formats &amp; drafting references?{" "}
              <Link href="/junior-advocate" className="font-bold text-[#092B50] underline">
                Open Drafting Library
              </Link>
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7FAFF] px-3 py-1 text-xs font-bold text-[#092B50]">
          <ShieldCheck className="h-4 w-4 text-[#F5BD36]" />
          Admin Reviewed
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase text-neutral-700">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Enter full name"
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase text-neutral-700">
            Mobile Number *
          </label>
          <input
            type="tel"
            required
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="10-digit mobile number"
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase text-neutral-700">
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
          <label className="mb-1.5 block text-xs font-bold uppercase text-neutral-700">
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
          <label className="mb-1.5 block text-xs font-bold uppercase text-neutral-700">
            College / University (If Applicable)
          </label>
          <input
            type="text"
            value={collegeUniversity}
            onChange={(e) => setCollegeUniversity(e.target.value)}
            placeholder="Law college / university name"
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase text-neutral-700">
            Qualification *
          </label>
          <input
            type="text"
            required
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            placeholder="e.g. B.A., LL.B. / LL.M."
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase text-neutral-700">
            Experience *
          </label>
          <input
            type="text"
            required
            value={experienceDetails}
            onChange={(e) => setExperienceDetails(e.target.value)}
            placeholder="e.g. 1 Year under Senior Chamber"
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase text-neutral-700">
            Enrolment Number (Optional)
          </label>
          <input
            type="text"
            value={enrolmentNumber}
            onChange={(e) => setEnrolmentNumber(e.target.value)}
            placeholder="If enrolled"
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase text-neutral-700">
            Enrolment Year (Optional)
          </label>
          <input
            type="number"
            min={1980}
            max={new Date().getFullYear()}
            value={enrolmentYear}
            onChange={(e) => setEnrolmentYear(e.target.value)}
            placeholder="e.g. 2024"
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-bold uppercase text-neutral-700">
          Current Practice Details *
        </label>
        <textarea
          rows={3}
          required
          value={currentPracticeDetails}
          onChange={(e) => setCurrentPracticeDetails(e.target.value)}
          placeholder="Specify practising court(s), senior chamber name, or areas of work (Civil, Criminal, High Court, etc.)..."
          className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
        />
      </div>

      <PrivateFileUploader
        label="Supporting Documents (Degree / Enrolment / ID Proof)"
        hint="Uploaded to private encrypted storage"
        bucket="registration-docs"
        folder="junior-advocate"
        accept=".pdf,image/jpeg,image/png,image/webp"
        multiple={true}
        maxFiles={5}
        value={documentPaths}
        onChange={setDocumentPaths}
      />

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#092B50] px-6 py-3.5 text-sm font-bold text-[#F5BD36] transition hover:bg-[#050505] disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting Registration...
          </>
        ) : (
          <>
            Submit Junior Advocate Registration
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
