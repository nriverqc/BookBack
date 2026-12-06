"use client";

import React, { useState } from "react";
import {
  Globe,
  Wallet,
  Gift,
  User,
  Menu,
  X,
  CheckCircle2,
  Building2,
  HelpCircle,
} from "lucide-react";
import { BookBackLogo } from "@/components/brand/BookBackLogo";
import {
  GLOBAL_MARKETS,
  type Dictionary,
  type LocaleCode,
} from "@/i18n/dictionaries";
import {
  formatMoney,
  type CurrencyCode,
  type ExchangeRateMap,
} from "@/lib/finance";

export type ActiveSection = "hotels" | "giftcards" | "wallet" | "how-it-works";

interface NavbarProps {
  dict: Dictionary;
  locale: LocaleCode;
  currency: CurrencyCode;
  rates: ExchangeRateMap;
  activeSection: ActiveSection;
  onNavigate: (section: ActiveSection) => void;
  onSelectMarket: (
    locale: LocaleCode,
    currency: CurrencyCode,
    countryCode: string
  ) => void;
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
  activeSection,
  onNavigate,
  onSelectMarket,
  userProfile,
  onOpenProfileModal,
}: NavbarProps) {
  const [marketMenuOpen, setMarketMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeMarket =
    GLOBAL_MARKETS.find((m) => m.locale === locale) ?? GLOBAL_MARKETS[0];

  const navItems: Array<{
    id: ActiveSection;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "hotels",
      label: dict.nav.hotels,
      icon: <Building2 size={16} strokeWidth={1.75} />,
    },
    {
      id: "giftcards",
      label: dict.nav.giftcards,
      icon: <Gift size={16} strokeWidth={1.75} className="text-[#F59E0B]" />,
    },
    {
      id: "wallet",
      label: dict.nav.wallet,
      icon: <Wallet size={16} strokeWidth={1.75} />,
    },
    {
      id: "how-it-works",
      label: dict.nav.howItWorks,
      icon: <HelpCircle size={16} strokeWidth={1.75} />,
    },
  ];

  const handleNavClick = (section: ActiveSection) => {
    onNavigate(section);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0F172A] text-white border-b border-[#1E293B] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => handleNavClick("hotels")}
          className="flex items-center focus:outline-none"
          aria-label="BookBack Home"
        >
          <BookBackLogo variant="inverse" size="sm" />
        </button>

        {/* Dedicated View Switcher (Desktop) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-1.5"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-semibold transition-all ${
                  isActive
                    ? "bg-[#1E293B] text-[#F59E0B] ring-1 ring-[#F59E0B]/40"
                    : "text-slate-200 hover:text-white hover:bg-[#1E293B]/60"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* 1-Click Market / Language / Currency Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMarketMenuOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E293B] hover:bg-slate-800 border border-slate-700 text-xs font-medium text-white transition-colors"
              aria-label="Select language and currency"
            >
              <Globe size={15} strokeWidth={1.75} className="text-[#F59E0B]" />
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
                        selected
                          ? "bg-[#FEF3C7]/60 font-semibold text-[#0F172A]"
                          : ""
                      }`}
                    >
                      <span>{m.label}</span>
                      {selected && (
                        <CheckCircle2
                          size={15}
                          strokeWidth={1.75}
                          className="text-[#F59E0B]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Wallet Quick Pill when logged in */}
          {userProfile && (
            <button
              type="button"
              onClick={() => handleNavClick("wallet")}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-xs font-semibold tabular-nums-mono hover:bg-[#F59E0B] hover:text-[#0F172A] transition-colors"
            >
              <span>{dict.nav.availableShort}:</span>
              <span>
                {formatMoney(
                  userProfile.available_balance_usd,
                  currency,
                  rates,
                  locale
                )}
              </span>
            </button>
          )}

          {/* Profile / Auth Button */}
          <button
            type="button"
            onClick={onOpenProfileModal}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-[13px] font-bold transition-colors ${
              userProfile
                ? "bg-[#1E293B] hover:bg-slate-800 border border-slate-600 text-white"
                : "bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A]"
            }`}
          >
            <User
              size={16}
              strokeWidth={1.75}
              className={userProfile ? "text-[#F59E0B]" : "text-[#0F172A]"}
            />
            <span className="max-w-[100px] truncate">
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
            {mobileMenuOpen ? (
              <X size={20} strokeWidth={1.75} />
            ) : (
              <Menu size={20} strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      {/* Quick Mobile Section Bar (always visible on small screens for 1-tap switching) */}
      <div className="md:hidden border-t border-[#1E293B] bg-[#0F172A] px-2 py-2 grid grid-cols-4 gap-1">
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-lg text-[11px] font-semibold transition-colors ${
                isActive
                  ? "bg-[#1E293B] text-[#F59E0B]"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {item.icon}
              <span className="truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Extra Mobile Dropdown if user taps Menu icon */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#1E293B] bg-[#1E293B] px-4 py-3 flex flex-col gap-2 text-sm">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className="py-1.5 text-left flex items-center gap-2 text-white hover:text-[#F59E0B]"
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
