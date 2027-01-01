"use client";

import React, { useRef, useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Banknote,
  Briefcase,
  CalendarCheck,
  Check,
  CheckCircle2,
  CreditCard,
  FileText,
  FileWarning,
  Home,
  Laptop,
  Loader2,
  Lock,
  MessageCircle,
  Phone,
  Receipt,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { WhatsAppButton } from "@/components/ui/WhatsAppLink";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import { PrivateFileUploader } from "@/components/forms/PrivateFileUploader";
import { VoiceMessageInput } from "@/components/forms/VoiceMessageInput";
import {
  FIXED_CONSULTATION_FEE_INR,
  normalizeIndianMobile,
  TALK_TO_LAWYER_CATEGORIES,
  TALK_TO_LAWYER_LANGUAGES,
  type TalkToLawyerCategory,
} from "@/lib/talk-to-lawyer-constants";
import type { FAQ, Testimonial } from "@/types/database";
import { DEFAULT_SITE_STATS, type SiteStatsConfig } from "@/types/upgrade";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (
        event: string,
        cb: (response: { error?: { description?: string } }) => void
      ) => void;
    };
  }
}

interface TalkToLawyerLandingProps {
  faqs: FAQ[];
  initialCategory?: TalkToLawyerCategory;
  verifiedProfessionalsCount?: number;
  testimonials?: Testimonial[];
  siteStats?: SiteStatsConfig;
  whatsappNumber?: string | null;
  prefillUser?: {
    fullName?: string;
    phone?: string;
    email?: string;
  };
  contactPhone: string;
}

const CATEGORY_CARDS: Array<{
  name: TalkToLawyerCategory;
  summary: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    name: "Criminal Law",
    summary: "Bail guidance, FIR complaints, criminal defence, and notice strategy.",
    icon: ShieldCheck,
  },
  {
    name: "Property Law",
    summary: "Land disputes, title verification, tenant conflicts, and RERA matters.",
    icon: Home,
  },
  {
    name: "Civil Law",
    summary: "Injunctions, contract disputes, partition, and civil court remedies.",
    icon: Scale,
  },
  {
    name: "Family Law",
    summary: "Matrimonial matters, divorce petitions, child custody, and alimony.",
    icon: Users,
  },
  {
    name: "Money & Financial Disputes",
    summary: "Loan recovery, debt settlements, financial agreements, and dues.",
    icon: Banknote,
  },
  {
    name: "Labour Law",
    summary: "Wrongful termination, unpaid salary, employment contracts, and PF issues.",
    icon: Briefcase,
  },
  {
    name: "Cheque Bounce",
    summary: "Section 138 NI Act legal notices, defence, and recovery proceedings.",
    icon: Receipt,
  },
  {
    name: "Cyber Crime",
    summary: "UPI/banking fraud, online harassment, hacking, and IT Act complaints.",
    icon: Laptop,
  },
  {
    name: "Domestic Violence",
    summary: "Protection orders, residence rights, maintenance, and urgent support.",
    icon: ShieldAlert,
  },
  {
    name: "Consumer Complaints",
    summary: "Defective goods, service deficiency, and Consumer Commission claims.",
    icon: FileWarning,
  },
  {
    name: "Other Legal Problems",
    summary: "Documentation, legal notices, tax queries, or custom legal matters.",
    icon: FileText,
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Select Legal Problem & Language",
    desc: "Choose your category tile and preferred consultation language.",
  },
  {
    step: "02",
    title: "Describe Your Issue",
    desc: "Share your contact details, brief issue summary, and optional evidence.",
  },
  {
    step: "03",
    title: "Review ₹99 Payment Summary",
    desc: "Receive your unique Booking Reference and transparent ₹99 fee breakdown.",
  },
  {
    step: "04",
    title: "Verified Confirmation",
    desc: "Pay online via Razorpay or notify Admin via WhatsApp after payment.",
  },
];

interface PaymentSummaryState {
  bookingCode: string;
  enquiryCode: string;
  confirmationToken: string;
  razorpayConfigured: boolean;
  categoryLabel: string;
}

