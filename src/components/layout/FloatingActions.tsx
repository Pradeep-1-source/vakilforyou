"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";

const SUPPORT_PHONE = "8122570684";
const DEFAULT_WHATSAPP_MESSAGE =
  "Hello, I visited the Vakil For You website. I'm interested in your legal services. Please share more details.";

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
  const rawDigits = (whatsappNumber?.trim() || SUPPORT_PHONE).replace(/\D/g, "");
  const whatsappDigits = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
  const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    DEFAULT_WHATSAPP_MESSAGE
  )}`;

  return (
    <div
      className={`fixed right-4 z-40 flex flex-col gap-3 sm:bottom-6 sm:right-6 ${
        isTalkToLawyer ? "bottom-24 sm:bottom-6" : "bottom-5"
      }`}
    >
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`WhatsApp VakilforYou at ${whatsappDigits}`}
        className="group flex items-center gap-2.5 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-black/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1ebe5d]"
      >
        <MessageCircle className="h-5 w-5 shrink-0" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>

      <a
        href={`tel:${phone}`}
        aria-label={`Call VakilforYou at ${phone}`}
        className="group flex items-center gap-2.5 rounded-full border border-[#F5BD36]/50 bg-[#092B50] px-4 py-3 text-sm font-bold text-[#F5BD36] shadow-lg shadow-black/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#050505]"
      >
        <Phone className="h-5 w-5 shrink-0" />
        <span className="hidden sm:inline">{phone}</span>
      </a>
    </div>
  );
}
