"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  CalendarCheck,
  CheckCircle2,
  FileCheck2,
  FileWarning,
  Gavel,
  Globe,
  GraduationCap,
  Headphones,
  HeartHandshake,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Scale,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { ServicesShowcase } from "@/components/home/ServicesShowcase";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import { ContactEnquiryForm } from "@/components/home/ContactEnquiryForm";
import type { FAQ, Service, ServiceCategory } from "@/types/database";
import type {
  AssociateProfile,
  ExtendedWebsiteSettings,
  ImportantLinkItem,
} from "@/types/upgrade";

interface HomepageUpgradeSectionsProps {
  settings: ExtendedWebsiteSettings;
  categories: ServiceCategory[];
  services: Service[];
  associates: AssociateProfile[];
  importantLinks: ImportantLinkItem[];
  faqs: FAQ[];
  configured: boolean;
}

const SPECIALIZED_AREAS = [
  "Criminal Matters & Bail",
  "Civil Suits & Recovery",
  "Property & Sale Deed Matters",
  "Family & Divorce Disputes",
  "Cheque Bounce (NI Act)",
  "Corporate, NCLT & ROC",
  "GST & Tax Matters",
  "High Court Writs & FIR Quashing",
  "Supreme Court Petitions & Appeals",
  "Tribunals, IPR & Patent Filing",
];

const HOW_WE_HELP_STEPS = [
  {
    step: "01",
    title: "Share Your Legal Problem",
    description:
      "Submit your district, nearby police station/court jurisdiction, documents, or voice note confidentially.",
  },
  {
    step: "02",
    title: "Choose Consultation Mode",
    description:
      "Schedule an unbooked slot on our live Appointment Calendar or request a Talk-to-Lawyer callback.",
  },
  {
    step: "03",
    title: "Verify Property or Notice Needs",
    description:
      "Request Property Legal Opinions (Survey, Patta, EC) or Legal Notice drafting, including eligible sponsored aid.",
  },
  {
    step: "04",
    title: "Verified Guidance & Support",
    description:
      "Connect directly via our Chennai office or Helpline 8122570684 with dedicated follow-up.",
  },
];

