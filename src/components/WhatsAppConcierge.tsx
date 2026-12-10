"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { useIsMounted, useStore } from "@/context/StoreContext";

export function WhatsAppConcierge() {
  const { siteSettings } = useStore();
  const mounted = useIsMounted();
  const digits = (siteSettings.whatsapp_number || "").replace(/\D/g, "");

  if (!mounted || !digits || digits.length < 8) {
    return null;
  }

  const preset = encodeURIComponent(
    "Hello MILLONLOOK Concierge, could you share real photos or help me choose a handbag for COD delivery?"
  );

  return (
    <a
      href={`https://wa.me/${digits}?text=${preset}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Millonlook Concierge on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 bg-[#111111] text-white border border-white/15 px-4 py-3 shadow-lg hover:bg-[#9E121D] transition-colors group"
    >
      <MessageCircle className="w-4 h-4 text-white shrink-0" strokeWidth={1.6} />
      <span className="text-[10px] tracking-[0.14em] uppercase font-medium">
        WhatsApp Concierge
      </span>
    </a>
  );
}
