"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";
import { BookBackLogo } from "@/components/brand/BookBackLogo";
import type { Dictionary } from "@/i18n/dictionaries";
import type { ActiveSection } from "@/components/layout/Navbar";

interface FooterProps {
  dict: Dictionary;
  onNavigate: (section: ActiveSection) => void;
  onOpenLegal: (section: "terms" | "privacy" | "affiliate") => void;
}

export function Footer({ dict, onNavigate, onOpenLegal }: FooterProps) {
  return (
    <footer className="bg-[#0F172A] text-slate-300 border-t border-[#1E293B] mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <BookBackLogo variant="inverse" size="sm" />
          <div className="flex flex-wrap items-center gap-5 text-[13px]">
            <button
              type="button"
              onClick={() => onNavigate("hotels")}
              className="hover:text-[#F59E0B] transition-colors"
            >
              {dict.nav.hotels}
            </button>
            <button
              type="button"
              onClick={() => onNavigate("giftcards")}
              className="hover:text-[#F59E0B] transition-colors"
            >
              {dict.nav.giftcards}
            </button>
            <button
              type="button"
              onClick={() => onNavigate("wallet")}
              className="hover:text-[#F59E0B] transition-colors"
            >
              {dict.nav.wallet}
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal("terms")}
              className="hover:text-[#F59E0B] transition-colors"
            >
              {dict.footer.termsLink}
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal("privacy")}
              className="hover:text-[#F59E0B] transition-colors"
            >
              {dict.footer.privacyLink}
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal("affiliate")}
              className="hover:text-[#F59E0B] transition-colors"
            >
              {dict.footer.affiliateLink}
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-[#1E293B]/80 border border-slate-700/80 p-4 space-y-2 text-xs leading-relaxed text-slate-300">
          <div className="flex items-start gap-2">
            <ShieldCheck size={16} strokeWidth={1.75} className="text-[#F59E0B] shrink-0 mt-0.5" />
            <p>{dict.footer.disclaimer}</p>
          </div>
          <p className="text-slate-400 pl-6">{dict.footer.creditsNotice}</p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800 gap-2">
          <span>© {new Date().getFullYear()} BookBack • Multi-Vertical Travel Rewards Architecture (Hotels → Flights → Cars → Activities)</span>
          <span className="tabular-nums-mono text-[#F59E0B]">65/35 Real-Profit Model • USD Ledger</span>
        </div>
      </div>
    </footer>
  );
}