export function TalkToLawyerLanding({
  faqs,
  initialCategory = "Criminal Law",
  verifiedProfessionalsCount = 0,
  testimonials = [],
  siteStats = DEFAULT_SITE_STATS,
  whatsappNumber,
  prefillUser,
  contactPhone,
}: TalkToLawyerLandingProps) {
  const stats = { ...DEFAULT_SITE_STATS, ...siteStats };
  const router = useRouter();
  const { showToast } = useToast();
  const formCardRef = useRef<HTMLDivElement>(null);
  const otherInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState(prefillUser?.fullName ?? "");
  const [mobileNumber, setMobileNumber] = useState(prefillUser?.phone ?? "");
  const [email, setEmail] = useState(prefillUser?.email ?? "");
  const [legalCategory, setLegalCategory] =
    useState<TalkToLawyerCategory>(initialCategory);
  const [otherProblemDetails, setOtherProblemDetails] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState<string>("English");
  const [problemDescription, setProblemDescription] = useState("");
  const [whatsappConsent, setWhatsappConsent] = useState<boolean>(true);
  const [evidencePaths, setEvidencePaths] = useState<string[]>([]);
  const [voicePath, setVoicePath] = useState<string | null>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [payingOnline, setPayingOnline] = useState(false);
  const [indicatingPayment, setIndicatingPayment] = useState(false);
  const [indicationNote, setIndicationNote] = useState("");

  const [paymentSummary, setPaymentSummary] =
    useState<PaymentSummaryState | null>(null);
  const [indicatedBooking, setIndicatedBooking] = useState<{
    booking_code: string;
    payment_status: string;
    whatsapp_url: string;
  } | null>(null);
  const [statusNotice, setStatusNotice] = useState<{
    type: "error" | "info";
    message: string;
  } | null>(null);

  function scrollToConsultationForm() {
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function handleSelectCategoryTile(cat: TalkToLawyerCategory) {
    setLegalCategory(cat);
    setFieldErrors((prev) => ({ ...prev, legalCategory: "" }));
    if (cat === "Other Legal Problems") {
      setTimeout(() => otherInputRef.current?.focus(), 120);
    }
    scrollToConsultationForm();
  }

  function validateForm(): boolean {
    const errors: Record<string, string> = {};

    if (fullName.trim().length < 2) {
      errors.fullName = "Please enter your full name (minimum 2 characters).";
    }
    if (!normalizeIndianMobile(mobileNumber)) {
      errors.mobileNumber =
        "Enter a valid 10-digit Indian mobile number (starting with 6–9).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Please enter a valid email address for booking confirmation.";
    }
    if (
      legalCategory === "Other Legal Problems" &&
      otherProblemDetails.trim().length < 3
    ) {
      errors.otherProblemDetails =
        "Please specify your legal problem topic above.";
    }
    if (problemDescription.trim().length < 10) {
      errors.problemDescription =
        "Please describe your legal issue in at least 10 characters.";
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      showToast({
        title: "Check Form Details",
        description: Object.values(errors)[0],
        type: "error",
      });
      return false;
    }
    return true;
  }

  async function handlePrepareSummary(e: React.FormEvent) {
    e.preventDefault();
    setStatusNotice(null);
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/talk-to-a-lawyer/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          mobile_number: mobileNumber.trim(),
          email: email.trim(),
          legal_category: legalCategory,
          other_problem_details: otherProblemDetails.trim(),
          problem_description: problemDescription.trim(),
          preferred_language: preferredLanguage,
          whatsapp_consent: whatsappConsent,
          evidence_paths: evidencePaths,
          voice_path: voicePath,
          existing_booking_code: paymentSummary?.bookingCode,
          action: "prepare",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Unable to save consultation details.");
      }

      const categoryLabel =
        legalCategory === "Other Legal Problems" && otherProblemDetails.trim()
          ? `${legalCategory}: ${otherProblemDetails.trim()}`
          : legalCategory;

      setPaymentSummary({
        bookingCode: json.booking_code,
        enquiryCode: json.enquiry_code || "",
        confirmationToken: json.confirmation_token,
        razorpayConfigured: Boolean(json.razorpay_configured),
        categoryLabel,
      });

      showToast({
        title: "Consultation Saved",
        description: `Booking Reference ${json.booking_code} ready for ₹${FIXED_CONSULTATION_FEE_INR} payment.`,
        type: "success",
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to save consultation.";
      setStatusNotice({ type: "error", message: msg });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRazorpayCheckout() {
    if (!paymentSummary) return;
    setStatusNotice(null);
    setPayingOnline(true);

    try {
      const res = await fetch("/api/talk-to-a-lawyer/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          mobile_number: mobileNumber.trim(),
          email: email.trim(),
          legal_category: legalCategory,
          other_problem_details: otherProblemDetails.trim(),
          problem_description: problemDescription.trim(),
          preferred_language: preferredLanguage,
          whatsapp_consent: whatsappConsent,
          evidence_paths: evidencePaths,
          voice_path: voicePath,
          existing_booking_code: paymentSummary.bookingCode,
          action: "razorpay",
        }),
      });
      const orderJson = await res.json();

      if (!res.ok || !orderJson.razorpay_configured || !orderJson.order_id) {
        setStatusNotice({
          type: "info",
          message:
            orderJson.error ||
            "Online payment gateway is currently unavailable. Please complete ₹99 transfer and submit Payment Indication below.",
        });
        setPayingOnline(false);
        return;
      }

      if (!window.Razorpay) {
        setStatusNotice({
          type: "error",
          message:
            "Razorpay Checkout script is still loading or blocked by browser settings. Please retry or use Payment Indication below.",
        });
        setPayingOnline(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderJson.key_id,
        amount: orderJson.amount_paise,
        currency: orderJson.currency,
        name: "VakilforYou",
        description: `${paymentSummary.categoryLabel} — Consultation (₹${FIXED_CONSULTATION_FEE_INR})`,
        image: "/images/vakilforyou-logo.jpg",
        order_id: orderJson.order_id,
        prefill: {
          name: fullName.trim(),
          email: email.trim(),
          contact: normalizeIndianMobile(mobileNumber) || mobileNumber.trim(),
        },
        notes: {
          booking_code: orderJson.booking_code,
          enquiry_code: orderJson.enquiry_code,
          category: paymentSummary.categoryLabel,
        },
        theme: {
          color: "#082D4A",
        },
        modal: {
          ondismiss: () => {
            setPayingOnline(false);
          },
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
                booking_code: orderJson.booking_code,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyJson = await verifyRes.json();
            if (!verifyRes.ok) {
              throw new Error(verifyJson.error || "Payment verification failed.");
            }
            router.push(
              `/booking/confirmation?code=${encodeURIComponent(
                verifyJson.booking_code
              )}&token=${encodeURIComponent(verifyJson.confirmation_token)}`
            );
          } catch (verifyErr) {
            setStatusNotice({
              type: "error",
              message:
                verifyErr instanceof Error
                  ? verifyErr.message
                  : "Server verification failed.",
            });
            setPayingOnline(false);
          }
        },
      });

      rzp.on("payment.failed", async (resp) => {
        await fetch("/api/payments/failed", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            booking_code: orderJson.booking_code,
            razorpay_order_id: orderJson.order_id,
            reason: resp?.error?.description || "Payment failed in checkout",
          }),
        }).catch(() => {});
        router.push(
          `/booking/payment-failed?code=${encodeURIComponent(
            orderJson.booking_code
          )}&reason=${encodeURIComponent(
            resp?.error?.description || "Payment Failed"
          )}`
        );
      });

      rzp.open();
    } catch {
      setStatusNotice({
        type: "error",
        message: "Network error starting Razorpay checkout. Please try again.",
      });
      setPayingOnline(false);
    }
  }

  async function handleIndicatePayment() {
    if (!paymentSummary) return;
    setStatusNotice(null);
    setIndicatingPayment(true);

    try {
      const res = await fetch("/api/bookings/indicate-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          booking_code: paymentSummary.bookingCode,
          indication_note: indicationNote.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Unable to submit payment indication.");
      }
      setIndicatedBooking({
        booking_code: json.booking_code,
        payment_status: json.payment_status,
        whatsapp_url: json.whatsapp_url,
      });
      showToast({
        title: "Payment Indication Submitted",
        description: `Status: ${json.payment_status}. Please notify Admin via WhatsApp.`,
        type: "success",
      });
    } catch (err) {
      setStatusNotice({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Failed to record payment indication.",
      });
    } finally {
      setIndicatingPayment(false);
    }
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
      />

      {/* 1. HERO SECTION */}
      <section className="border-b border-[#E1E8EF] bg-white py-8 sm:py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
            {/* LEFT COLUMN: Hero Value Proposition */}
            <div className="space-y-6 pt-1">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E1E8EF] bg-[#F5F8FB] px-4 py-1.5 text-xs font-bold tracking-wide text-[#082D4A]">
                <ShieldCheck className="h-4 w-4 text-[#20A45A]" />
                VakilforYou Legal Technology Platform
              </div>

              <div className="space-y-3">
                <h1 className="font-serif text-3xl font-extrabold leading-[1.12] tracking-tight text-[#082D4A] sm:text-5xl lg:text-[52px]">
                  Online Lawyer Consultation
                </h1>

                <div className="inline-flex flex-wrap items-baseline gap-2.5 rounded-2xl border border-[#20A45A]/30 bg-[#20A45A]/10 px-5 py-3">
                  <span className="text-base font-bold text-[#082D4A] sm:text-lg">
                    Starting at
                  </span>
                  <span className="text-3xl font-black tracking-tight text-[#20A45A] sm:text-4xl">
                    ₹{FIXED_CONSULTATION_FEE_INR}
                  </span>
                </div>
              </div>

              {/* Three Benefit Points with Check Icons */}
              <ul className="space-y-3.5 pt-1 text-sm font-medium text-[#233547] sm:text-base">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#20A45A]/15 text-[#20A45A]">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                  <span>
                    Get personalized legal guidance from qualified lawyers.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#20A45A]/15 text-[#20A45A]">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                  <span>Confidential and secure consultations.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#20A45A]/15 text-[#20A45A]">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                  <span>Easy online consultation booking.</span>
                </li>
              </ul>

              {/* 2. LAWYER AVAILABILITY & TRUST CARDS */}
              <div className="grid gap-3 pt-2 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#E1E8EF] bg-[#F5F8FB] p-4 transition hover:border-[#0B3656]/40">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#082D4A] text-white">
                      <Users className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#20A45A]">
                        Available Lawyers
                      </p>
                      <p className="text-sm font-extrabold text-[#082D4A]">
                        {verifiedProfessionalsCount > 0
                          ? `${verifiedProfessionalsCount} Verified Advocates`
                          : "Verified Advocate Network"}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2.5 text-xs text-[#233547]">
                    Qualified legal professionals empanelled across practice areas.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E1E8EF] bg-[#F5F8FB] p-4 transition hover:border-[#0B3656]/40">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#082D4A] text-white">
                      <CalendarCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#20A45A]">
                        Ongoing Consultations
                      </p>
                      <p className="text-sm font-extrabold text-[#082D4A]">
                        Structured Case Intake
                      </p>
                    </div>
                  </div>
                  <p className="mt-2.5 text-xs text-[#233547]">
                    Scheduled 10:00 AM – 11:00 PM IST with verified booking IDs.
                  </p>
                </div>
              </div>

              {/* A. LIVE ACTIVITY INDICATORS (Editable Sample / Configurable Metrics) */}
              {stats.show_live_activity && (
                <div className="space-y-2.5 pt-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="inline-flex items-center gap-2.5 rounded-full border border-[#E1E8EF] bg-white px-4 py-2 shadow-xs">
                      <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#20A45A] ring-4 ring-[#20A45A]/20" />
                      <span className="text-xs font-extrabold text-[#082D4A]">
                        {stats.lawyers_online_count}
                      </span>
                      <span className="text-xs font-medium text-[#233547]">
                        {stats.lawyers_online_label}
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-full border border-[#E1E8EF] bg-white px-4 py-2 shadow-xs">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#20A45A] text-white">
                        <Phone className="h-3 w-3" />
                      </span>
                      <span className="text-xs font-extrabold text-[#082D4A]">
                        {stats.active_calls_count}
                      </span>
                      <span className="text-xs font-medium text-[#233547]">
                        {stats.active_calls_label}
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-full border border-[#E1E8EF] bg-white px-4 py-2 shadow-xs">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#082D4A] text-white">
                        <MessageCircle className="h-3 w-3" />
                      </span>
                      <span className="text-xs font-extrabold text-[#082D4A]">
                        {stats.active_chats_count}
                      </span>
                      <span className="text-xs font-medium text-[#233547]">
                        {stats.active_chats_label}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-neutral-500">
                    Indicative platform activity metrics (configurable from Admin Dashboard).
                  </p>
                </div>
              )}

              {/* B. TRUST & EXPERIENCE STATISTICS (Editable 2x2 Grid Card) */}
              {stats.show_trust_stats && (
                <div className="rounded-2xl border border-[#E1E8EF] bg-white p-5 shadow-xs">
                  <div className="grid grid-cols-2 gap-4 sm:gap-5">
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#F5BD36]">
                        <Star className="h-5 w-5 fill-[#F5BD36]" />
                      </span>
                      <div>
                        <p className="text-lg font-extrabold leading-tight text-[#082D4A]">
                          {stats.rating_value}
                        </p>
                        <p className="text-xs text-[#233547]">
                          {stats.rating_label}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-[#082D4A]">
                        <Scale className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-lg font-extrabold leading-tight text-[#082D4A]">
                          {stats.experienced_lawyers_value}
                        </p>
                        <p className="text-xs text-[#233547]">
                          {stats.experienced_lawyers_label}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F8FB] text-[#082D4A]">
                        <Users className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-lg font-extrabold leading-tight text-[#082D4A]">
                          {stats.satisfied_clients_value}
                        </p>
                        <p className="text-xs text-[#233547]">
                          {stats.satisfied_clients_label}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#20A45A]">
                        <CalendarCheck className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-lg font-extrabold leading-tight text-[#082D4A]">
                          {stats.years_experience_value}
                        </p>
                        <p className="text-xs text-[#233547]">
                          {stats.years_experience_label}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Genuine Verified Reviews Card ONLY if verified DB testimonials exist */}
              {testimonials.length > 0 && (
                <div className="rounded-2xl border border-[#E1E8EF] bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#082D4A]">
                      <Star className="h-4 w-4 fill-[#F5BD36] text-[#F5BD36]" />
                      Verified Client Feedback
                    </span>
                    <span className="text-[11px] font-semibold text-[#20A45A]">
                      Published Experiences
                    </span>
                  </div>
                  <p className="mt-2 text-xs italic leading-relaxed text-[#233547]">
                    &ldquo;{testimonials[0].content}&rdquo;
                  </p>
                  <p className="mt-1.5 text-[11px] font-bold text-[#082D4A]">
                    — {testimonials[0].client_name}
                    {testimonials[0].client_role_or_city
                      ? `, ${testimonials[0].client_role_or_city}`
                      : ""}
                  </p>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: 3. ₹99 CONSULTATION FORM & 6. PAYMENT SUMMARY */}
            <div
              id="consultation-form-card"
              ref={formCardRef}
              className="w-full"
            >
              <div className="rounded-3xl border border-[#E1E8EF] bg-white p-5 shadow-[0_18px_48px_rgba(8,45,74,0.10)] sm:p-7">
                <div className="border-b border-[#E1E8EF] pb-4">
                  <h2 className="font-serif text-2xl font-bold text-[#082D4A]">
                    Get Expert Legal Consultation
                  </h2>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#20A45A]/30 bg-[#20A45A]/10 px-4 py-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#082D4A]">
                      Consultation Starting at
                    </span>
                    <span className="text-xl font-black text-[#20A45A]">
                      ₹{FIXED_CONSULTATION_FEE_INR}
                    </span>
                  </div>
                </div>

                {!paymentSummary ? (
                  <form onSubmit={handlePrepareSummary} className="mt-5 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="ttl-name"
                          className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#082D4A]"
                        >
                          Full Name *
                        </label>
                        <input
                          id="ttl-name"
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            setFieldErrors((p) => ({ ...p, fullName: "" }));
                          }}
                          placeholder="Enter your full name"
                          className="w-full rounded-xl border border-[#E1E8EF] bg-[#F5F8FB] px-3.5 py-2.5 text-sm text-[#233547] placeholder-neutral-400 outline-none transition focus:border-[#082D4A] focus:bg-white"
                        />
                        {fieldErrors.fullName && (
                          <p className="mt-1 text-[11px] font-medium text-red-600">
                            {fieldErrors.fullName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="ttl-mobile"
                          className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#082D4A]"
                        >
                          Mobile Number *
                        </label>
                        <input
                          id="ttl-mobile"
                          type="tel"
                          required
                          value={mobileNumber}
                          onChange={(e) => {
                            setMobileNumber(e.target.value);
                            setFieldErrors((p) => ({ ...p, mobileNumber: "" }));
                          }}
                          placeholder="10-digit mobile number"
                          className="w-full rounded-xl border border-[#E1E8EF] bg-[#F5F8FB] px-3.5 py-2.5 text-sm text-[#233547] placeholder-neutral-400 outline-none transition focus:border-[#082D4A] focus:bg-white"
                        />
                        {fieldErrors.mobileNumber && (
                          <p className="mt-1 text-[11px] font-medium text-red-600">
                            {fieldErrors.mobileNumber}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="ttl-email"
                          className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#082D4A]"
                        >
                          Email Address *
                        </label>
                        <input
                          id="ttl-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            setFieldErrors((p) => ({ ...p, email: "" }));
                          }}
                          placeholder="name@example.com"
                          className="w-full rounded-xl border border-[#E1E8EF] bg-[#F5F8FB] px-3.5 py-2.5 text-sm text-[#233547] placeholder-neutral-400 outline-none transition focus:border-[#082D4A] focus:bg-white"
                        />
                        {fieldErrors.email && (
                          <p className="mt-1 text-[11px] font-medium text-red-600">
                            {fieldErrors.email}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="ttl-language"
                          className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#082D4A]"
                        >
                          Preferred Language *
                        </label>
                        <select
                          id="ttl-language"
                          value={preferredLanguage}
                          onChange={(e) => setPreferredLanguage(e.target.value)}
                          className="w-full rounded-xl border border-[#E1E8EF] bg-[#F5F8FB] px-3.5 py-2.5 text-sm font-medium text-[#233547] outline-none transition focus:border-[#082D4A] focus:bg-white"
                        >
                          {TALK_TO_LAWYER_LANGUAGES.map((lang) => (
                            <option key={lang} value={lang}>
                              {lang}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="ttl-category"
                        className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#082D4A]"
                      >
                        Select Legal Problem *
                      </label>
                      <select
                        id="ttl-category"
                        value={legalCategory}
                        onChange={(e) =>
                          setLegalCategory(e.target.value as TalkToLawyerCategory)
                        }
                        className="w-full rounded-xl border border-[#E1E8EF] bg-[#F5F8FB] px-3.5 py-2.5 text-sm font-semibold text-[#082D4A] outline-none transition focus:border-[#082D4A] focus:bg-white"
                      >
                        {TALK_TO_LAWYER_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    {legalCategory === "Other Legal Problems" && (
                      <div>
                        <label
                          htmlFor="ttl-other-problem"
                          className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#082D4A]"
                        >
                          Specify Other Legal Problem *
                        </label>
                        <input
                          ref={otherInputRef}
                          id="ttl-other-problem"
                          type="text"
                          required
                          value={otherProblemDetails}
                          onChange={(e) => {
                            setOtherProblemDetails(e.target.value);
                            setFieldErrors((p) => ({
                              ...p,
                              otherProblemDetails: "",
                            }));
                          }}
                          placeholder="e.g., Tax Notice, Cheque Recovery, Documentation..."
                          className="w-full rounded-xl border border-[#20A45A]/50 bg-[#F5F8FB] px-3.5 py-2.5 text-sm text-[#233547] outline-none focus:border-[#082D4A] focus:bg-white"
                        />
                        {fieldErrors.otherProblemDetails && (
                          <p className="mt-1 text-[11px] font-medium text-red-600">
                            {fieldErrors.otherProblemDetails}
                          </p>
                        )}
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="ttl-description"
                        className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#082D4A]"
                      >
                        Describe Your Legal Problem *
                      </label>
                      <textarea
                        id="ttl-description"
                        rows={3}
                        required
                        value={problemDescription}
                        onChange={(e) => {
                          setProblemDescription(e.target.value);
                          setFieldErrors((p) => ({ ...p, problemDescription: "" }));
                        }}
                        placeholder="Briefly summarize your legal issue, dates, or what guidance you need..."
                        className="w-full rounded-xl border border-[#E1E8EF] bg-[#F5F8FB] px-3.5 py-2.5 text-sm text-[#233547] placeholder-neutral-400 outline-none transition focus:border-[#082D4A] focus:bg-white"
                      />
                      {fieldErrors.problemDescription && (
                        <p className="mt-1 text-[11px] font-medium text-red-600">
                          {fieldErrors.problemDescription}
                        </p>
                      )}
                    </div>

                    {/* WhatsApp Update Preference */}
                    <label
                      htmlFor="ttl-whatsapp-consent"
                      className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E1E8EF] bg-[#F5F8FB] px-4 py-3"
                    >
                      <span className="flex items-center gap-2.5 text-xs font-semibold text-[#082D4A]">
                        <MessageCircle className="h-4 w-4 shrink-0 text-[#20A45A]" />
                        Get easy updates through WhatsApp
                      </span>
                      <input
                        id="ttl-whatsapp-consent"
                        type="checkbox"
                        checked={whatsappConsent}
                        onChange={(e) => setWhatsappConsent(e.target.checked)}
                        className="h-4 w-4 rounded accent-[#20A45A]"
                      />
                    </label>

                    {statusNotice && (
                      <div
                        className={`flex items-start gap-2 rounded-xl border p-3.5 text-xs leading-relaxed ${
                          statusNotice.type === "info"
                            ? "border-amber-300 bg-amber-50 text-amber-900"
                            : "border-red-300 bg-red-50 text-red-800"
                        }`}
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{statusNotice.message}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#082D4A] px-6 py-4 text-sm font-extrabold tracking-wide text-white shadow-lg transition hover:bg-[#0B3656] disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Saving Consultation Details...
                        </>
                      ) : (
                        <>
                          Consult Now – ₹{FIXED_CONSULTATION_FEE_INR}
                          <ArrowRight className="h-4 w-4 text-[#20A45A]" />
                        </>
                      )}
                    </button>

                    <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-[#233547]/75">
                      <Lock className="h-3.5 w-3.5 text-[#082D4A]" />
                      Confidential intake • ₹{FIXED_CONSULTATION_FEE_INR} fixed fee • No hidden charges
                    </p>
                  </form>
                ) : (
                  /* 6. CLEAR ₹99 PAYMENT SUMMARY STEP */
                  <div className="mt-5 space-y-5">
                    <div className="rounded-2xl border border-[#E1E8EF] bg-[#F5F8FB] p-4 space-y-2.5 text-xs text-[#233547]">
                      <div className="flex items-center justify-between border-b border-[#E1E8EF] pb-2">
                        <span className="font-bold uppercase tracking-wider text-[#082D4A]">
                          Booking Reference
                        </span>
                        <span className="font-mono text-sm font-extrabold text-[#082D4A]">
                          {paymentSummary.bookingCode}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-neutral-500">Client Name</span>
                        <span className="font-bold text-[#082D4A]">{fullName}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-neutral-500">Mobile &amp; Email</span>
                        <span className="font-semibold text-right">
                          {mobileNumber} • {email}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-neutral-500">Legal Problem</span>
                        <span className="font-bold text-[#082D4A] text-right">
                          {paymentSummary.categoryLabel}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-neutral-500">Language</span>
                        <span className="font-semibold">{preferredLanguage}</span>
                      </div>
                      <div className="flex items-center justify-between border-t border-[#E1E8EF] pt-2.5">
                        <span className="text-sm font-bold text-[#082D4A]">
                          Consultation Fee
                        </span>
                        <span className="text-xl font-black text-[#20A45A]">
                          ₹{FIXED_CONSULTATION_FEE_INR}
                        </span>
                      </div>
                    </div>

                    {statusNotice && (
                      <div
                        className={`flex items-start gap-2 rounded-xl border p-3.5 text-xs leading-relaxed ${
                          statusNotice.type === "info"
                            ? "border-amber-300 bg-amber-50 text-amber-900"
                            : "border-red-300 bg-red-50 text-red-800"
                        }`}
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{statusNotice.message}</span>
                      </div>
                    )}

                    {/* Primary Gateway Payment Action */}
                    <button
                      type="button"
                      disabled={payingOnline}
                      onClick={handleRazorpayCheckout}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#082D4A] px-6 py-4 text-sm font-extrabold text-white shadow-lg transition hover:bg-[#0B3656] disabled:opacity-60"
                    >
                      {payingOnline ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Opening Secure Payment...
                        </>
                      ) : (
                        <>
                          <CreditCard className="h-4 w-4 text-[#20A45A]" />
                          Pay ₹{FIXED_CONSULTATION_FEE_INR} Online (UPI / Card / NetBanking)
                        </>
                      )}
                    </button>

                    {/* Manual Payment Indication & WhatsApp Notification */}
                    {indicatedBooking ? (
                      <div className="space-y-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-[#082D4A]">
                            Booking ID: {indicatedBooking.booking_code}
                          </span>
                          <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-[10px] font-bold text-amber-950">
                            {indicatedBooking.payment_status}
                          </span>
                        </div>
                        <p className="leading-relaxed text-[#233547]">
                          Your ₹{FIXED_CONSULTATION_FEE_INR} payment indication is
                          recorded as <strong>Payment Pending Verification</strong>.
                          Notify Admin on WhatsApp so we can verify and confirm your
                          consultation:
                        </p>
                        <a
                          href={indicatedBooking.whatsapp_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#20A45A] px-4 py-3 text-xs font-extrabold text-white shadow transition hover:bg-[#188c4b]"
                        >
                          <MessageCircle className="h-4 w-4" />
                          Send WhatsApp Confirmation to Admin
                        </a>
                      </div>
                    ) : (
                      <div className="space-y-2.5 rounded-2xl border border-dashed border-[#E1E8EF] bg-[#F5F8FB] p-4">
                        <p className="text-[11px] font-bold text-[#082D4A]">
                          Completed ₹{FIXED_CONSULTATION_FEE_INR} Transfer Manually?
                          Submit Payment Indication
                        </p>
                        <input
                          type="text"
                          value={indicationNote}
                          onChange={(e) => setIndicationNote(e.target.value)}
                          placeholder="Optional UPI / Transaction Reference ID"
                          className="w-full rounded-xl border border-[#E1E8EF] bg-white px-3 py-2 text-xs text-[#233547] outline-none focus:border-[#082D4A]"
                        />
                        <button
                          type="button"
                          disabled={indicatingPayment}
                          onClick={handleIndicatePayment}
                          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#082D4A] bg-white px-4 py-2.5 text-xs font-bold text-[#082D4A] transition hover:bg-[#082D4A] hover:text-white disabled:opacity-60"
                        >
                          {indicatingPayment ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              Recording Indication...
                            </>
                          ) : (
                            <>
                              <Receipt className="h-3.5 w-3.5" />
                              Submit ₹{FIXED_CONSULTATION_FEE_INR} Payment Indication
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setPaymentSummary(null)}
                      className="text-xs font-semibold text-[#082D4A] underline hover:text-[#20A45A]"
                    >
                      ← Edit Consultation Details
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. LEGAL PROBLEM CATEGORY SELECTION (Visual Selectable Tiles, NO category pricing) */}
      <section
        id="consultation-categories"
        className="border-b border-[#E1E8EF] bg-[#F5F8FB] py-14 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#20A45A]">
                <Sparkles className="h-3.5 w-3.5" />
                Choose Your Legal Topic
              </span>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#082D4A] sm:text-4xl">
                Select Your Legal Problem Category
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#233547]">
                Tap any category below to pre-select it in the consultation form.
                All legal categories are covered under the same ₹{FIXED_CONSULTATION_FEE_INR}{" "}
                consultation fee.
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {CATEGORY_CARDS.map((cat) => {
              const Icon = cat.icon;
              const isSelected = legalCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => handleSelectCategoryTile(cat.name)}
                  aria-pressed={isSelected}
                  className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition sm:p-5 ${
                    isSelected
                      ? "border-[#082D4A] bg-white shadow-md ring-2 ring-[#20A45A]"
                      : "border-[#E1E8EF] bg-white hover:-translate-y-0.5 hover:border-[#0B3656] hover:shadow-md"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${
                          isSelected
                            ? "bg-[#20A45A] text-white"
                            : "bg-[#082D4A] text-white group-hover:bg-[#0B3656]"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      {isSelected && (
                        <span className="rounded-full bg-[#20A45A]/15 px-2.5 py-0.5 text-[10px] font-extrabold text-[#20A45A]">
                          Selected
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3.5 font-serif text-base font-bold text-[#082D4A] sm:text-lg">
                      {cat.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#233547]/85">
                      {cat.summary}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#082D4A] group-hover:text-[#20A45A]">
                    {isSelected ? "Active Category" : "Select Category"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. DESCRIBE YOUR LEGAL PROBLEM + INTEGRATED EVIDENCE & VOICE UPLOAD */}
      <section
        id="describe-problem"
        className="border-b border-[#E1E8EF] bg-white py-14 sm:py-16"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[#E1E8EF] bg-[#F5F8FB] p-6 shadow-xs sm:p-10">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#082D4A] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                Custom Problem Intake
              </span>
              <h2 className="mt-3 font-serif text-2xl font-bold text-[#082D4A] sm:text-3xl">
                Can&apos;t Find Your Problem?
              </h2>
              <p className="mt-2 text-sm text-[#233547]">
                Describe your legal issue, and our team will help you find the
                right legal consultation.
              </p>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="cant-find-description"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#082D4A]"
                >
                  Explain Your Legal Issue *
                </label>
                <textarea
                  id="cant-find-description"
                  rows={4}
                  value={problemDescription}
                  onChange={(e) => {
                    setProblemDescription(e.target.value);
                    setFieldErrors((p) => ({ ...p, problemDescription: "" }));
                  }}
                  placeholder="Write your query, notice summary, police station/court city, or specific question here..."
                  className="w-full rounded-2xl border border-[#E1E8EF] bg-white px-4 py-3 text-sm text-[#233547] placeholder-neutral-400 outline-none focus:border-[#082D4A]"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <PrivateFileUploader
                  label="Attach Supporting Documents / Photos (Optional)"
                  hint="PDF, JPG, PNG, WebP stored privately for consultation review"
                  bucket="client-uploads"
                  folder="talk-to-lawyer"
                  accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/*"
                  multiple
                  maxFiles={5}
                  value={evidencePaths}
                  onChange={setEvidencePaths}
                />
                <VoiceMessageInput
                  label="Record or Upload Voice Note (Optional)"
                  value={voicePath}
                  onChange={setVoicePath}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <p className="flex items-center gap-2 text-xs text-[#233547]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#20A45A]" />
                  Synced automatically with your ₹{FIXED_CONSULTATION_FEE_INR}{" "}
                  consultation form above.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (!legalCategory) setLegalCategory("Other Legal Problems");
                    scrollToConsultationForm();
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#082D4A] px-6 py-3 text-sm font-bold text-white shadow transition hover:bg-[#0B3656]"
                >
                  Continue to Consult Now – ₹{FIXED_CONSULTATION_FEE_INR}
                  <ArrowRight className="h-4 w-4 text-[#20A45A]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-[#082D4A] py-14 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#20A45A]">
              Simple 4-Step Process
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
              How Online Consultation Works
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-white/15 bg-[#0B3656] p-6 transition hover:border-[#20A45A]"
              >
                <span className="font-mono text-2xl font-black text-[#20A45A]">
                  {item.step}
                </span>
                <h3 className="mt-3 font-serif text-lg font-bold">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-neutral-300">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQS */}
      <section className="border-b border-[#E1E8EF] bg-[#F5F8FB] py-14 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#20A45A]">
              Helpful Answers
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#082D4A] sm:text-4xl">
              Frequently Asked Questions
            </h2>
          </div>
          <FaqAccordion faqs={faqs} />
        </div>
      </section>

      {/* DESKTOP & GENERAL FINAL CONSULTATION CTA */}
      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 rounded-3xl border border-[#E1E8EF] bg-gradient-to-r from-[#082D4A] to-[#0B3656] p-8 text-center text-white shadow-xl sm:flex-row sm:p-10 sm:text-left">
            <div className="space-y-2">
              <span className="inline-block rounded-full bg-[#20A45A]/20 px-3 py-1 text-xs font-extrabold text-[#20A45A]">
                Consultation Starting at ₹{FIXED_CONSULTATION_FEE_INR}
              </span>
              <h2 className="font-serif text-2xl font-bold sm:text-3xl">
                Ready to Discuss Your Legal Matter?
              </h2>
              <p className="max-w-xl text-xs text-neutral-300 sm:text-sm">
                Submit your consultation details online or call our helpline at{" "}
                <strong className="text-white">{contactPhone}</strong>.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={scrollToConsultationForm}
                className="inline-flex items-center gap-2 rounded-xl bg-[#20A45A] px-6 py-3.5 text-sm font-extrabold text-white shadow transition hover:bg-[#198c4b]"
              >
                Consult Now – ₹{FIXED_CONSULTATION_FEE_INR}
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href={`tel:${contactPhone}`}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3.5 text-sm font-bold text-white transition hover:border-[#20A45A]"
              >
                <Phone className="h-4 w-4" />
                Call Now
              </a>
              <WhatsAppButton
                whatsappNumber={whatsappNumber || contactPhone}
                label="WhatsApp"
                className="px-5 py-3.5 text-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7. STICKY BOTTOM CONSULT NOW BUTTON – MOBILE ONLY */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E1E8EF] bg-white/95 px-4 py-3 shadow-[0_-8px_24px_rgba(8,45,74,0.12)] backdrop-blur-md md:hidden">
        <button
          type="button"
          onClick={scrollToConsultationForm}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#082D4A] px-5 py-3.5 text-sm font-extrabold text-white shadow-md transition active:scale-[0.99] hover:bg-[#0B3656]"
        >
          <span>Consult Now – ₹{FIXED_CONSULTATION_FEE_INR}</span>
          <ArrowRight className="h-4 w-4 text-[#20A45A]" />
        </button>
      </div>
    </>
  );
}
