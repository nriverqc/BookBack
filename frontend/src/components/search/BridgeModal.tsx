"use client";

import React from "react";
import { ShieldCheck, ExternalLink, X } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";

interface BridgeModalProps {
  open: boolean;
  dict: Dictionary;
  otaName: string;
  trackingCode: string;
  redirectUrl: string;
  onCancel: () => void;
}

export function BridgeModal({
  open,
  dict,
  otaName,
  trackingCode,
  redirectUrl,
  onCancel,
}: BridgeModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-white border border-[#E2E8F0] shadow-card-hover p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center">
            <ShieldCheck size={24} strokeWidth={1.75} />
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-lg text-[#475569] hover:bg-[#F8FAFC]"
            aria-label={dict.bridge.cancel}
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        <div className="space-y-2">
          <h3 className="font-display font-bold text-xl text-[#0F172A]">
            {dict.bridge.title}
          </h3>
          <p className="text-sm text-[#475569] leading-relaxed">
            {dict.bridge.subtitle.replace("{ota}", otaName)}
          </p>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#475569]">
            {dict.bridge.trackingCode}
          </span>
          <span className="tabular-nums-mono text-xs font-bold text-[#0F172A] truncate max-w-[200px]">
            BookBack_{trackingCode.slice(0, 12)}
          </span>
        </div>

        <div className="w-full h-1.5 bg-[#F8FAFC] rounded-full overflow-hidden border border-[#E2E8F0]">
          <div className="h-full bg-[#F59E0B] animate-pulse w-3/4 rounded-full" />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border-[1.5px] border-[#0F172A] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-sm font-semibold transition-colors"
          >
            {dict.bridge.cancel}
          </button>
          <button
            type="button"
            onClick={() => {
              const w = 1120;
              const h = 780;
              const left = Math.max(0, Math.round((window.screen.width - w) / 2));
              const top = Math.max(0, Math.round((window.screen.height - h) / 2));
              const popup = window.open(
                redirectUrl,
                "bookback_klook_checkout",
                `width=${w},height=${h},left=${left},top=${top},scrollbars=yes,resizable=yes`
              );
              if (!popup) {
                window.open(redirectUrl, "_blank", "noopener,noreferrer");
              }
              onCancel();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] text-sm font-bold transition-colors"
          >
            <span>{dict.bridge.redirectingNow}</span>
            <ExternalLink size={15} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
}
