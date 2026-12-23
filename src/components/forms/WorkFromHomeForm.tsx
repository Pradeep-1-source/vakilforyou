"use client";

import React, { useState } from "react";
import { ArrowRight, Headphones, Laptop, Loader2, Users } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { PrivateFileUploader } from "@/components/forms/PrivateFileUploader";
import { FormSuccessCard } from "@/components/forms/FormSuccessCard";

const ROLES = [
  {
    value: "Telecalling",
    title: "Telecalling & Client Coordination",
    desc: "Assist callers politely in regional languages, capture case queries accurately, and coordinate follow-ups.",
    icon: Headphones,
  },
  {
    value: "Office-Related Assistance",
    title: "Remote Office & Documentation Assistance",
    desc: "Organize client schedules, maintain digital files, and support back-office legal coordination workflows.",
    icon: Laptop,
  },
  {
    value: "Other Remote Opportunity",
    title: "Other Available Work Opportunities",
    desc: "Outreach, multilingual support, or administrative coordination roles supporting VakilforYou operations.",
    icon: Users,
  },
] as const;

export function WorkFromHomeForm() {
  const { showToast } = useToast();
  const [applicantName, setApplicantName] = useState("");
  const [age, setAge] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState("");
  const [roleType, setRoleType] = useState<
    "Telecalling" | "Office-Related Assistance" | "Other Remote Opportunity"
  >("Telecalling");
  const [languagesKnown, setLanguagesKnown] = useState("Tamil, English");
  const [experienceDetails, setExperienceDetails] = useState("");
  const [resumePaths, setResumePaths] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [refCode, setRefCode] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/submissions/work-from-home", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicant_name: applicantName,
          age: age ? Number(age) : null,
          mobile,
          email,
          district,
          role_type: roleType,
          languages_known: languagesKnown || null,
          experience_details: experienceDetails || null,
          resume_path: resumePaths[0] ?? null,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to apply");
      setRefCode(json.application.reference_code);
      showToast({
        title: "Work From Home Application Submitted",
        description: `Reference ID: ${json.application.reference_code}`,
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
      <div className="grid gap-4 md:grid-cols-3">
        {ROLES.map((r) => {
          const Icon = r.icon;
          const active = roleType === r.value;
          return (
            <button
              key={r.value}
              type="button"
              onClick={() => setRoleType(r.value)}
              className={`rounded-2xl border p-6 text-left transition ${
                active
                  ? "border-[#092B50] bg-[#092B50] text-white shadow-lg"
                  : "border-neutral-200 bg-white text-[#050505] hover:border-[#F5BD36]"
              }`}
            >
              <Icon className="h-7 w-7 text-[#F5BD36]" />
              <h3 className="mt-4 font-serif text-lg font-bold">{r.title}</h3>
              <p className={`mt-2 text-xs leading-relaxed ${active ? "text-neutral-200" : "text-neutral-600"}`}>
                {r.desc}
              </p>
            </button>
          );
        })}
      </div>

      {refCode ? (
        <FormSuccessCard
          title="Work From Home Application Submitted"
          referenceCode={refCode}
          description="Your details and resume are stored securely for HR/admin review."
          onReset={() => {
            setRefCode(null);
            setResumePaths([]);
          }}
        />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-6 shadow-md sm:p-8"
        >
          <h2 className="font-serif text-2xl font-bold text-[#092B50]">
            Apply for: {roleType}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                Age
              </label>
              <input
                type="number"
                min={18}
                max={75}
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
                Languages Known
              </label>
              <input
                type="text"
                value={languagesKnown}
                onChange={(e) => setLanguagesKnown(e.target.value)}
                placeholder="e.g. Tamil, English, Hindi"
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
              Experience &amp; Skills Summary
            </label>
            <textarea
              rows={3}
              value={experienceDetails}
              onChange={(e) => setExperienceDetails(e.target.value)}
              placeholder="Prior telecalling, computer, or office assistance experience..."
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
            />
          </div>

          <PrivateFileUploader
            label="Upload Resume / Bio-data (Optional)"
            bucket="registration-docs"
            folder="wfh-resumes"
            accept=".pdf,image/jpeg,image/png"
            multiple={false}
            maxFiles={1}
            value={resumePaths}
            onChange={setResumePaths}
          />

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
                Submit Application
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
