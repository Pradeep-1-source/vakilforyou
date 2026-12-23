"use client";

import React, { useState } from "react";
import { ArrowRight, GraduationCap, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { PrivateFileUploader } from "@/components/forms/PrivateFileUploader";
import { FormSuccessCard } from "@/components/forms/FormSuccessCard";

const STUDENT_OPTIONS = [
  "Looking for Internship",
  "Interested in Advocate Office Internship",
  "Interested in Judge Chamber Internship",
  "Need Enrolment Assistance",
];

export function LawStudentForm() {
  const { showToast } = useToast();
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("21");
  const [gender, setGender] = useState<"Male" | "Female" | "Other">("Male");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [course, setCourse] = useState<"3 Years LL.B." | "5 Years Integrated LL.B.">(
    "5 Years Integrated LL.B."
  );
  const [currentYear, setCurrentYear] = useState("3rd Year");
  const [percentage, setPercentage] = useState("");
  const [nativeDistrict, setNativeDistrict] = useState("");
  const [internshipInterests, setInternshipInterests] = useState<string[]>([
    "Looking for Internship",
  ]);
  const [careerInterest, setCareerInterest] = useState("");
  const [resumePaths, setResumePaths] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [regCode, setRegCode] = useState<string | null>(null);

  function toggleOption(opt: string) {
    setInternshipInterests((prev) =>
      prev.includes(opt) ? prev.filter((i) => i !== opt) : [...prev, opt]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (internshipInterests.length === 0) {
      showToast({
        title: "Select Internship Option",
        description: "Please choose at least one internship or enrolment assistance option.",
        type: "error",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/registrations/law-student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          age: Number(age),
          gender,
          mobile,
          email,
          college_name: collegeName,
          course,
          current_year: currentYear,
          percentage: percentage ? Number(percentage) : null,
          native_district: nativeDistrict,
          internship_interests: internshipInterests,
          career_interest: careerInterest || null,
          resume_path: resumePaths[0] ?? null,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Registration failed");
      setRegCode(json.registration.registration_code);
      showToast({
        title: "Application Submitted",
        description: `Reference ID: ${json.registration.registration_code}`,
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

  if (regCode) {
    return (
      <FormSuccessCard
        title="Law Student Registration Submitted"
        referenceCode={regCode}
        description="Your internship / Bar Council enrolment assistance application has been saved securely."
        onReset={() => {
          setRegCode(null);
          setResumePaths([]);
        }}
      />
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-neutral-200 bg-white p-6 shadow-md sm:p-8"
    >
      <div className="flex items-center gap-2 border-b border-neutral-200 pb-4">
        <GraduationCap className="h-6 w-6 text-[#092B50]" />
        <h2 className="font-serif text-2xl font-bold text-[#092B50]">
          Law Student Internship &amp; Enrolment Assistance Form
        </h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
            Student Name *
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
            Age *
          </label>
          <input
            type="number"
            required
            min={16}
            max={70}
            value={age}
            onChange={(e) => setAge(e.target.value)}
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
            Native District *
          </label>
          <input
            type="text"
            required
            value={nativeDistrict}
            onChange={(e) => setNativeDistrict(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
            Law College Name *
          </label>
          <input
            type="text"
            required
            value={collegeName}
            onChange={(e) => setCollegeName(e.target.value)}
            placeholder="e.g. School of Excellence in Law / Government Law College"
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
            Course *
          </label>
          <select
            value={course}
            onChange={(e) =>
              setCourse(e.target.value as "3 Years LL.B." | "5 Years Integrated LL.B.")
            }
            className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          >
            <option value="3 Years LL.B.">3 Years LL.B.</option>
            <option value="5 Years Integrated LL.B.">5 Years Integrated LL.B.</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
            Current Academic Year *
          </label>
          <input
            type="text"
            required
            value={currentYear}
            onChange={(e) => setCurrentYear(e.target.value)}
            placeholder="e.g. 4th Year / Final Semester"
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
            Current Aggregate Percentage (%)
          </label>
          <input
            type="number"
            step="0.01"
            min={0}
            max={100}
            value={percentage}
            onChange={(e) => setPercentage(e.target.value)}
            placeholder="e.g. 74.5"
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
            Career Interest
          </label>
          <input
            type="text"
            value={careerInterest}
            onChange={(e) => setCareerInterest(e.target.value)}
            placeholder="Litigation / Judiciary / Corporate"
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
          />
        </div>
      </div>

      <div>
        <label className="mb-2 block text-xs font-bold uppercase text-neutral-700">
          Internship &amp; Enrolment Assistance Options *
        </label>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {STUDENT_OPTIONS.map((opt) => {
            const active = internshipInterests.includes(opt);
            return (
              <label
                key={opt}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm font-medium transition ${
                  active
                    ? "border-[#092B50] bg-[#F7FAFF] text-[#092B50]"
                    : "border-neutral-200 bg-white text-neutral-700"
                }`}
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => toggleOption(opt)}
                  className="h-4 w-4 accent-[#092B50]"
                />
                <span>{opt}</span>
              </label>
            );
          })}
        </div>
      </div>

      <PrivateFileUploader
        label="Upload Resume (PDF)"
        hint="Uploaded to private storage accessible only to authorized VakilforYou reviewers"
        bucket="registration-docs"
        folder="student-resumes"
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
            Submitting Student Application...
          </>
        ) : (
          <>
            Submit Law Student Registration
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
