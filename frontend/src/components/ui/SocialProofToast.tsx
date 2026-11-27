"use client";

import React, { useState } from "react";
import { Award, X } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";

export interface SocialProofEvent {
  order_id: string;
  masked_name: string;
  brand_name: string;
  face_value_usd: number;
  created_at: string;
}

interface SocialProofToastProps {
  dict: Dictionary;
  events: SocialProofEvent[];
}

export function SocialProofToast({ dict, events }: SocialProofToastProps) {
  const [dismissed, setDismissed] = useState(false);

  // Strict rule: if no real 'delivered' orders exist, show ZERO fabricated social proof.
  if (dismissed || !events || events.length === 0) {
    return null;
  }

  const latest = events[0];
  const message = dict.socialProof.redeemedText
    .replace("{name}", latest.masked_name)
    .replace("{amount}", latest.face_value_usd.toFixed(0))
    .replace("{brand}", latest.brand_name);

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-sm rounded-full bg-white border border-[#E2E8F0] shadow-card-hover px-4 py-2.5 flex items-center gap-2.5">
      <div className="w-7 h-7 rounded-full bg-[#FEF3C7] text-[#F59E0B] flex items-center justify-center shrink-0">
        <Award size={15} strokeWidth={1.75} />
      </div>
      <span className="text-xs font-medium text-[#0F172A]">{message}</span>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="p-1 rounded-full text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
        aria-label="Close notification"
      >
        <X size={14} strokeWidth={1.75} />
      </button>
    </div>
  );
}
