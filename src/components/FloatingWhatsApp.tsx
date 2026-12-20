"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { COMPANY } from "@/lib/translations";

export function FloatingWhatsApp() {
  const href = `${COMPANY.whatsappHref}?text=${encodeURIComponent(
    "Hello Business Support and Security, I want to inquire about Saudi Arabia company formation."
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 end-5 z-50 inline-flex items-center gap-2.5 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(37,211,102,0.35)] hover:bg-[#1ebe5d] transition-transform hover:scale-105"
    >
      <MessageCircle className="h-5 w-5 fill-white text-white" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
