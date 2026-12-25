"use client";

import React, { useMemo, useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  Loader2,
  Lock,
  Scale,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { PrivateFileUploader } from "@/components/forms/PrivateFileUploader";
import { VoiceMessageInput } from "@/components/forms/VoiceMessageInput";
import type {
  Lawyer,
  Service,
  ServiceCategory,
  WebsiteSettings,
} from "@/types/database";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (response: { error?: { description?: string } }) => void) => void;
    };
  }
}

interface BookingWizardProps {
  categories: ServiceCategory[];
  services: Service[];
  lawyers: Lawyer[];
  settings: WebsiteSettings;
  initialCategorySlug?: string;
  initialServiceSlug?: string;
  initialLawyerSlug?: string;
  initialQuery?: string;
  initialCity?: string;
  initialState?: string;
  prefillUser?: {
    fullName?: string;
    email?: string;
    phone?: string;
  };
}

const COUNTRIES = [
  "India",
  "United Arab Emirates",
  "United States",
  "United Kingdom",
  "Canada",
  "Singapore",
  "Australia",
  "Germany",
  "Other",
];

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Delhi NCR",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Other",
];

const LANGUAGES = [
  "English",
  "Hindi",
  "Bengali",
  "Gujarati",
  "Kannada",
  "Malayalam",
  "Marathi",
  "Punjabi",
  "Tamil",
  "Telugu",
  "Urdu",
];

const TIME_SLOTS = [
  "10:00 AM – 11:00 AM",
  "11:00 AM – 12:00 PM",
  "12:00 PM – 01:00 PM",
  "02:00 PM – 03:00 PM",
  "03:00 PM – 04:00 PM",
  "04:00 PM – 05:00 PM",
  "05:00 PM – 06:00 PM",
  "06:00 PM – 07:00 PM",
  "07:00 PM – 08:00 PM",
  "08:00 PM – 09:00 PM",
  "09:00 PM – 10:00 PM",
  "10:00 PM – 11:00 PM",
];

