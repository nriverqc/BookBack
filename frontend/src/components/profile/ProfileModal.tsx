"use client";

import React, { useState } from "react";
import { X, CheckCircle2, LogOut, Wallet, Gift, Shield } from "lucide-react";
import { BookBackLogo } from "@/components/brand/BookBackLogo";
import {
  GLOBAL_MARKETS,
  type Dictionary,
  type LocaleCode,
} from "@/i18n/dictionaries";
import { getSupabaseBrowserClient, isSupabaseOAuthReady } from "@/lib/supabase";
import type { CurrencyCode } from "@/lib/finance";

interface ProfileModalProps {
  open: boolean;
  dict: Dictionary;
  locale: LocaleCode;
  currency: CurrencyCode;
  userProfile: {
    id: string;
    email: string;
    full_name: string;
    country_code: string;
    marketing_opt_in: boolean;
    available_balance_usd: number;
    pending_balance_usd: number;
    terms_version?: string;
  } | null;
  onClose: () => void;
  onSaveProfile: (payload: {
    email: string;
    fullName: string;
    countryCode: string;
    preferredLocale: LocaleCode;
    preferredCurrency: CurrencyCode;
    marketingOptIn: boolean;
    termsAccepted: boolean;
  }) => Promise<void>;
  onSelectMarket: (locale: LocaleCode, currency: CurrencyCode, countryCode: string) => void;
  onNavigate: (section: "hotels" | "giftcards" | "wallet" | "how-it-works") => void;
  onSignOut: () => void;
}

export function ProfileModal({
  open,
  dict,
  locale,
  currency,
  userProfile,
  onClose,
  onSaveProfile,
  onSelectMarket,
  onNavigate,
  onSignOut,
}: ProfileModalProps) {
  const [fullName, setFullName] = useState(userProfile?.full_name || "");
  const [email, setEmail] = useState(userProfile?.email || "");
  const [countryCode, setCountryCode] = useState(userProfile?.country_code || "US");
  const [marketingOptIn, setMarketingOptIn] = useState(
    userProfile?.marketing_opt_in ?? false
  );
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const oauthReady = isSupabaseOAuthReady();

  const handleGoogleOAuth = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg(
        "Supabase ANON key not configured yet in .env.local. Use email login below or follow Deployment Guide Step 1."
      );
      return;
    }
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        scopes: "openid email profile",
        redirectTo: window.location.origin,
      },
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!termsAccepted) {
      setErrorMsg(dict.profile.termsRequired);
      return;
    }
    setErrorMsg(null);
    setSaving(true);
    try {
      await onSaveProfile({
        email: userProfile?.email || email,
        fullName: fullName || userProfile?.full_name || "Traveler",
        countryCode,
        preferredLocale: locale,
        preferredCurrency: currency,
        marketingOptIn,
        termsAccepted,
      });
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-2xl bg-white border border-[#E2E8F0] shadow-card-hover p-6 space-y-5 my-8">
        <div className="flex items-start justify-between">
          <BookBackLogo variant="stacked" size="sm" />
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[#F8FAFC] text-[#475569]"
            aria-label="Close"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>

        <h3 className="font-display font-bold text-xl text-[#0F172A]">
          {dict.profile.modalTitle}
        </h3>

        {userProfile ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 flex items-center justify-between gap-3">
              <div>
                <div className="font-display font-bold text-base text-[#0F172A]">
                  {userProfile.full_name}
                </div>
                <div className="text-xs text-[#475569]">{userProfile.email}</div>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#15803D] text-xs font-semibold">
                <CheckCircle2 size={13} strokeWidth={1.75} />
                {dict.profile.verifiedBadge}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl bg-[#0F172A] text-white p-3">
                <div className="text-[11px] text-slate-300">
                  {dict.wallet.availableTitle}
                </div>
                <div className="tabular-nums-mono font-bold text-lg text-[#F59E0B]">
                  ${userProfile.available_balance_usd.toFixed(2)} USD
                </div>
              </div>
              <div className="rounded-xl bg-white border border-[#E2E8F0] p-3">
                <div className="text-[11px] text-[#475569]">
                  {dict.wallet.pendingTitle}
                </div>
                <div className="tabular-nums-mono font-bold text-lg text-[#0F172A]">
                  ${userProfile.pending_balance_usd.toFixed(2)} USD
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onNavigate("wallet");
                  onClose();
                }}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-[#0F172A] text-white text-xs font-semibold"
              >
                <Wallet size={15} strokeWidth={1.75} />
                <span>{dict.profile.quickWallet}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate("giftcards");
                  onClose();
                }}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-[#F59E0B] text-[#0F172A] text-xs font-bold"
              >
                <Gift size={15} strokeWidth={1.75} />
                <span>{dict.profile.quickGiftcards}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogleOAuth}
              className="w-full py-2.5 px-4 rounded-lg border-[1.5px] border-[#0F172A] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Shield size={16} strokeWidth={1.75} className="text-[#F59E0B]" />
              <span>{dict.profile.googleBtn}</span>
            </button>
            <p className="text-[11px] text-[#475569] text-center">
              {dict.profile.googleHint}{" "}
              {!oauthReady && "(Pending NEXT_PUBLIC_SUPABASE_ANON_KEY)"}
            </p>
            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-[#E2E8F0]" />
              <span className="flex-shrink mx-3 text-xs text-[#475569]">
                {dict.profile.orEmail}
              </span>
              <div className="flex-grow border-t border-[#E2E8F0]" />
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {!userProfile && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">
                  {dict.profile.fullNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nicolas Ramirez"
                  className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">
                  {dict.profile.emailLabel}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="traveler@bookback.app"
                  className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] text-sm"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#475569] mb-1">
              {dict.profile.countryLabel}
            </label>
            <select
              value={locale}
              onChange={(e) => {
                const m = GLOBAL_MARKETS.find((x) => x.locale === e.target.value);
                if (m) {
                  setCountryCode(m.countryCode);
                  onSelectMarket(m.locale, m.currency, m.countryCode);
                }
              }}
              className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] text-sm bg-white"
            >
              {GLOBAL_MARKETS.map((m) => (
                <option key={m.locale} value={m.locale}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#475569] cursor-pointer">
            <input
              type="checkbox"
              checked={marketingOptIn}
              onChange={(e) => setMarketingOptIn(e.target.checked)}
              className="mt-0.5 rounded border-[#CBD5E1]"
            />
            <span>{dict.profile.marketingLabel}</span>
          </label>

          {!userProfile && (
            <label className="flex items-start gap-2.5 text-xs text-[#0F172A] cursor-pointer">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 rounded border-[#CBD5E1]"
              />
              <span>{dict.profile.termsLabel}</span>
            </label>
          )}

          {errorMsg && (
            <p className="text-xs text-[#DC2626] bg-[#FEE2E2] px-3 py-2 rounded-lg">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 pt-2">
            {userProfile ? (
              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E2E8F0] hover:bg-[#FEE2E2] hover:text-[#DC2626] text-xs font-semibold text-[#475569]"
              >
                <LogOut size={14} strokeWidth={1.75} />
                <span>{dict.profile.signOut}</span>
              </button>
            ) : (
              <span className="text-[11px] text-[#475569]">
                {dict.profile.legalStatus}
              </span>
            )}

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold"
            >
              {saving ? "..." : dict.profile.saveContinueBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
