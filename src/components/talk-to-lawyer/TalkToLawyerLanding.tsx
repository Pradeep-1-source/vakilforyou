"use client";

import React, { useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CalendarCheck,
  Check,
  CheckCircle2,
  FileWarning,
  Gavel,
  Home,
  Laptop,
  Loader2,
  Lock,
  MessageCircle,
  Phone,
  Receipt,
  Scale,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import {
  FIXED_CONSULTATION_FEE_INR,
  TALK_TO_LAWYER_CATEGORIES,
  TALK_TO_LAWYER_LANGUAGES,
  type TalkToLawyerCategory,
} from "@/lib/talk-to-lawyer-constants";
import type { FAQ } from "@/types/database";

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
  prefillUser?: {
    fullName?: string;
    phone?: string;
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
    name: "Civil Law",
    summary: "Injunctions, recovery suits, contracts, and civil legal disputes.",
    icon: Scale,
  },
  {
    name: "Property Law",
    summary: "Land disputes, title verification, tenant conflicts, and RERA issues.",
    icon: Home,
  },
  {
    name: "Family Law",
    summary: "Child custody, maintenance, guardianship, and domestic disputes.",
    icon: Users,
  },
  {
    name: "Divorce Matters",
    summary: "Mutual consent divorce, contested petitions, and alimony advice.",
    icon: Gavel,
  },
  {
    name: "Corporate Law",
    summary: "Company agreements, board compliance, director & shareholder disputes.",
    icon: Building2,
  },
  {
    name: "Cyber Crime",
    summary: "UPI/banking fraud, online harassment, hacking, and IT Act complaints.",
    icon: Laptop,
  },
  {
    name: "Consumer Protection",
    summary: "Defective services, e-commerce grievances, and Consumer Commission claims.",
    icon: FileWarning,
  },
  {
    name: "Labour Law",
    summary: "Wrongful termination, unpaid salary, employment contracts, and PF issues.",
    icon: Briefcase,
  },
  {
    name: "Tax Matters",
    summary: "GST notices, income tax queries, assessment replies, and appeals.",
    icon: Receipt,
  },
  {
    name: "Other Legal Issues",
    summary: "Legal notices, documentation, affidavits, or general legal queries.",
    icon: Scale,
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Select Legal Category & Language",
    desc: "Choose your legal area and preferred language from the consultation card.",
  },
  {
    step: "02",
    title: "Enter Name & Mobile Number",
    desc: "Provide your contact details and opt in for WhatsApp updates if desired.",
  },
  {
    step: "03",
    title: "Complete ₹99 Secure Payment",
    desc: "Pay the fixed ₹99 fee securely via Razorpay UPI, Cards, or Net Banking.",
  },
  {
    step: "04",
    title: "Verified Confirmation & Guidance",
    desc: "Receive your unique Consultation Reference ID immediately after server verification.",
  },
];