export function BookingWizard({
  categories,
  services,
  lawyers,
  settings,
  initialCategorySlug,
  initialServiceSlug,
  initialLawyerSlug,
  initialQuery,
  initialCity,
  initialState,
  prefillUser,
}: BookingWizardProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const initialCategory = useMemo(
    () => categories.find((c) => c.slug === initialCategorySlug) ?? null,
    [categories, initialCategorySlug]
  );

  const initialService = useMemo(
    () => services.find((s) => s.slug === initialServiceSlug) ?? null,
    [services, initialServiceSlug]
  );

  const initialLawyer = useMemo(
    () => lawyers.find((l) => l.slug === initialLawyerSlug) ?? null,
    [lawyers, initialLawyerSlug]
  );

  const initialCategoryId =
    initialService?.category_id ||
    initialCategory?.id ||
    initialLawyer?.service_category_ids?.[0] ||
    categories[0]?.id ||
    "";

  const [step, setStep] = useState<number>(
    initialService ? 3 : initialCategory ? 2 : 1
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(initialCategoryId);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    initialService?.id ?? ""
  );
  const [customProblemTitle, setCustomProblemTitle] = useState<string>(
    initialService?.title || initialQuery || ""
  );
  const [selectedLawyerId, setSelectedLawyerId] = useState<string>(
    initialLawyer?.id ?? ""
  );

  const [customerName, setCustomerName] = useState(prefillUser?.fullName ?? "");
  const [customerPhone, setCustomerPhone] = useState(prefillUser?.phone ?? "");
  const [customerEmail, setCustomerEmail] = useState(prefillUser?.email ?? "");
  const [country, setCountry] = useState("India");
  const [stateName, setStateName] = useState(initialState || "Delhi NCR");
  const [city, setCity] = useState(initialCity || "");
  const [preferredLanguage, setPreferredLanguage] = useState("English");
  const [problemDescription, setProblemDescription] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS[0]);
  const [consultationMode, setConsultationMode] = useState("Phone / Video Call");
  const [evidencePaths, setEvidencePaths] = useState<string[]>([]);
  const [voicePath, setVoicePath] = useState<string | null>(null);
  const [indicatingPayment, setIndicatingPayment] = useState(false);
  const [indicationNote, setIndicationNote] = useState("");
  const [indicatedBooking, setIndicatedBooking] = useState<{
    booking_code: string;
    payment_status: string;
    whatsapp_url: string;
  } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [razorpayReady, setRazorpayReady] = useState(false);

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId) ?? null,
    [categories, selectedCategoryId]
  );

  const categoryServices = useMemo(() => {
    if (!selectedCategoryId) return services;
    const filtered = services.filter((s) => s.category_id === selectedCategoryId);
    return filtered.length > 0 ? filtered : services;
  }, [services, selectedCategoryId]);

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) ?? null,
    [services, selectedServiceId]
  );

  const matchingLawyers = useMemo(() => {
    const activeAvailable = lawyers.filter(
      (l) => l.availability_status !== "Unavailable"
    );
    if (!selectedCategoryId) return activeAvailable;
    const catMatches = activeAvailable.filter((l) =>
      l.service_category_ids?.includes(selectedCategoryId)
    );
    return catMatches.length > 0 ? catMatches : activeAvailable;
  }, [lawyers, selectedCategoryId]);

  const selectedLawyer = useMemo(
    () => lawyers.find((l) => l.id === selectedLawyerId) ?? null,
    [lawyers, selectedLawyerId]
  );

  const displayFee = 99;

  const resolvedProblemTitle =
    selectedService?.title ||
    customProblemTitle.trim() ||
    selectedCategory?.name ||
    "General Legal Consultation";

  function handleNextFromStep1() {
    if (!selectedCategoryId) {
      setErrorMsg("Please select a legal category to continue.");
      return;
    }
    setErrorMsg(null);
    // Auto-select first matching service if none selected
    if (!selectedServiceId) {
      const firstMatch = services.find((s) => s.category_id === selectedCategoryId);
      if (firstMatch) {
        setSelectedServiceId(firstMatch.id);
        setCustomProblemTitle(firstMatch.title);
      }
    }
    setStep(2);
  }

  function handleNextFromStep2() {
    if (!selectedServiceId && customProblemTitle.trim().length < 2) {
      setErrorMsg("Please select a legal problem or enter a brief title.");
      return;
    }
    setErrorMsg(null);
    setStep(3);
  }

  function handleNextFromStep3() {
    if (customerName.trim().length < 2) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!/^[+]?[0-9\s-]{8,18}$/.test(customerPhone.trim())) {
      setErrorMsg("Please enter a valid mobile number.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (city.trim().length < 2) {
      setErrorMsg("Please enter your city.");
      return;
    }
    if (problemDescription.trim().length < 15) {
      setErrorMsg(
        "Please provide a brief description of your legal problem (at least 15 characters)."
      );
      return;
    }
    setErrorMsg(null);
    setStep(4);
  }

  async function handleProceedToPayment() {
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/bookings/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_category_id: selectedCategoryId,
          service_id: selectedServiceId || null,
          lawyer_id: selectedLawyerId || null,
          legal_problem_title: resolvedProblemTitle,
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail,
          country,
          state: stateName,
          city,
          preferred_language: preferredLanguage,
          problem_description: problemDescription,
          preferred_date: preferredDate || null,
          preferred_slot: preferredSlot || null,
          consultation_mode: consultationMode,
          evidence_paths: evidencePaths,
          voice_path: voicePath,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || "Unable to initiate booking payment.";
        setErrorMsg(msg);
        showToast({ title: "Booking Error", description: msg, type: "error" });
        setSubmitting(false);
        return;
      }

      if (!window.Razorpay) {
        setErrorMsg(
          "Razorpay Checkout script failed to load. Please refresh the page and try again."
        );
        setSubmitting(false);
        return;
      }

      const options = {
        key: data.key_id,
        amount: data.amount_paise,
        currency: data.currency || "INR",
        name: settings.brand_name,
        description: `${resolvedProblemTitle} Consultation (${data.booking_code})`,
        image: settings.logo_url || "/images/vakilforyou-logo.jpg",
        order_id: data.order_id,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        notes: {
          booking_code: data.booking_code,
        },
        theme: {
          color: "#F5BD36",
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                booking_code: data.booking_code,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();

            if (!verifyRes.ok || !verifyData.success) {
              const reason =
                verifyData.error || "Server-side payment verification failed.";
              router.push(
                `/booking/payment-failed?code=${encodeURIComponent(
                  data.booking_code
                )}&reason=${encodeURIComponent(reason)}`
              );
              return;
            }

            showToast({
              title: "Booking Confirmed",
              description: `Booking ID ${verifyData.booking_code} verified successfully.`,
              type: "success",
            });

            router.push(
              `/booking/confirmation?code=${encodeURIComponent(
                verifyData.booking_code
              )}&token=${encodeURIComponent(verifyData.confirmation_token)}`
            );
          } catch {
            router.push(
              `/booking/payment-failed?code=${encodeURIComponent(
                data.booking_code
              )}&reason=${encodeURIComponent(
                "Network error verifying payment. Please contact support with your Booking ID."
              )}`
            );
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            showToast({
              title: "Checkout Cancelled",
              description: "You closed the payment window before completing payment.",
              type: "info",
            });
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", async (resp) => {
        const reason =
          resp.error?.description || "Payment was declined or interrupted.";
        await fetch("/api/payments/failed", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            booking_code: data.booking_code,
            razorpay_order_id: data.order_id,
            reason,
          }),
        }).catch(() => null);

        router.push(
          `/booking/payment-failed?code=${encodeURIComponent(
            data.booking_code
          )}&reason=${encodeURIComponent(reason)}`
        );
      });

      rzp.open();
    } catch {
      setErrorMsg("Unexpected network error. Please try again.");
      setSubmitting(false);
    }
  }

  const STEP_LABELS = [
    { num: 1, label: "Legal Category" },
    { num: 2, label: "Legal Problem" },
    { num: 3, label: "Your Details" },
    { num: 4, label: "Select Lawyer" },
    { num: 5, label: "Review & Pay" },
  ];

  if (categories.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center">
        <Scale className="mx-auto h-10 w-10 text-[#F5BD36]" />
        <h2 className="mt-3 text-lg font-bold text-[#050505]">
          Consultation Booking Requires Database Setup
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-neutral-600">
          Connect Supabase and run the initial SQL migrations so active legal
          categories and services can be loaded for booking.
        </p>
      </div>
    );
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setRazorpayReady(true)}
      />

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Main Stepper Panel */}
        <div className="lg:col-span-8">
          {/* Progress Steps Bar */}
          <div className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl border border-neutral-200 bg-white p-4">
            {STEP_LABELS.map((item) => {
              const active = step === item.num;
              const completed = step > item.num;
              return (
                <button
                  key={item.num}
                  type="button"
                  disabled={item.num > step}
                  onClick={() => item.num < step && setStep(item.num)}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                    active
                      ? "bg-[#050505] text-[#F5BD36]"
                      : completed
                      ? "bg-[#F5BD36]/20 text-[#050505] hover:bg-[#F5BD36]/30"
                      : "text-neutral-400 cursor-not-allowed"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${
                      active
                        ? "bg-[#F5BD36] text-[#050505]"
                        : completed
                        ? "bg-[#050505] text-[#F5BD36]"
                        : "bg-neutral-200 text-neutral-500"
                    }`}
                  >
                    {completed ? <Check className="h-3 w-3" /> : item.num}
                  </span>
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
            {errorMsg && (
              <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {errorMsg}
              </div>
            )}

            {/* STEP 1: Select Legal Category */}
            {step === 1 && (
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#050505]">
                  Step 1: Select Legal Category
                </h2>
                <p className="mt-1 text-sm text-neutral-600">
                  Choose the area of law that best matches your situation.
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {categories.map((cat) => {
                    const selected = selectedCategoryId === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setSelectedCategoryId(cat.id);
                          setSelectedServiceId("");
                        }}
                        className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                          selected
                            ? "border-[#050505] bg-[#050505] text-white shadow-md"
                            : "border-neutral-200 bg-[#F8F8F8] text-[#050505] hover:border-[#F5BD36]"
                        }`}
                      >
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            selected
                              ? "bg-[#F5BD36] text-[#050505]"
                              : "bg-white text-[#050505] border border-neutral-200"
                          }`}
                        >
                          <ServiceIcon name={cat.icon_name} className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="text-sm font-bold">{cat.name}</p>
                          {cat.description && (
                            <p
                              className={`mt-1 line-clamp-2 text-xs ${
                                selected ? "text-neutral-300" : "text-neutral-500"
                              }`}
                            >
                              {cat.description}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-8 flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextFromStep1}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#050505] px-7 py-3.5 text-sm font-bold text-[#F5BD36] hover:bg-[#1a1a1a]"
                  >
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Select Specific Legal Problem */}
            {step === 2 && (
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#050505]">
                  Step 2: Select Specific Legal Problem
                </h2>
                <p className="mt-1 text-sm text-neutral-600">
                  Pick a specific service under{" "}
                  <strong className="text-[#050505]">
                    {selectedCategory?.name}
                  </strong>{" "}
                  or specify your issue.
                </p>

                <div className="mt-6 space-y-3">
                  {categoryServices.map((srv) => {
                    const selected = selectedServiceId === srv.id;
                    return (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => {
                          setSelectedServiceId(srv.id);
                          setCustomProblemTitle(srv.title);
                        }}
                        className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-all ${
                          selected
                            ? "border-[#050505] bg-[#050505] text-white"
                            : "border-neutral-200 bg-[#F8F8F8] hover:border-[#F5BD36]"
                        }`}
                      >
                        <div>
                          <p className="text-sm font-bold">{srv.title}</p>
                          <p
                            className={`mt-1 text-xs ${
                              selected ? "text-neutral-300" : "text-neutral-600"
                            }`}
                          >
                            {srv.short_description}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p
                            className={`text-xs font-semibold ${
                              selected ? "text-[#F5BD36]" : "text-neutral-600"
                            }`}
                          >
                            {srv.duration_minutes} mins
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6">
                  <label
                    htmlFor="custom-problem-title"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700"
                  >
                    Specific Issue Title (Optional / Custom)
                  </label>
                  <input
                    id="custom-problem-title"
                    type="text"
                    value={customProblemTitle}
                    onChange={(e) => setCustomProblemTitle(e.target.value)}
                    placeholder="e.g., Section 138 Cheque Bounce Notice, Property Partition..."
                    className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm text-[#050505] focus:border-[#050505] focus:outline-none"
                  />
                </div>

                <div className="mt-8 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 px-5 py-3 text-sm font-semibold text-[#050505]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleNextFromStep2}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#050505] px-7 py-3.5 text-sm font-bold text-[#F5BD36]"
                  >
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Customer Details */}
            {step === 3 && (
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#050505]">
                  Step 3: Enter Your Details
                </h2>
                <p className="mt-1 text-sm text-neutral-600">
                  Your details remain strictly confidential and are used only
                  for your legal consultation.
                </p>

                <div className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-[#050505] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-[#050505] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-[#050505] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                        Preferred Language *
                      </label>
                      <select
                        value={preferredLanguage}
                        onChange={(e) => setPreferredLanguage(e.target.value)}
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm focus:border-[#050505] focus:outline-none"
                      >
                        {LANGUAGES.map((lang) => (
                          <option key={lang} value={lang}>
                            {lang}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                        Country *
                      </label>
                      <select
                        value={country}
                        onChange={(e) => {
                          const nextCountry = e.target.value;
                          setCountry(nextCountry);
                          if (nextCountry !== "India") setStateName("");
                          else setStateName("Delhi NCR");
                        }}
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm focus:border-[#050505] focus:outline-none"
                      >
                        {COUNTRIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                        State / Province *
                      </label>
                      {country === "India" ? (
                        <select
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm focus:border-[#050505] focus:outline-none"
                        >
                          {INDIAN_STATES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          required
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          placeholder="State / Emirate / Province"
                          className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-[#050505] focus:outline-none"
                        />
                      )}
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                        City *
                      </label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g., New Delhi, Mumbai, Dubai"
                        className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-[#050505] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                        Consultation Mode
                      </label>
                      <select
                        value={consultationMode}
                        onChange={(e) => setConsultationMode(e.target.value)}
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm focus:border-[#050505] focus:outline-none"
                      >
                        <option value="Phone / Video Call">Phone / Video Call</option>
                        <option value="Phone Call">Phone Call</option>
                        <option value="Video Call">Video Call</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                        Preferred Date
                      </label>
                      <input
                        type="date"
                        value={preferredDate}
                        min={new Date().toISOString().split("T")[0]}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-[#050505] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                        Preferred Time Slot
                      </label>
                      <select
                        value={preferredSlot}
                        onChange={(e) => setPreferredSlot(e.target.value)}
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm focus:border-[#050505] focus:outline-none"
                      >
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700">
                      Brief Description of Legal Problem *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={problemDescription}
                      onChange={(e) => setProblemDescription(e.target.value)}
                      placeholder="Summarize key facts, dates, documents, or questions you want to discuss with the lawyer..."
                      className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-[#050505] focus:outline-none"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <PrivateFileUploader
                      label="Supporting Evidence / Documents (Optional)"
                      bucket="client-uploads"
                      folder="booking-evidence"
                      accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/*"
                      hint="PDF or image evidence stored privately"
                      multiple
                      maxFiles={5}
                      value={evidencePaths}
                      onChange={setEvidencePaths}
                    />
                    <VoiceMessageInput
                      label="Voice Note (Optional)"
                      value={voicePath}
                      onChange={setVoicePath}
                    />
                  </div>
                </div>

                <div className="mt-8 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 px-5 py-3 text-sm font-semibold text-[#050505]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleNextFromStep3}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#050505] px-7 py-3.5 text-sm font-bold text-[#F5BD36]"
                  >
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: Select Lawyer (Optional) */}
            {step === 4 && (
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#050505]">
                  Step 4: Select Lawyer (Optional)
                </h2>
                <p className="mt-1 text-sm text-neutral-600">
                  Choose a specific available lawyer or let VakilforYou assign an
                  experienced professional suited to your case.
                </p>

                <div className="mt-6 space-y-3">
                  <button
                    type="button"
                    onClick={() => setSelectedLawyerId("")}
                    className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                      selectedLawyerId === ""
                        ? "border-[#050505] bg-[#050505] text-white"
                        : "border-neutral-200 bg-[#F8F8F8] hover:border-[#F5BD36]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                          selectedLawyerId === ""
                            ? "bg-[#F5BD36] text-[#050505]"
                            : "bg-white text-[#050505]"
                        }`}
                      >
                        <UserCheck className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-bold">
                          Assign Best Available Legal Professional
                        </p>
                        <p
                          className={`text-xs ${
                            selectedLawyerId === ""
                              ? "text-neutral-300"
                              : "text-neutral-600"
                          }`}
                        >
                          Recommended if you want fastest matching at standard
                          service consultation fee.
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-bold ${
                        selectedLawyerId === "" ? "text-[#F5BD36]" : "text-[#092B50]"
                      }`}
                    >
                      Recommended
                    </span>
                  </button>

                  {matchingLawyers.map((lawyer) => {
                    const selected = selectedLawyerId === lawyer.id;
                    return (
                      <button
                        key={lawyer.id}
                        type="button"
                        onClick={() => setSelectedLawyerId(lawyer.id)}
                        className={`flex w-full flex-col justify-between gap-4 rounded-2xl border p-4 text-left transition-all sm:flex-row sm:items-center ${
                          selected
                            ? "border-[#050505] bg-[#050505] text-white"
                            : "border-neutral-200 bg-[#F8F8F8] hover:border-[#F5BD36]"
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold">{lawyer.full_name}</p>
                            <span className="rounded-full bg-[#F5BD36] px-2 py-0.5 text-[10px] font-bold text-[#050505]">
                              {lawyer.availability_status}
                            </span>
                          </div>
                          <p
                            className={`mt-0.5 text-xs ${
                              selected ? "text-[#F5BD36]" : "text-neutral-600"
                            }`}
                          >
                            {lawyer.qualification} • {lawyer.specialization}
                          </p>
                          <p
                            className={`mt-1 text-xs ${
                              selected ? "text-neutral-300" : "text-neutral-500"
                            }`}
                          >
                            {lawyer.experience_years}+ yrs exp • Languages:{" "}
                            {lawyer.languages.join(", ")}
                          </p>
                        </div>
                        <div className="text-left sm:text-right">
                          <span
                            className={`text-xs font-bold ${
                              selected ? "text-[#F5BD36]" : "text-[#092B50]"
                            }`}
                          >
                            Select Lawyer
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-8 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 px-5 py-3 text-sm font-semibold text-[#050505]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(5)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#050505] px-7 py-3.5 text-sm font-bold text-[#F5BD36]"
                  >
                    Review Fee & Proceed
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 5 & 6 & 7: Review Fee & Proceed to Razorpay Payment */}
            {step === 5 && (
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#050505]">
                  Step 5: Confirm Consultation & Proceed to Payment
                </h2>
                <p className="mt-1 text-sm text-neutral-600">
                  Review your consultation details before completing secure
                  checkout via Razorpay.
                </p>

                <div className="mt-6 space-y-4 rounded-2xl border border-neutral-200 bg-[#F8F8F8] p-6 text-sm">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-bold uppercase text-neutral-500">
                        Legal Category
                      </p>
                      <p className="font-semibold text-[#050505]">
                        {selectedCategory?.name}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase text-neutral-500">
                        Legal Matter
                      </p>
                      <p className="font-semibold text-[#050505]">
                        {resolvedProblemTitle}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase text-neutral-500">
                        Client Name
                      </p>
                      <p className="font-semibold text-[#050505]">
                        {customerName}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase text-neutral-500">
                        Contact
                      </p>
                      <p className="font-semibold text-[#050505]">
                        {customerPhone} • {customerEmail}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase text-neutral-500">
                        Location & Language
                      </p>
                      <p className="font-semibold text-[#050505]">
                        {city}, {stateName}, {country} ({preferredLanguage})
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase text-neutral-500">
                        Assigned Lawyer
                      </p>
                      <p className="font-semibold text-[#050505]">
                        {selectedLawyer
                          ? selectedLawyer.full_name
                          : "Best Available Legal Professional"}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-neutral-200 pt-4">
                    <p className="text-xs font-bold uppercase text-neutral-500">
                      Problem Summary
                    </p>
                    <p className="mt-1 text-neutral-700">{problemDescription}</p>
                  </div>
                </div>

                <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#F5BD36]/50 bg-[#050505] p-6 text-white sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#F5BD36]">
                      Total Consultation Fee
                    </p>
                    <p className="mt-1 text-3xl font-extrabold">
                      ₹{displayFee.toLocaleString("en-IN")}
                    </p>
                    <p className="mt-1 text-xs text-neutral-400">
                      Supports UPI, Credit/Debit Cards & Net Banking via Razorpay
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={submitting || !razorpayReady}
                    onClick={handleProceedToPayment}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5BD36] px-7 py-4 text-sm font-bold text-[#050505] transition-colors hover:bg-[#e5ae26] disabled:opacity-60 sm:w-auto"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Initiating Secure Checkout...
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-4 w-4" />
                        Proceed to Pay ₹{displayFee.toLocaleString("en-IN")}
                      </>
                    )}
                  </button>
                </div>

                {/* Payment Indication & WhatsApp Notification */}
                <div className="mt-5 rounded-2xl border border-neutral-200 bg-[#F7FAFF] p-5">
                  {indicatedBooking ? (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-bold text-[#092B50]">
                          Booking ID: {indicatedBooking.booking_code}
                        </p>
                        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                          {indicatedBooking.payment_status}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-700 leading-relaxed">
                        Your payment indication of ₹{displayFee} has been recorded as{" "}
                        <strong>Payment Pending Verification</strong>. Please notify Admin via WhatsApp for manual verification and confirmation.
                      </p>
                      <a
                        href={indicatedBooking.whatsapp_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-xs font-extrabold text-white shadow transition hover:bg-[#1ebe5d]"
                      >
                        Notify Admin on WhatsApp to Confirm Booking
                      </a>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                      <div className="flex-1 space-y-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#092B50]">
                          Already Paid ₹{displayFee} via UPI / Direct Transfer?
                        </p>
                        <input
                          type="text"
                          value={indicationNote}
                          onChange={(e) => setIndicationNote(e.target.value)}
                          placeholder="Enter UPI / Transaction Reference Note (optional)"
                          className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-xs outline-none focus:border-[#092B50]"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={indicatingPayment}
                        onClick={async () => {
                          setIndicatingPayment(true);
                          setErrorMsg(null);
                          try {
                            const res = await fetch("/api/bookings/indicate-payment", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                full_name: customerName,
                                mobile_number: customerPhone,
                                email: customerEmail,
                                legal_category: resolvedProblemTitle,
                                preferred_language: preferredLanguage,
                                state: stateName,
                                city,
                                problem_description: problemDescription,
                                evidence_paths: evidencePaths,
                                voice_path: voicePath,
                                indication_note: indicationNote.trim() || undefined,
                              }),
                            });
                            const data = await res.json();
                            if (!res.ok) {
                              throw new Error(data.error || "Unable to submit payment indication.");
                            }
                            setIndicatedBooking({
                              booking_code: data.booking_code,
                              payment_status: data.payment_status,
                              whatsapp_url: data.whatsapp_url,
                            });
                            showToast({
                              title: "Payment Indication Submitted",
                              description: `Status: ${data.payment_status}`,
                              type: "success",
                            });
                          } catch (err) {
                            const msg =
                              err instanceof Error
                                ? err.message
                                : "Unable to submit payment indication.";
                            setErrorMsg(msg);
                            showToast({
                              title: "Payment Indication Error",
                              description: msg,
                              type: "error",
                            });
                          } finally {
                            setIndicatingPayment(false);
                          }
                        }}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#092B50] bg-white px-5 py-2.5 text-xs font-bold text-[#092B50] transition hover:bg-[#092B50] hover:text-[#F5BD36] disabled:opacity-60"
                      >
                        {indicatingPayment ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            Recording...
                          </>
                        ) : (
                          `Indicate ₹${displayFee} Payment`
                        )}
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setStep(4)}
                    className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 px-5 py-3 text-sm font-semibold text-[#050505]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </button>
                  <span className="inline-flex items-center gap-1.5 text-xs text-neutral-500">
                    <Lock className="h-3.5 w-3.5 text-[#d9a01c]" />
                    Server-side Razorpay signature verification enforced
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Order Summary Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 rounded-3xl border border-[#F5BD36]/40 bg-[#050505] p-6 text-white shadow-xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#F5BD36]">
              Consultation Summary
            </p>
            <h3 className="mt-2 font-serif text-2xl font-bold">
              {resolvedProblemTitle}
            </h3>

            <dl className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-neutral-400">Category</dt>
                <dd className="font-medium text-right">
                  {selectedCategory?.name || "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-neutral-400">Lawyer</dt>
                <dd className="font-medium text-right">
                  {selectedLawyer?.full_name || "Auto-assigned"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-neutral-400">Mode</dt>
                <dd className="font-medium text-right">{consultationMode}</dd>
              </div>
              <div className="flex justify-between gap-2 border-t border-white/10 pt-3 text-base font-bold">
                <dt>Consultation Fee</dt>
                <dd className="text-[#F5BD36]">
                  ₹{displayFee.toLocaleString("en-IN")}
                </dd>
              </div>
            </dl>

            <div className="mt-6 space-y-2.5 rounded-2xl bg-white/[0.04] p-4 text-xs text-neutral-300">
              <div className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#F5BD36]" />
                <span>100% private & confidential client details</span>
              </div>
              <div className="flex items-start gap-2">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#F5BD36]" />
                <span>Booking confirmed only after verified payment</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
