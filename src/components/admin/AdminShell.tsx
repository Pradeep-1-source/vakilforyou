"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Briefcase,
  Calendar,
  CalendarCheck,
  CreditCard,
  ExternalLink,
  FileCheck2,
  FileWarning,
  Globe,
  GraduationCap,
  Headphones,
  HeartHandshake,
  LayoutDashboard,
  Mail,
  Menu,
  MessageSquareQuote,
  Scale,
  Settings,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { OverviewTab } from "@/components/admin/OverviewTab";
import { ServicesTab } from "@/components/admin/ServicesTab";
import { LawyersTab } from "@/components/admin/LawyersTab";
import { BookingsTab } from "@/components/admin/BookingsTab";
import { PaymentsTab } from "@/components/admin/PaymentsTab";
import { EnquiriesTab } from "@/components/admin/EnquiriesTab";
import { TestimonialsTab } from "@/components/admin/TestimonialsTab";
import { SettingsTab } from "@/components/admin/SettingsTab";
import { AppointmentsAdminTab } from "@/components/admin/AppointmentsAdminTab";
import { SubmissionsAdminTab } from "@/components/admin/SubmissionsAdminTab";
import { AssociatesAdminTab } from "@/components/admin/AssociatesAdminTab";
import { JuniorAdvocateAdminTab } from "@/components/admin/JuniorAdvocateAdminTab";
import { ImportantLinksAdminTab } from "@/components/admin/ImportantLinksAdminTab";
import { ClientRegistrationsAdminTab } from "@/components/admin/ClientRegistrationsAdminTab";
import { FounderAdminTab } from "@/components/admin/FounderAdminTab";
import { DisclaimerAdminTab } from "@/components/admin/DisclaimerAdminTab";
import { WebsiteStatsTab } from "@/components/admin/WebsiteStatsTab";

type AdminSection =
  | "overview"
  | "enquiries"
  | "appointments"
  | "bookings"
  | "client_registrations"
  | "advocate_registrations"
  | "junior_advocates"
  | "law_students"
  | "associates"
  | "services"
  | "free_legal_aid"
  | "legal_notices"
  | "legal_opinions"
  | "work_from_home"
  | "important_links"
  | "founder_profile"
  | "disclaimer_management"
  | "website_stats"
  | "lawyers"
  | "payments"
  | "testimonials"
  | "settings";

const NAV_ITEMS: Array<{
  id: AdminSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
  { id: "enquiries", label: "Client Enquiries", icon: Mail },
  { id: "appointments", label: "Appointment Bookings & Slots", icon: Calendar },
  { id: "client_registrations", label: "Client Registrations", icon: Users },
  { id: "advocate_registrations", label: "Advocate Registrations", icon: UserCheck },
  { id: "junior_advocates", label: "Junior Advocates & Formats", icon: BookOpen },
  { id: "law_students", label: "Law Student Registrations", icon: GraduationCap },
  { id: "associates", label: "Associates Management", icon: Users },
  { id: "services", label: "Legal Services & FAQs", icon: Scale },
  { id: "free_legal_aid", label: "Free Legal Aid Requests", icon: HeartHandshake },
  { id: "legal_notices", label: "Legal Notice Requests", icon: FileWarning },
  { id: "legal_opinions", label: "Legal Opinion Requests", icon: FileCheck2 },
  { id: "work_from_home", label: "Work From Home Applications", icon: Headphones },
  { id: "important_links", label: "Important Links", icon: Globe },
  { id: "founder_profile", label: "Founder Profile Management", icon: UserCheck },
  { id: "disclaimer_management", label: "Disclaimer Management", icon: FileWarning },
  { id: "website_stats", label: "Website Statistics", icon: BookOpen },
  { id: "bookings", label: "Bookings & Payment Verification", icon: CalendarCheck },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "lawyers", label: "Paid Consultation Lawyers", icon: Briefcase },
  { id: "testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { id: "settings", label: "Website Content Management", icon: Settings },
];

export function AdminShell({
  adminName,
  adminEmail,
  logoUrl,
}: {
  adminName: string;
  adminEmail: string;
  logoUrl: string;
}) {
  const [activeTab, setActiveTab] = useState<AdminSection>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab);

  return (
    <div className="flex min-h-screen bg-[#F8F8F8] text-[#050505]">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#050505] text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">
          <BrandLogo logoUrl={logoUrl} size="sm" variant="dark" href="/" />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="text-neutral-400 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition-colors ${
                  active
                    ? "bg-[#F5BD36] text-[#050505]"
                    : "text-neutral-300 hover:bg-white/5 hover:text-[#F5BD36]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-3">
          <div className="rounded-xl bg-white/[0.04] px-3.5 py-2.5">
            <p className="truncate text-xs font-bold text-white">{adminName}</p>
            <p className="truncate text-[11px] text-neutral-400">{adminEmail}</p>
          </div>
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-neutral-200 hover:border-[#F5BD36] hover:text-[#F5BD36]"
            >
              Live Site
              <ExternalLink className="h-3 w-3" />
            </Link>
            <SignOutButton
              redirectTo="/login"
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-950/40 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-900/50"
            />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-neutral-200 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-neutral-200 p-2 text-[#050505] lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-serif text-xl font-bold text-[#050505] sm:text-2xl">
                {currentNav?.label}
              </h1>
            </div>
          </div>

          <span className="hidden rounded-full bg-[#050505] px-3 py-1 text-[11px] font-bold text-[#F5BD36] sm:inline-block">
            Admin Console
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-8">
          {activeTab === "overview" && (
            <OverviewTab onNavigate={(tab) => setActiveTab(tab)} />
          )}
          {activeTab === "enquiries" && <EnquiriesTab />}
          {activeTab === "appointments" && <AppointmentsAdminTab />}
          {activeTab === "client_registrations" && <ClientRegistrationsAdminTab />}
          {activeTab === "advocate_registrations" && (
            <SubmissionsAdminTab module="advocate_registrations" />
          )}
          {activeTab === "junior_advocates" && <JuniorAdvocateAdminTab />}
          {activeTab === "law_students" && (
            <SubmissionsAdminTab module="law_student_registrations" />
          )}
          {activeTab === "associates" && <AssociatesAdminTab />}
          {activeTab === "services" && <ServicesTab />}
          {activeTab === "free_legal_aid" && (
            <SubmissionsAdminTab module="free_legal_aid_requests" />
          )}
          {activeTab === "legal_notices" && (
            <SubmissionsAdminTab module="legal_notice_requests" />
          )}
          {activeTab === "legal_opinions" && (
            <SubmissionsAdminTab module="legal_opinion_requests" />
          )}
          {activeTab === "work_from_home" && (
            <SubmissionsAdminTab module="work_from_home_applications" />
          )}
          {activeTab === "important_links" && <ImportantLinksAdminTab />}
          {activeTab === "founder_profile" && <FounderAdminTab />}
          {activeTab === "disclaimer_management" && <DisclaimerAdminTab />}
          {activeTab === "website_stats" && <WebsiteStatsTab />}
          {activeTab === "bookings" && <BookingsTab />}
          {activeTab === "payments" && <PaymentsTab />}
          {activeTab === "lawyers" && <LawyersTab />}
          {activeTab === "testimonials" && <TestimonialsTab />}
          {activeTab === "settings" && <SettingsTab />}
        </main>
      </div>
    </div>
  );
}