export function TalkToLawyerLanding({
  faqs,
  initialCategory = "Criminal Law",
  prefillUser,
  contactPhone,
}: TalkToLawyerLandingProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [mobileNumber, setMobileNumber] = useState(prefillUser?.phone ?? "");
  const [fullName, setFullName] = useState(prefillUser?.fullName ?? "");
  const [legalCategory, setLegalCategory] = useState<TalkToLawyerCategory>(
    initialCategory
  );
  const [preferredLanguage, setPreferredLanguage] = useState<string>("English");
  const [whatsappConsent, setWhatsappConsent] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{
    type: "error" | "info";
    message: string;
  } | null>(null);

  function selectCategoryAndScroll(cat: TalkToLawyerCategory) {
    setLegalCategory(cat);
    const el = document.getElementById("consultation-form-card");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  async function handleConsultNow(e: React.FormEvent) {
    e.preventDefault();
    setStatusNotice(null);

    if (!mobileNumber.trim() || mobileNumber.replace(/\D/g, "").length < 8) {
      showToast({
        title: "Valid Mobile Number Required",
        description: "Please enter a valid 10-digit mobile number.",
        type: "error",
      });
      return;
    }

    if (fullName.trim().length < 2) {
      showToast({
        title: "Full Name Required",
        description: "Please enter your full name.",
        type: "error",
      });
      return;
    }

    setSubmitting(true);
    try {
      const orderRes = await fetch("/api/talk-to-a-lawyer/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          mobile_number: mobileNumber.trim(),
          legal_category: legalCategory,
          preferred_language: preferredLanguage,
          whatsapp_consent: whatsappConsent,
        }),
      });

      const orderJson = await orderRes.json();

      if (!orderRes.ok) {
        setStatusNotice({
          type: orderJson.enquiry_saved ? "info" : "error",
          message:
            orderJson.error ||
            "Unable to start payment order. Please try again.",
        });
        showToast({
          title: orderJson.enquiry_saved
            ? "Enquiry Saved — Payment Setup Needed"
            : "Consultation Error",
          description: orderJson.error,
          type: orderJson.enquiry_saved ? "info" : "error",
        });
        setSubmitting(false);
        return;
      }

      if (!window.Razorpay) {
        setStatusNotice({
          type: "error",
          message:
            "Razorpay Checkout script is still loading or blocked by browser settings. Please retry in a moment.",
        });
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderJson.key_id,
        amount: orderJson.amount_paise,
        currency: orderJson.currency,
        name: "VakilforYou",
        description: `${legalCategory} — Online Consultation (₹${FIXED_CONSULTATION_FEE_INR})`,
        image: "/images/vakilforyou-logo.jpg",
        order_id: orderJson.order_id,
        prefill: {
          name: fullName.trim(),
          contact: mobileNumber.trim(),
        },
        notes: {
          booking_code: orderJson.booking_code,
          enquiry_code: orderJson.enquiry_code,
          category: legalCategory,
        },
        theme: {
          color: "#092B50",
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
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
            setSubmitting(false);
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
          )}&reason=${encodeURIComponent(resp?.error?.description || "Payment Failed")}`
        );
      });

      rzp.open();
    } catch {
      setStatusNotice({
        type: "error",
        message: "Network error initiating consultation. Please try again.",
      });
      setSubmitting(false);
    }
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
      />

      {/* HERO SECTION: Clean White Two-Column Layout (60% Left / 40% Right) */}
      <section className="relative border-b border-neutral-200 bg-white py-10 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-12">
            {/* LEFT SIDE (60% Width) */}
            <div className="animate-fade-in-up space-y-7 pt-1">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#F5BD36]/50 bg-[#FFFDF5] px-4 py-1.5 text-xs font-bold tracking-wide text-[#092B50] shadow-xs">
                <ShieldCheck className="h-4 w-4 text-[#d9a01c]" />
                Your Trusted Legal Assistance Platform
              </div>

              <div className="space-y-4">
                <h1 className="font-serif text-4xl font-extrabold leading-[1.1] tracking-tight text-[#092B50] sm:text-5xl lg:text-[54px]">
                  Online Lawyer Consultation
                </h1>

                <div className="inline-flex flex-wrap items-baseline gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-5 py-3">
                  <span className="text-base font-bold text-[#092B50] sm:text-lg">
                    Starting at
                  </span>
                  <span className="text-3xl font-black tracking-tight text-[#15803D] sm:text-4xl">
                    ₹{FIXED_CONSULTATION_FEE_INR}
                  </span>
                </div>
              </div>

              {/* Supporting Check Points */}
              <ul className="space-y-3.5 pt-1 text-sm font-medium text-neutral-700 sm:text-base">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[#15803D]">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                  <span>
                    Get professional legal guidance for your legal concerns.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[#15803D]">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                  <span>
                    Confidential handling of your consultation information.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[#15803D]">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                  <span>Easy online consultation request process.</span>
                </li>
              </ul>

              {/* 3 Clean Info Cards Below Points */}
              <div className="grid gap-3 pt-2 sm:grid-cols-3">
                <div className="rounded-2xl border border-neutral-200 bg-[#FFFDF5] p-4 shadow-xs transition hover:border-[#F5BD36]">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#092B50] text-[#F5BD36]">
                    <Scale className="h-4 w-4" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-[#092B50]">
                    Legal Assistance
                  </p>
                  <p className="mt-1 text-xs text-neutral-600">
                    Structured legal clarity across personal and business matters.
                  </p>
                </div>

                <div className="rounded-2xl border border-neutral-200 bg-[#F7FAFF] p-4 shadow-xs transition hover:border-[#092B50]/40">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#092B50] text-[#F5BD36]">
                    <Briefcase className="h-4 w-4" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-[#092B50]">
                    Multiple Legal Categories
                  </p>
                  <p className="mt-1 text-xs text-neutral-600">
                    Criminal, Civil, Property, Family, Cyber, Corporate &amp; Tax.
                  </p>
                </div>

                <div className="rounded-2xl border border-neutral-200 bg-[#FFFDF5] p-4 shadow-xs transition hover:border-[#F5BD36]">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#092B50] text-[#F5BD36]">
                    <CalendarCheck className="h-4 w-4" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-[#092B50]">
                    Easy Consultation Booking
                  </p>
                  <p className="mt-1 text-xs text-neutral-600">
                    Quick form, fixed ₹99 fee, and verified reference confirmation.
                  </p>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE (40% Width): Floating White Consultation Card */}
            <div id="consultation-form-card" className="w-full">
              <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-[0_20px_50px_rgba(9,43,80,0.12)] sm:p-8">
                <div className="border-b border-neutral-100 pb-4">
                  <h2 className="font-serif text-2xl font-bold text-[#092B50]">
                    Get Expert Legal Consultation
                  </h2>
                  <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#092B50]">
                      Consultation Fee:
                    </span>
                    <span className="text-xl font-black text-[#15803D]">
                      ₹{FIXED_CONSULTATION_FEE_INR} ONLY
                    </span>
                  </div>
                </div>

                <form onSubmit={handleConsultNow} className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="ttl-mobile"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#092B50]"
                    >
                      1. Mobile Number *
                    </label>
                    <input
                      id="ttl-mobile"
                      type="tel"
                      required
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="Enter 10-digit mobile number"
                      className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm text-[#050505] placeholder-neutral-400 outline-none transition focus:border-[#092B50] focus:ring-2 focus:ring-[#092B50]/10"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ttl-name"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#092B50]"
                    >
                      2. Full Name *
                    </label>
                    <input
                      id="ttl-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm text-[#050505] placeholder-neutral-400 outline-none transition focus:border-[#092B50] focus:ring-2 focus:ring-[#092B50]/10"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ttl-category"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#092B50]"
                    >
                      3. Select Legal Category *
                    </label>
                    <select
                      id="ttl-category"
                      value={legalCategory}
                      onChange={(e) =>
                        setLegalCategory(e.target.value as TalkToLawyerCategory)
                      }
                      className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm font-medium text-[#050505] outline-none transition focus:border-[#092B50] focus:ring-2 focus:ring-[#092B50]/10"
                    >
                      {TALK_TO_LAWYER_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat} (₹{FIXED_CONSULTATION_FEE_INR})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="ttl-language"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#092B50]"
                    >
                      4. Preferred Language *
                    </label>
                    <select
                      id="ttl-language"
                      value={preferredLanguage}
                      onChange={(e) => setPreferredLanguage(e.target.value)}
                      className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm font-medium text-[#050505] outline-none transition focus:border-[#092B50] focus:ring-2 focus:ring-[#092B50]/10"
                    >
                      {TALK_TO_LAWYER_LANGUAGES.map((lang) => (
                        <option key={lang} value={lang}>
                          {lang}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* WhatsApp Communication Consent Toggle */}
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-[#F7FAFF] px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <MessageCircle className="h-4 w-4 shrink-0 text-[#25D366]" />
                      <span className="text-xs font-semibold text-[#092B50]">
                        Get consultation updates on WhatsApp
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={whatsappConsent}
                      aria-label="WhatsApp communication consent"
                      onClick={() => setWhatsappConsent((v) => !v)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                        whatsappConsent ? "bg-[#15803D]" : "bg-neutral-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                          whatsappConsent ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  {statusNotice && (
                    <div
                      className={`rounded-xl border p-3.5 text-xs leading-relaxed ${
                        statusNotice.type === "info"
                          ? "border-amber-300 bg-amber-50 text-amber-900"
                          : "border-red-300 bg-red-50 text-red-800"
                      }`}
                    >
                      {statusNotice.message}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#092B50] px-6 py-4 text-sm font-extrabold uppercase tracking-wider text-white shadow-lg transition hover:bg-[#050505] disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Initiating ₹{FIXED_CONSULTATION_FEE_INR} Payment...
                      </>
                    ) : (
                      <>
                        CONSULT NOW
                        <ArrowRight className="h-4 w-4 text-[#F5BD36]" />
                      </>
                    )}
                  </button>

                  <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-neutral-500">
                    <Lock className="h-3.5 w-3.5 text-[#092B50]" />
                    Server-verified Razorpay checkout • 100% confidential
                  </p>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1 BELOW HERO: Why Choose Vakil For You? (Ivory Background) */}
      <section className="border-b border-neutral-200 bg-[#FFFDF5] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#d9a01c]">
              VakilforYou Standard
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#092B50] sm:text-4xl">
              Why Choose Vakil For You?
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: "Strict Confidentiality",
                desc: "Your personal contact details and legal problem summary are stored securely in private database records.",
              },
              {
                icon: Receipt,
                title: "Fixed ₹99 Consultation Fee",
                desc: "Single transparent ₹99 fee across all 11 legal categories without hidden charges or surprise upgrades.",
              },
              {
                icon: CheckCircle2,
                title: "Verified Payment Flow",
                desc: "Every transaction uses Razorpay server-side cryptographic verification before confirmation.",
              },
              {
                icon: Phone,
                title: "Multilingual & Accessible",
                desc: "Select your preferred Indian language and opt in for timely WhatsApp consultation coordination.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs transition hover:border-[#F5BD36]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#092B50] text-[#F5BD36]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-serif text-lg font-bold text-[#092B50]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-neutral-600">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 2 BELOW HERO: Legal Consultation Categories (White Background) */}
      <section
        id="consultation-categories"
        className="border-b border-neutral-200 bg-white py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#d9a01c]">
                Fixed ₹99 Across Every Area
              </span>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#092B50] sm:text-4xl">
                Legal Consultation Categories
              </h2>
            </div>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-extrabold text-[#15803D]">
              All Categories: ₹{FIXED_CONSULTATION_FEE_INR} ONLY
            </span>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {CATEGORY_CARDS.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => selectCategoryAndScroll(cat.name)}
                  className="group flex flex-col justify-between rounded-2xl border border-neutral-200 bg-[#F7FAFF] p-5 text-left transition hover:-translate-y-0.5 hover:border-[#092B50] hover:bg-white hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#092B50] text-[#F5BD36]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-extrabold text-[#15803D]">
                        ₹{FIXED_CONSULTATION_FEE_INR}
                      </span>
                    </div>
                    <h3 className="mt-4 font-serif text-lg font-bold text-[#092B50]">
                      {cat.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                      {cat.summary}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#092B50] group-hover:text-[#d9a01c]">
                    Consult Now
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3 BELOW HERO: How Online Consultation Works (Deep Navy Band) */}
      <section className="bg-[#092B50] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#F5BD36]">
              Simple 4-Step Flow
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
              How Online Consultation Works
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-white/15 bg-white/5 p-6 transition hover:border-[#F5BD36]"
              >
                <span className="font-mono text-2xl font-black text-[#F5BD36]">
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

      {/* SECTION 4 BELOW HERO: Frequently Asked Questions */}
      <section className="border-b border-neutral-200 bg-[#FFFDF5] py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#d9a01c]">
              Helpful Answers
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#092B50] sm:text-4xl">
              Frequently Asked Questions
            </h2>
          </div>
          <FaqAccordion faqs={faqs} />
        </div>
      </section>

      {/* SECTION 5 BELOW HERO: Final Consultation CTA */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 rounded-3xl border border-[#F5BD36]/40 bg-gradient-to-r from-[#092B50] to-[#050505] p-8 text-center text-white shadow-xl sm:flex-row sm:p-10 sm:text-left">
            <div className="space-y-2">
              <span className="inline-block rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-extrabold text-emerald-300">
                Fixed Consultation Fee: ₹{FIXED_CONSULTATION_FEE_INR} ONLY
              </span>
              <h2 className="font-serif text-2xl font-bold sm:text-3xl">
                Ready to Discuss Your Legal Matter?
              </h2>
              <p className="max-w-xl text-xs text-neutral-300 sm:text-sm">
                Submit your request in under a minute or call our helpline at{" "}
                <strong className="text-[#F5BD36]">{contactPhone}</strong>.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => selectCategoryAndScroll(legalCategory)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#F5BD36] px-6 py-3.5 text-sm font-extrabold text-[#050505] shadow transition hover:bg-[#e5ae26]"
              >
                CONSULT NOW (₹{FIXED_CONSULTATION_FEE_INR})
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href={`tel:${contactPhone}`}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3.5 text-sm font-bold text-white transition hover:border-[#F5BD36] hover:text-[#F5BD36]"
              >
                <Phone className="h-4 w-4" />
                {contactPhone}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
