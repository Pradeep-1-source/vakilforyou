"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Phone } from "lucide-react";
import { WhatsAppButton } from "@/components/ui/WhatsAppLink";

const SUPPORT_PHONE = "8122570684";

interface FloatingActionsProps {
  whatsappNumber?: string | null;
  contactPhone?: string | null;
}

export function FloatingActions({
  whatsappNumber,
  contactPhone,
}: FloatingActionsProps) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const isTalkToLawyer = pathname?.startsWith("/talk-to-a-lawyer");
  const phone = contactPhone?.trim() || SUPPORT_PHONE;

  return (
    <div
      className={`fixed right-4 z-40 flex flex-col gap-3 sm:bottom-6 sm:right-6 ${
        isTalkToLawyer ? "bottom-24 sm:bottom-6" : "bottom-5"
      }`}
    >
      <WhatsAppButton
        whatsappNumber={whatsappNumber || phone}
        variant="floating"
        label="WhatsApp"
      />

      <a
        href={`tel:${phone}`}
        aria-label="Call VakilforYou"
        className="group flex items-center gap-2.5 rounded-full border border-[#F5BD36]/50 bg-[#092B50] px-4 py-3 text-sm font-bold text-[#F5BD36] shadow-lg shadow-black/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#050505]"
      >
        <Phone className="h-5 w-5 shrink-0" />
        <span className="hidden sm:inline">Call Now</span>
      </a>
    </div>
  );
}
