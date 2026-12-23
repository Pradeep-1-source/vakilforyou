"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";

const SUPPORT_PHONE = "8122570684";
const WHATSAPP_URL = "https://wa.me/918122570684?text=Hello%20VakilforYou%2C%20I%20need%20legal%20assistance.";

export function FloatingActions() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <div className="fixed bottom-5 right-4 z-40 flex flex-col gap-3 sm:bottom-6 sm:right-6">
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp VakilforYou at 8122570684"
        className="group flex items-center gap-2.5 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-black/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1ebe5d]"
      >
        <MessageCircle className="h-5 w-5 shrink-0" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>

      <a
        href={`tel:${SUPPORT_PHONE}`}
        aria-label="Call VakilforYou at 8122570684"
        className="group flex items-center gap-2.5 rounded-full border border-[#F5BD36]/50 bg-[#092B50] px-4 py-3 text-sm font-bold text-[#F5BD36] shadow-lg shadow-black/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#050505]"
      >
        <Phone className="h-5 w-5 shrink-0" />
        <span className="hidden sm:inline">{SUPPORT_PHONE}</span>
      </a>
    </div>
  );
}
