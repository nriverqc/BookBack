"use client";

import React, { useState } from "react";
import { Globe, Wallet, Gift, User, Menu, X, CheckCircle2 } from "lucide-react";
import { BookBackLogo } from "@/components/brand/BookBackLogo";
import { GLOBAL_MARKETS, type Dictionary, type LocaleCode } from "@/i18n/dictionaries";
import { formatMoney, type CurrencyCode, type ExchangeRateMap } from "@/lib/finance";

interface NavbarProps {
  dict: Dictionary;
  locale: LocaleCode;
  currency: CurrencyCode;
  rates: ExchangeRateMap;
  onSelectMarket: (locale: LocaleCode, currency: CurrencyCode, countryCode: string) => void;
  userProfile: {
    id: string;
    full_name: string;
    email: string;
    available_balance_usd: number;
    pending_balance_usd: number;
  } | null;
  onOpenProfileModal: () => void;
}

export function Navbar({
  dict,
  locale,
  currency,
  rates,
  onSelectMarket,
  userProfile,
  onOpenProfileModal,
}: NavbarProps) {
  const [marketMenuOpen, setMarketMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeMarket =
    GLOBAL_MARKETS.find((m) => m.locale === locale) ?? GLOBAL_MARKETS[0];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0F172A] text-white border-b border-[#1E293B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <a href="#top" className="flex items-center focus:outline-none">
          <BookBackLogo variant="inverse" size="sm" />
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 text-[14px] font-medium text-slate-200">
          <a href="#showcase" className="hover:text-[#F59E0B] transition-colors">
            {dict.nav.hotels}
          </a>
          <a href="#how-it-works" className="hover:text-[#F59E0B] transition-colors">
            {dict.nav.howItWorks}
          </a>
          <a href="#wallet" className="inline-flex items-center gap-1.5 hover:text-[#F59E0B] transition-colors">
            <Wallet size={16} strokeWidth={1.75} />
            {dict.nav.wallet}
          </a>
          <a href="#giftcards" className="inline-flex items-center gap-1.5 hover:text-[#F59E0B] transition-colors">
            <Gift size={16} strokeWidth={1.75} className="text-[#F59E0B]" />
            {dict.nav.giftcards}
          </a>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {/* 1-Click Market / Language / Currency Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMarketMenuOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E293B] hover:bg-slate-800 border border-slate-700 text-xs font-medium text-white transition-colors"
              aria-label="Select language and currency"
            >
              <Globe size={16} strokeWidth={1.75} className="text-[#F59E0B]" />
              <span>{activeMarket.shortLabel}</span>
            </button>

            {marketMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white text-[#0F172A] shadow-card-hover border border-[#E2E8F0] py-1.5 z-50">
                {GLOBAL_MARKETS.map((m) => {
                  const selected = m.locale === locale;
                  return (
                    <button
                      key={m.locale}
                      type="button"
                      onClick={() => {
                        onSelectMarket(m.locale, m.currency, m.countryCode);
                        setMarketMenuOpen(false);
                      }}
                      className={`w-full px-3.5 py-2 text-left text-[13px] flex items-center justify-between hover:bg-[#F8FAFC] transition-colors ${
                        selected ? "bg-[#FEF3C7]/60 font-semibold text-[#0F172A]" : ""
                      }`}
                    >
                      <span>{m.label}</span>
                      {selected && <CheckCircle2 size={15} strokeWidth={1.75} className="text-[#F59E0B]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Wallet Quick Pill when logged in */}
          {userProfile && (
            <a
              href="#wallet"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-xs font-semibold tabular-nums-mono"
            >
              <span>{dict.nav.availableShort}:</span>
              <span>
                {formatMoney(userProfile.available_balance_usd, currency, rates, locale)}
              </span>
            </a>
          )}

          {/* Profile / Auth Button */}
          <button
            type="button"
            onClick={onOpenProfileModal}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] text-[13px] font-bold transition-colors"
          >
            <User size={16} strokeWidth={1.75} />
            <span className="max-w-[110px] truncate">
              {userProfile ? userProfile.full_name.split(" ")[0] : dict.nav.signIn}
            </span>
          </button>

          {/* Mobile Drawer Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg hover:bg-[#1E293B]"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#1E293B] bg-[#0F172A] px-4 py-3 flex flex-col gap-2.5 text-sm">
          <a href="#showcase" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-[#F59E0B]">
            {dict.nav.hotels}
          </a>
          <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-[#F59E0B]">
            {dict.nav.howItWorks}
          </a>
          <a href="#wallet" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-[#F59E0B]">
            {dict.nav.wallet}
          </a>
          <a href="#giftcards" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-[#F59E0B]">
            {dict.nav.giftcards}
          </a>
        </div>
      )}
    </header>
  );
}
