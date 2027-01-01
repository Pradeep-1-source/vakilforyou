"use client";

import React from "react";
import { MessageCircle } from "lucide-react";

export const DEFAULT_WHATSAPP_NUMBER = "8122570684";
export const OFFICIAL_WHATSAPP_MESSAGE =
  "Hello, I visited your VakilforYou website and would like to know more about your legal services.";

export function buildWhatsAppHref(
  whatsappNumber?: string | null,
  customMessage?: string
): string {
  const raw = (whatsappNumber?.trim() || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, "");
  const digits =
    raw.length === 10
      ? `91${raw}`
      : raw.length > 0
      ? raw
      : `91${DEFAULT_WHATSAPP_NUMBER}`;
  const message = customMessage?.trim() || OFFICIAL_WHATSAPP_MESSAGE;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

interface WhatsAppButtonProps {
  whatsappNumber?: string | null;
  customMessage?: string;
  label?: string;
  variant?: "compact" | "pill" | "button" | "floating";
  className?: string;
}

export function WhatsAppButton({
  whatsappNumber,
  customMessage,
  label = "WhatsApp",
  variant = "button",
  className = "",
}: WhatsAppButtonProps) {
  const href = buildWhatsAppHref(whatsappNumber, customMessage);

  const variantClasses =
    variant === "floating"
      ? "group flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-black/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1ebe5d]"
      : variant === "compact"
      ? "inline-flex items-center gap-1 rounded-md bg-[#25D366]/15 px-2.5 py-1 text-xs font-semibold text-emerald-300 transition hover:bg-[#25D366] hover:text-white"
      : variant === "pill"
      ? "inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#1ebe5d]"
      : "inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#1ebe5d]";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} VakilforYou`}
      className={`${variantClasses} ${className}`.trim()}
    >
      <MessageCircle className={variant === "floating" ? "h-5 w-5 shrink-0" : "h-3.5 w-3.5 shrink-0"} />
      <span className={variant === "floating" ? "hidden sm:inline" : ""}>{label}</span>
    </a>
  );
}
