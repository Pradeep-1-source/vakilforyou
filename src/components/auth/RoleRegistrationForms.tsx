"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";
import { PrivateFileUploader } from "@/components/forms/PrivateFileUploader";
import { VoiceMessageInput } from "@/components/forms/VoiceMessageInput";
import type { PublicAccountType } from "@/lib/role-routing";

const PROBLEM_TYPES = [
  "Criminal Law / FIR / Bail",
  "Civil Law / Recovery / Injunction",
  "Property Disputes / Land / Registration",
  "Family Disputes / Divorce / Custody",
  "Cheque Bounce (Section 138)",
  "Cyber Crime / Online Fraud",
  "Corporate / Business / GST / Tax",
  "Consumer Protection / Labour Law",
  "Other Legal Matter",
];

const STUDENT_INTERNSHIP_INTERESTS = [
  "Court Observation & Research",
  "Drafting & Pleading Skills",
  "Bar Council Enrolment Guidance",
  "Litigation Mentorship",
  "Corporate Legal Research",
];

interface RoleRegistrationFormsProps {
  accountType: PublicAccountType;
  configured: boolean;
  onBackToSelection: () => void;
  onGoToLogin: () => void;
}

export function RoleRegistrationForms({
  accountType,
  configured,
  onBackToSelection,
  onGoToLogin,
}: RoleRegistrationFormsProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const maxStep = accountType === "client" ? 3 : 2;
  const [step, setStep] = useState(1);
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Shared credentials & personal fields
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [age, setAge] = useState("25");
  const [gender, setGender] = useState<"Male" | "Female" | "Other">("Male");
  const [district, setDistrict] = useState("");

  // A. Looking for an Advocate (Client)
  const [taluk, setTaluk] = useState("");
  const [nearbyLandmark, setNearbyLandmark] = useState("");
  const [policeStation, setPoliceStation] = useState("");
  const [nearbyCourt, setNearbyCourt] = useState("");
  const [legalProblemType, setLegalProblemType] = useState(PROBLEM_TYPES[0]);
  const [opponentDistrict, setOpponentDistrict] = useState("");
  const [opponentTaluk, setOpponentTaluk] = useState("");
  const [problemDesc, setProblemDesc] = useState("");
  const [clientDocs, setClientDocs] = useState<string[]>([]);
  const [clientVoice, setClientVoice] = useState<string | null>(null);

  // B. Advocate
  const [enrolmentNumber, setEnrolmentNumber] = useState("");
  const [enrolmentYear, setEnrolmentYear] = useState("2019");
  const [specialization, setSpecialization] = useState("");
  const [yearsOfPractice, setYearsOfPractice] = useState("5");
  const [advocatePhoto, setAdvocatePhoto] = useState<string[]>([]);
  const [advocateDocs, setAdvocateDocs] = useState<string[]>([]);
  const [freeLegalAidInterest, setFreeLegalAidInterest] = useState(false);

  // C. Junior Advocate
  const [jrPracticeAt, setJrPracticeAt] = useState("");
  const [jrCourtName, setJrCourtName] = useState("");
  const [jrPracticeMode, setJrPracticeMode] = useState<
    "Senior Advocate Office" | "Law Firm / Chamber" | "Individual Practice"
  >("Senior Advocate Office");
  const [jrNativePlace, setJrNativePlace] = useState("");

  // D. Law Student
  const [collegeName, setCollegeName] = useState("");
  const [currentYear, setCurrentYear] = useState("3rd Year");
  const [courseType, setCourseType] = useState<
    "3-Year LLB" | "5-Year LLB" | "LLM" | "Other"
  >("5-Year LLB");
  const [percentage, setPercentage] = useState("");
  const [nativeDistrict, setNativeDistrict] = useState("");
  const [internshipInterests, setInternshipInterests] = useState<string[]>([
    STUDENT_INTERNSHIP_INTERESTS[0],
  ]);
  const [preferredInternshipType, setPreferredInternshipType] = useState<
    "Advocate Office" | "Senior Advocate Office" | "Judge Chamber" | "Other"
  >("Advocate Office");
  const [studentResume, setStudentResume] = useState<string[]>([]);
  const [studentAdditionalDetails, setStudentAdditionalDetails] = useState("");

  const meta = {
    client: {
      title: "Looking for an Advocate — Client Registration",
      desc: "Create your confidential client account and share your legal matter.",
    },
    advocate: {
      title: "Advocate Registration",
      desc: "Empanel with VakilforYou and submit your Bar Council credentials for review.",
    },
    junior_advocate: {
      title: "Junior Advocate Registration",
      desc: "Access court drafting formats, bail/suit templates, and learning resources.",
    },
    law_student: {
      title: "Law Student Registration",
      desc: "Apply for Advocate Office / Judge Chamber internships and enrolment assistance.",
    },
  }[accountType];

  function toggleStudentInterest(label: string) {
    setInternshipInterests((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]
    );
  }

  function handleNextStep() {
    setErrorMsg(null);
    if (step === 1) {
      if (fullName.trim().length < 2) {
        setErrorMsg("Please enter your full name.");
        return;
      }
      if (mobile.replace(/\D/g, "").length < 8) {
        setErrorMsg("Please enter a valid mobile number.");
        return;
      }
      if (!email.includes("@")) {
        setErrorMsg("Please enter a valid email address.");
        return;
      }
      if (password.length < 6) {
        setErrorMsg("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg("Passwords do not match.");
        return;
      }
    } else if (step === 2 && accountType === "client") {
      if (!district.trim() || !taluk.trim()) {
        setErrorMsg("District and Taluk are required.");
        return;
      }
    }
    setStep((s) => Math.min(maxStep, s + 1));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!configured) {
      setErrorMsg(
        "Supabase environment variables are missing. Configure NEXT_PUBLIC_SUPABASE_URL and keys in .env.local."
      );
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);

    try {
      let payload: Record<string, unknown> = {};

      if (accountType === "client") {
        payload = {
          accountType: "client",
          full_name: fullName,
          age: Number(age),
          mobile,
          email,
          password,
          district,
          taluk,
          nearby_landmark: nearbyLandmark || null,
          police_station: policeStation || null,
          nearby_court: nearbyCourt || null,
          legal_problem_type: legalProblemType,
          opponent_district: opponentDistrict || null,
          opponent_taluk: opponentTaluk || null,
          problem_description: problemDesc,
          document_paths: clientDocs,
          voice_path: clientVoice,
        };
      } else if (accountType === "advocate") {
        payload = {
          accountType: "advocate",
          full_name: fullName,
          mobile,
          email,
          password,
          district,
          enrolment_number: enrolmentNumber,
          enrolment_year: Number(enrolmentYear),
          gender,
          specialization,
          years_of_practice: Number(yearsOfPractice),
          photo_path: advocatePhoto[0] ?? null,
          document_paths: advocateDocs,
          free_legal_aid_interest: freeLegalAidInterest,
        };
      } else if (accountType === "junior_advocate") {
        payload = {
          accountType: "junior_advocate",
          full_name: fullName,
          age: Number(age),
          gender,
          email,
          mobile,
          password,
          enrolment_number: enrolmentNumber,
          enrolment_year: Number(enrolmentYear),
          currently_practising_at: jrPracticeAt,
          court_name: jrCourtName,
          office_or_individual: jrPracticeMode,
          native_place: jrNativePlace,
          district,
        };
      } else {
        payload = {
          accountType: "law_student",
          full_name: fullName,
          age: Number(age),
          gender,
          mobile,
          email,
          password,
          college_name: collegeName,
          current_year: currentYear,
          course: courseType,
          percentage: percentage ? Number(percentage) : null,
          native_district: nativeDistrict,
          internship_interests: internshipInterests,
          preferred_internship_type: preferredInternshipType,
          resume_path: studentResume[0] ?? null,
          additional_details: studentAdditionalDetails || null,
        };
      }

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (!res.ok) {
        setErrorMsg(json.error || "Registration failed.");
        setSubmitting(false);
        return;
      }

      // Auto sign in with created credentials so user enters role dashboard immediately
      const supabase = createSupabaseBrowserClient();
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      showToast({
        title: "Account Created",
        description: `Reference ID: ${json.referenceCode}`,
        type: "success",
      });

      if (signInErr) {
        onGoToLogin();
        return;
      }

      router.push(json.redirectTo || "/dashboard");
      router.refresh();
    } catch {
      setErrorMsg("Network error submitting registration. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="animate-fade-in-up w-full max-w-3xl overflow-hidden rounded-3xl border border-[#F5BD36]/40 bg-white shadow-2xl">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#050505] via-[#092B50] to-[#050505] px-6 py-6 text-white sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToSelection}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-neutral-200 transition hover:border-[#F5BD36] hover:text-[#F5BD36]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Change Account Type
          </button>
          <span className="rounded-full bg-[#F5BD36] px-3 py-1 text-[11px] font-extrabold text-[#050505]">
            Step {step} of {maxStep}
          </span>
        </div>

        <h1 className="mt-4 font-serif text-2xl font-bold sm:text-3xl">
          {meta.title}
        </h1>
        <p className="mt-1 text-xs text-neutral-300 sm:text-sm">{meta.desc}</p>

        {/* Progress Bar */}
        <div className="mt-4 grid gap-2" style={{ gridTemplateColumns: `repeat(${maxStep}, 1fr)` }}>
          {Array.from({ length: maxStep }).map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all ${
                idx + 1 <= step ? "bg-[#F5BD36]" : "bg-white/20"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Form Body */}
      <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8">
        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {errorMsg}
          </div>
        )}

        {/* STEP 1: Common Account Credentials + Basic Personal Info */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#092B50]">
              Account &amp; Personal Details
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>

              {accountType !== "advocate" && (
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                    Age *
                  </label>
                  <input
                    type="number"
                    required
                    min={16}
                    max={110}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                  />
                </div>
              )}

              {accountType !== "client" && (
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
              )}

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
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
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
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
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Create Password *
                </label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 pr-10 text-sm outline-none focus:border-[#092B50]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label="Toggle password"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Confirm Password *
                </label>
                <input
                  type={showPass ? "text" : "password"}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
            </div>
          </div>
        )}

        {/* CLIENT STEP 2: Location & Jurisdiction */}
        {accountType === "client" && step === 2 && (
          <div className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#092B50]">
              Location &amp; Jurisdiction Details
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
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
                  Taluk *
                </label>
                <input
                  type="text"
                  required
                  value={taluk}
                  onChange={(e) => setTaluk(e.target.value)}
                  placeholder="Enter your Taluk"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Nearby Landmark
                </label>
                <input
                  type="text"
                  value={nearbyLandmark}
                  onChange={(e) => setNearbyLandmark(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Nearby Police Station
                </label>
                <input
                  type="text"
                  value={policeStation}
                  onChange={(e) => setPoliceStation(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Nearby Court
                </label>
                <input
                  type="text"
                  value={nearbyCourt}
                  onChange={(e) => setNearbyCourt(e.target.value)}
                  placeholder="e.g. Saidapet / Egmore / District Court"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
            </div>
          </div>
        )}

        {/* CLIENT STEP 3: Legal Issue + Attachments + Privacy Notice */}
        {accountType === "client" && step === 3 && (
          <div className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#092B50]">
              Legal Matter &amp; Supporting Files
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Legal Problem Type *
                </label>
                <select
                  value={legalProblemType}
                  onChange={(e) => setLegalProblemType(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                >
                  {PROBLEM_TYPES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Opposite Party District
                </label>
                <input
                  type="text"
                  value={opponentDistrict}
                  onChange={(e) => setOpponentDistrict(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Opposite Party Taluk
                </label>
                <input
                  type="text"
                  value={opponentTaluk}
                  onChange={(e) => setOpponentTaluk(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Describe Your Legal Problem *
              </label>
              <textarea
                rows={3}
                required
                minLength={10}
                value={problemDesc}
                onChange={(e) => setProblemDesc(e.target.value)}
                placeholder="Explain your legal issue briefly..."
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
              />
            </div>

            <PrivateFileUploader
              label="Upload Related Documents or Images (Optional)"
              hint="Stored in private storage; accessible only to authorized reviewers"
              bucket="client-uploads"
              folder="client-reg-docs"
              accept=".pdf,image/jpeg,image/png,image/webp"
              maxFiles={5}
              value={clientDocs}
              onChange={setClientDocs}
            />

            <VoiceMessageInput value={clientVoice} onChange={setClientVoice} />

            <div className="flex items-start gap-2.5 rounded-xl border border-[#092B50]/20 bg-[#F7FAFF] p-3.5 text-xs text-neutral-700">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#092B50]" />
              <p>
                <strong>Confidentiality Notice:</strong> Your legal information, documents, and voice notes are handled confidentially and accessed securely by authorized personnel only. Creating an account is free; after signup you can review your case and optionally book a verified-lawyer consultation.
              </p>
            </div>
          </div>
        )}

        {/* ADVOCATE STEP 2 */}
        {accountType === "advocate" && step === 2 && (
          <div className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#092B50]">
              Practice Credentials &amp; Verification Documents
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Currently Practising District *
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
                  Advocate Enrolment Number *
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
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Area of Specialisation *
                </label>
                <input
                  type="text"
                  required
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="e.g. Criminal Law, Family Law, Property Disputes, Corporate"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <PrivateFileUploader
                label="Profile Photo (Optional)"
                bucket="registration-docs"
                folder="advocate-photos"
                accept="image/jpeg,image/png,image/webp"
                multiple={false}
                maxFiles={1}
                value={advocatePhoto}
                onChange={setAdvocatePhoto}
              />
              <PrivateFileUploader
                label="Relevant Documents (Optional)"
                bucket="registration-docs"
                folder="advocate-docs"
                accept=".pdf,image/jpeg,image/png,image/webp"
                maxFiles={4}
                value={advocateDocs}
                onChange={setAdvocateDocs}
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
                I am interested in providing Free Legal Aid to people in need.
              </span>
            </label>
          </div>
        )}

        {/* JUNIOR ADVOCATE STEP 2 */}
        {accountType === "junior_advocate" && step === 2 && (
          <div className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#092B50]">
              Enrolment &amp; Current Practice Details
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Enrolment Number *
                </label>
                <input
                  type="text"
                  required
                  value={enrolmentNumber}
                  onChange={(e) => setEnrolmentNumber(e.target.value)}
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
                  min={1980}
                  max={new Date().getFullYear()}
                  value={enrolmentYear}
                  onChange={(e) => setEnrolmentYear(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Currently Practising At *
                </label>
                <input
                  type="text"
                  required
                  value={jrPracticeAt}
                  onChange={(e) => setJrPracticeAt(e.target.value)}
                  placeholder="City / Town"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Court Name *
                </label>
                <input
                  type="text"
                  required
                  value={jrCourtName}
                  onChange={(e) => setJrCourtName(e.target.value)}
                  placeholder="e.g. Madras High Court / District Court"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Current Office / Individual Practice *
                </label>
                <select
                  value={jrPracticeMode}
                  onChange={(e) =>
                    setJrPracticeMode(
                      e.target.value as
                        | "Senior Advocate Office"
                        | "Law Firm / Chamber"
                        | "Individual Practice"
                    )
                  }
                  className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                >
                  <option value="Senior Advocate Office">Senior Advocate Office</option>
                  <option value="Law Firm / Chamber">Law Firm / Chamber</option>
                  <option value="Individual Practice">Individual Practice</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Native Place *
                </label>
                <input
                  type="text"
                  required
                  value={jrNativePlace}
                  onChange={(e) => setJrNativePlace(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
              <div className="sm:col-span-2">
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
            </div>
          </div>
        )}

        {/* LAW STUDENT STEP 2 */}
        {accountType === "law_student" && step === 2 && (
          <div className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#092B50]">
              Academic &amp; Internship Preferences
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  College Name *
                </label>
                <input
                  type="text"
                  required
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Course Type *
                </label>
                <select
                  value={courseType}
                  onChange={(e) =>
                    setCourseType(
                      e.target.value as "3-Year LLB" | "5-Year LLB" | "LLM" | "Other"
                    )
                  }
                  className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                >
                  <option value="3-Year LLB">3-Year LLB</option>
                  <option value="5-Year LLB">5-Year LLB</option>
                  <option value="LLM">LLM</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Current Year of Study *
                </label>
                <input
                  type="text"
                  required
                  value={currentYear}
                  onChange={(e) => setCurrentYear(e.target.value)}
                  placeholder="e.g. 3rd Year"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Current Percentage (%)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  max={100}
                  value={percentage}
                  onChange={(e) => setPercentage(e.target.value)}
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
                  Preferred Internship Type *
                </label>
                <select
                  value={preferredInternshipType}
                  onChange={(e) =>
                    setPreferredInternshipType(
                      e.target.value as
                        | "Advocate Office"
                        | "Senior Advocate Office"
                        | "Judge Chamber"
                        | "Other"
                    )
                  }
                  className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
                >
                  <option value="Advocate Office">Advocate Office</option>
                  <option value="Senior Advocate Office">Senior Advocate Office</option>
                  <option value="Judge Chamber">Judge Chamber</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold uppercase text-neutral-700">
                Internship Interest *
              </label>
              <div className="flex flex-wrap gap-2">
                {STUDENT_INTERNSHIP_INTERESTS.map((opt) => {
                  const active = internshipInterests.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleStudentInterest(opt)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "border-[#092B50] bg-[#092B50] text-[#F5BD36]"
                          : "border-neutral-300 bg-white text-neutral-700"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <PrivateFileUploader
              label="Upload Resume (PDF)"
              bucket="registration-docs"
              folder="student-resumes"
              accept=".pdf,image/jpeg,image/png"
              multiple={false}
              maxFiles={1}
              value={studentResume}
              onChange={setStudentResume}
            />

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Additional Details
              </label>
              <textarea
                rows={2}
                value={studentAdditionalDetails}
                onChange={(e) => setStudentAdditionalDetails(e.target.value)}
                placeholder="Preferred dates, moot court experience, or languages..."
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#092B50]"
              />
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-300 px-5 py-2.5 text-xs font-bold text-[#050505] hover:border-[#092B50]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Previous
            </button>
          ) : (
            <span className="text-xs text-neutral-500">
              Already have an account?{" "}
              <button
                type="button"
                onClick={onGoToLogin}
                className="font-bold text-[#092B50] underline"
              >
                Login
              </button>
            </span>
          )}

          {step < maxStep ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="inline-flex items-center gap-2 rounded-xl bg-[#092B50] px-6 py-3 text-xs font-bold text-[#F5BD36] transition hover:bg-[#050505]"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F5BD36] px-6 py-3 text-sm font-bold text-[#050505] shadow transition hover:bg-[#e5ae26] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Complete Registration
                </>
              )}
            </button>
          )}
        </div>

        {step > 1 && (
          <p className="text-center text-xs text-neutral-500">
            Already have an account?{" "}
            <button
              type="button"
              onClick={onGoToLogin}
              className="font-bold text-[#092B50] underline"
            >
              Login
            </button>
          </p>
        )}
      </form>
    </div>
  );
}