export function HomepageUpgradeSections({
  settings,
  categories,
  services,
  associates,
  importantLinks,
  faqs,
  configured,
}: HomepageUpgradeSectionsProps) {
  const { t } = useLanguage();

  const phone = settings.contact_phone?.trim() || "8122570684";
  const whatsappRaw = (settings.whatsapp_number?.trim() || "8122570684").replace(/\D/g, "");
  const waHref = `https://wa.me/${whatsappRaw.length === 10 ? `91${whatsappRaw}` : whatsappRaw}`;

  return (
    <>
      {/* 3. About Vakil For You (Ivory Background) */}
      <section id="about" className="border-b border-neutral-200 bg-[#FFFDF5] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#092B50] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#F5BD36]">
                {t.sections.aboutBadge}
              </span>
              <h2 className="font-serif text-3xl font-bold text-[#092B50] sm:text-4xl">
                {t.sections.aboutTitle}
              </h2>
              <p className="text-sm leading-relaxed text-neutral-700 sm:text-base">
                {settings.about_content}
              </p>
              <p className="text-sm leading-relaxed text-neutral-700">
                {settings.how_we_help_text ||
                  "VakilforYou listens to your legal concern, guides you toward appropriate legal solutions, facilitates Free Legal Aid and Legal Notice support for deserving citizens, and connects advocates, juniors, and law students."}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#092B50] px-5 py-3 text-sm font-bold text-[#F5BD36] transition hover:bg-[#050505]"
                >
                  Read Full About Us
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/language"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#092B50]/25 bg-white px-5 py-3 text-sm font-bold text-[#092B50] transition hover:border-[#F5BD36]"
                >
                  <Globe className="h-4 w-4 text-[#d9a01c]" />
                  Switch Language (8 Languages)
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
              <div className="rounded-2xl border border-[#F5BD36]/40 bg-white p-6 shadow-sm">
                <Scale className="h-7 w-7 text-[#092B50]" />
                <h3 className="mt-3 font-serif text-lg font-bold text-[#092B50]">Our Mission</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                  {settings.mission_text ||
                    "Accessible, confidential, and trustworthy legal assistance for every citizen, advocate, and law student."}
                </p>
              </div>
              <div className="rounded-2xl border border-[#092B50]/15 bg-[#092B50] p-6 text-white shadow-sm">
                <ShieldCheck className="h-7 w-7 text-[#F5BD36]" />
                <h3 className="mt-3 font-serif text-lg font-bold text-[#F5BD36]">Our Vision</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-200">
                  {settings.vision_text ||
                    "Standing beside individuals through every legal challenge from local police station queries to High Court matters."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. How We Help You (Deep Navy Band) */}
      <section id="how-we-work" className="bg-[#092B50] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#F5BD36]">
              {t.sections.howWeHelpBadge}
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
              {t.sections.howWeHelpTitle}
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_WE_HELP_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-white/15 bg-white/5 p-6 transition hover:border-[#F5BD36]"
              >
                <span className="font-mono text-2xl font-extrabold text-[#F5BD36]">
                  {item.step}
                </span>
                <h3 className="mt-3 font-serif text-lg font-bold">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-neutral-300">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Legal Services (Existing Dynamic Showcase) */}
      <ServicesShowcase
        services={services}
        categories={categories}
        configured={configured}
      />

      {/* 6. Looking for an Advocate? & 7. Register as an Advocate (Light Blue & Crisp White Split) */}
      <section className="border-y border-neutral-200 bg-[#F7FAFF] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2">
            {/* 6. Looking for an Advocate? */}
            <div className="flex flex-col justify-between rounded-3xl border border-[#092B50]/15 bg-white p-8 shadow-md">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7FAFF] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#092B50]">
                  <Gavel className="h-3.5 w-3.5 text-[#F5BD36]" />
                  {t.sections.lookingAdvocateBadge}
                </span>
                <h2 className="mt-4 font-serif text-3xl font-bold text-[#092B50]">
                  {t.sections.lookingAdvocateTitle}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                  {t.sections.lookingAdvocateDesc}
                </p>
                <ul className="mt-4 space-y-2 text-xs text-neutral-700">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#F5BD36]" />
                    District, Taluk, Police Station &amp; Nearby Court details
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#F5BD36]" />
                    Private PDF documents, photographs &amp; voice note upload
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#F5BD36]" />
                    Confidential handling — never exposed publicly
                  </li>
                </ul>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/enquiry"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#092B50] px-6 py-3 text-sm font-bold text-[#F5BD36] transition hover:bg-[#050505]"
                >
                  Submit Client Enquiry
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/appointments"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#092B50] px-5 py-3 text-sm font-bold text-[#092B50] transition hover:bg-[#F7FAFF]"
                >
                  <CalendarCheck className="h-4 w-4" />
                  Book Appointment
                </Link>
              </div>
            </div>

            {/* 7. Register as an Advocate */}
            <div className="flex flex-col justify-between rounded-3xl border border-[#F5BD36]/40 bg-[#050505] p-8 text-white shadow-md">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5BD36]/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#F5BD36]">
                  <UserPlus className="h-3.5 w-3.5" />
                  {t.sections.registerAdvocateBadge}
                </span>
                <h2 className="mt-4 font-serif text-3xl font-bold text-white">
                  {t.sections.registerAdvocateTitle}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-neutral-300">
                  {t.sections.registerAdvocateDesc}
                </p>
                <ul className="mt-4 space-y-2 text-xs text-neutral-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#F5BD36]" />
                    Bar Council Enrolment verification &amp; Reference ID tracking
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#F5BD36]" />
                    Optional checkbox to volunteer for Free Legal Aid cases
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#F5BD36]" />
                    Only Admin-approved advocates appear in Associates
                  </li>
                </ul>
              </div>
              <div className="mt-6">
                <Link
                  href="/register/advocate"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F5BD36] px-6 py-3 text-sm font-bold text-[#050505] transition hover:bg-[#e5ae26]"
                >
                  Register / Track Application
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Junior Advocate Section & 9. Law Student Section (White Background) */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            {/* 8. Junior Advocate */}
            <div className="rounded-3xl border border-neutral-200 bg-[#FFFDF5] p-8 shadow-sm transition hover:border-[#F5BD36]">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#092B50] text-[#F5BD36]">
                <BookOpen className="h-6 w-6" />
              </div>
              <span className="mt-4 block text-xs font-bold uppercase tracking-wider text-[#d9a01c]">
                {t.sections.juniorAdvocateBadge}
              </span>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#092B50]">
                {t.sections.juniorAdvocateTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                {t.sections.juniorAdvocateDesc}
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link
                  href="/junior-advocate"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#092B50] px-5 py-2.5 text-xs font-bold text-[#F5BD36] transition hover:bg-[#050505]"
                >
                  Access Formats
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/register/junior-advocate"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#092B50] px-4 py-2.5 text-xs font-bold text-[#092B50] transition hover:bg-white"
                >
                  Junior Registration
                </Link>
              </div>
            </div>

            {/* 9. Law Student */}
            <div className="rounded-3xl border border-neutral-200 bg-[#F7FAFF] p-8 shadow-sm transition hover:border-[#092B50]">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#092B50] text-[#F5BD36]">
                <GraduationCap className="h-6 w-6" />
              </div>
              <span className="mt-4 block text-xs font-bold uppercase tracking-wider text-[#092B50]">
                {t.sections.lawStudentBadge}
              </span>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#092B50]">
                {t.sections.lawStudentTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                {t.sections.lawStudentDesc}
              </p>
              <Link
                href="/register/law-student"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#F5BD36] px-5 py-2.5 text-xs font-bold text-[#050505] transition hover:bg-[#e5ae26]"
              >
                Apply For Internships
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Our Associates (Ivory / Gold Accent Band) */}
      <section id="associates" className="border-y border-neutral-200 bg-[#FFFDF5] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#d9a01c]">
                {t.sections.associatesBadge}
              </span>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#092B50] sm:text-4xl">
                {t.sections.associatesTitle}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-neutral-600">
                {t.sections.associatesDesc}
              </p>
            </div>
            <Link
              href="/associates"
              className="inline-flex items-center gap-2 rounded-xl bg-[#092B50] px-5 py-2.5 text-xs font-bold text-[#F5BD36]"
            >
              View Full Associates Directory
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {associates.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-[#092B50]/25 bg-white p-8 text-center">
              <Briefcase className="mx-auto h-10 w-10 text-[#092B50]/40" />
              <h3 className="mt-3 font-serif text-lg font-bold text-[#092B50]">
                Verified Associates Managed via Admin &amp; Empanelment
              </h3>
              <p className="mx-auto mt-1 max-w-xl text-xs text-neutral-600">
                Only genuine, Admin-verified associate profiles are displayed publicly. Advocates may submit credentials through{" "}
                <Link href="/register/advocate" className="font-bold text-[#092B50] underline">
                  Advocate Registration
                </Link>
                .
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {associates.slice(0, 6).map((assoc) => (
                <div
                  key={assoc.id}
                  className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[#F5BD36] bg-[#092B50]/10">
                      {assoc.photo_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={assoc.photo_url}
                          alt={assoc.full_name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[#092B50] text-[#F5BD36]">
                          <Scale className="h-6 w-6" />
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-serif text-lg font-bold text-[#050505]">
                        {assoc.full_name}
                      </h3>
                      <p className="text-xs font-semibold text-[#092B50]">{assoc.designation}</p>
                      <p className="text-[11px] text-neutral-500">
                        {assoc.practice_location} • {assoc.experience_years}+ yrs
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-neutral-600">
                    <strong>Specialization:</strong> {assoc.specialization}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 11. Area We Specialize In (Navy Accent Band) */}
      <section className="bg-[#092B50] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#F5BD36]">
              {t.sections.specializeBadge}
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold">
              {t.sections.specializeTitle}
            </h2>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {SPECIALIZED_AREAS.map((area) => (
              <Link
                key={area}
                href="/services"
                className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs font-semibold text-neutral-100 transition hover:border-[#F5BD36] hover:bg-[#F5BD36] hover:text-[#050505]"
              >
                <Landmark className="h-4 w-4 shrink-0 text-[#F5BD36]" />
                <span>{area}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 12. Free Legal Aid, 13. Legal Notice Assistance, 14. Legal Opinion, 15. Work From Home */}
      <section className="bg-[#F8F8F8] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            {/* 12. Free Legal Aid */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-7 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                  <HeartHandshake className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                    {t.sections.freeLegalAidBadge}
                  </span>
                  <h3 className="font-serif text-xl font-bold text-[#092B50]">
                    {t.sections.freeLegalAidTitle}
                  </h3>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-neutral-600">
                {t.sections.freeLegalAidDesc}
              </p>
              <Link
                href="/free-legal-aid"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#092B50] hover:text-[#d9a01c]"
              >
                Apply for Free Legal Aid <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* 13. Legal Notice Assistance */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-7 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                  <FileWarning className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                    {t.sections.legalNoticeBadge}
                  </span>
                  <h3 className="font-serif text-xl font-bold text-[#092B50]">
                    {t.sections.legalNoticeTitle}
                  </h3>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-neutral-600">
                {t.sections.legalNoticeDesc}
              </p>
              <Link
                href="/legal-notice"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#092B50] hover:text-[#d9a01c]"
              >
                Request Legal Notice <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* 14. Legal Opinion */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-7 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-[#092B50]">
                  <FileCheck2 className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#092B50]">
                    {t.sections.legalOpinionBadge}
                  </span>
                  <h3 className="font-serif text-xl font-bold text-[#092B50]">
                    {t.sections.legalOpinionTitle}
                  </h3>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-neutral-600">
                {t.sections.legalOpinionDesc}
              </p>
              <Link
                href="/legal-opinion"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#092B50] hover:text-[#d9a01c]"
              >
                Request Property Legal Opinion <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* 15. Work From Home Opportunities */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-7 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#092B50] text-[#F5BD36]">
                  <Headphones className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#092B50]">
                    {t.sections.wfhBadge}
                  </span>
                  <h3 className="font-serif text-xl font-bold text-[#092B50]">
                    {t.sections.wfhTitle}
                  </h3>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-neutral-600">
                {t.sections.wfhDesc}
              </p>
              <Link
                href="/work-from-home"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#092B50] hover:text-[#d9a01c]"
              >
                Explore Remote Roles &amp; Apply <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 16. Important Links (Soft Ice Blue Band) */}
      <section className="border-y border-neutral-200 bg-[#F7FAFF] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#092B50]">
                {t.sections.importantLinksBadge}
              </span>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#092B50]">
                {t.sections.importantLinksTitle}
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-neutral-600">
                {t.sections.importantLinksDesc}
              </p>
            </div>
            <Link
              href="/important-links"
              className="inline-flex items-center gap-2 rounded-xl bg-[#092B50] px-5 py-2.5 text-xs font-bold text-[#F5BD36]"
            >
              Browse All 18 Link Categories
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
            {(importantLinks.length > 0
              ? importantLinks.slice(0, 6)
              : [
                  { id: "1", category: "Police", title: "Police Station Contacts", url: "/important-links" },
                  { id: "2", category: "Revenue", title: "District Collector & Tahsildar", url: "/important-links" },
                  { id: "3", category: "Courts", title: "High Court & Supreme Court", url: "/important-links" },
                  { id: "4", category: "eCourts", title: "Case Status & Judgments", url: "/important-links" },
                  { id: "5", category: "Education", title: "LLB & LLM Admissions", url: "/important-links" },
                  { id: "6", category: "Governance", title: "RTI & Government Orders", url: "/important-links" },
                ]
            ).map((item) => (
              <Link
                key={item.id}
                href="/important-links"
                className="rounded-xl border border-neutral-200 bg-white p-4 shadow-xs transition hover:border-[#F5BD36]"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#d9a01c]">
                  {item.category}
                </span>
                <p className="mt-1 text-xs font-bold text-[#092B50] line-clamp-2">
                  {item.title}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 17. Frequently Asked Questions */}
      <section id="faq" className="bg-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#d9a01c]">
              {t.sections.faqBadge}
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#092B50] sm:text-4xl">
              {t.sections.faqTitle}
            </h2>
          </div>
          <FaqAccordion faqs={faqs} />
        </div>
      </section>

      {/* 18. Contact Us (Chennai Office & Quick Form) */}
      <section id="contact" className="border-t border-neutral-200 bg-[#FFFDF5] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-widest text-[#d9a01c]">
                {t.sections.contactBadge}
              </span>
              <h2 className="font-serif text-3xl font-bold text-[#092B50] sm:text-4xl">
                {t.sections.contactTitle}
              </h2>
              <p className="text-sm text-neutral-600">
                Reach our team directly by phone, WhatsApp, or visit our Chennai office near Sangeetha Hotel.
              </p>

              <div className="space-y-3 rounded-2xl border border-[#092B50]/15 bg-[#092B50] p-6 text-white">
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#F5BD36]" />
                  <div>
                    <p className="text-[11px] font-bold uppercase text-neutral-300">
                      Call / WhatsApp
                    </p>
                    <a href={`tel:${phone}`} className="text-lg font-extrabold text-[#F5BD36]">
                      {phone}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#F5BD36]" />
                  <a href={`mailto:${settings.contact_email}`} className="text-sm text-neutral-100">
                    {settings.contact_email}
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#F5BD36]" />
                  <p className="text-sm leading-relaxed text-neutral-200">
                    {settings.office_address}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5 pt-2">
                  <a
                    href={`tel:${phone}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5BD36] px-4 py-2 text-xs font-bold text-[#050505]"
                  >
                    <Phone className="h-3.5 w-3.5" /> Call Now
                  </a>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2 text-xs font-bold text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                  </a>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-md sm:p-8 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-serif text-2xl font-bold text-[#092B50]">
                  Quick Contact Enquiry
                </h3>
                <Building2 className="h-5 w-5 text-[#F5BD36]" />
              </div>
              <ContactEnquiryForm services={services} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
