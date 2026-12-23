import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SignOutButton } from "@/components/auth/SignOutButton";
import type { Service, WebsiteSettings } from "@/types/database";

interface DashboardShellProps {
  settings: WebsiteSettings;
  services: Service[];
  userRole: string;
  userName: string;
  userEmail: string;
  roleBadge: string;
  referenceCode?: string | null;
  statusBadge?: string | null;
  children: React.ReactNode;
}

export function DashboardShell({
  settings,
  services,
  userRole,
  userName,
  userEmail,
  roleBadge,
  referenceCode,
  statusBadge,
  children,
}: DashboardShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F8F8]">
      <Navbar settings={settings} isLoggedIn={true} userRole={userRole} />

      <section className="border-b border-[#F5BD36]/25 bg-gradient-to-r from-[#050505] via-[#092B50] to-[#050505] py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#F5BD36] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#050505]">
                {roleBadge}
              </span>
              {referenceCode && (
                <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 font-mono text-[11px] font-bold text-[#F5BD36]">
                  ID: {referenceCode}
                </span>
              )}
              {statusBadge && (
                <span className="rounded-full border border-[#F5BD36]/40 bg-white/10 px-3 py-1 text-[11px] font-bold text-white">
                  Status: {statusBadge}
                </span>
              )}
            </div>
            <h1 className="mt-3 font-serif text-3xl font-bold sm:text-4xl">
              Welcome, {userName}
            </h1>
            <p className="mt-1 text-xs text-neutral-300">{userEmail}</p>
          </div>

          <SignOutButton />
        </div>
      </section>

      <main className="flex-1 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</div>
      </main>

      <Footer settings={settings} services={services} />
    </div>
  );
}
