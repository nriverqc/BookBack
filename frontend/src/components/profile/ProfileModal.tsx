"use client";

import React, { useState } from "react";
import { X, CheckCircle2, LogOut, Wallet, Gift } from "lucide-react";
import { BookBackLogo } from "@/components/brand/BookBackLogo";
import {
  GLOBAL_MARKETS,
  type Dictionary,
  type LocaleCode,
} from "@/i18n/dictionaries";
import { getSupabaseBrowserClient } from "@/lib/supabase";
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
  onSelectMarket: (
    locale: LocaleCode,
    currency: CurrencyCode,
    countryCode: string
  ) => void;
  onNavigate: (
    section: "hotels" | "giftcards" | "wallet" | "how-it-works"
  ) => void;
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
  const [marketingOptIn, setMarketingOptIn] = useState(
    userProfile?.marketing_opt_in ?? false
  );
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleGoogleOAuth = async () => {
    if (!termsAccepted) {
      setErrorMsg(dict.profile.termsRequired);
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg(
        locale.startsWith("es")
          ? "El inicio de sesión con Google no está disponible en este momento. Intenta más tarde."
          : "Google sign-in is temporarily unavailable. Please try again later."
      );
      return;
    }

    setErrorMsg(null);
    window.localStorage.setItem(
      "bookback_pending_marketing_opt_in",
      String(marketingOptIn)
    );
    window.localStorage.setItem("bookback_pending_terms_accepted", "true");

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        scopes: "openid email profile",
        redirectTo: window.location.origin,
      },
    });
    if (error) {
      setErrorMsg(error.message);
    }
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    setErrorMsg(null);
    setSaving(true);
    try {
      await onSaveProfile({
        email: userProfile.email,
        fullName: userProfile.full_name,
        countryCode: userProfile.country_code,
        preferredLocale: locale,
        preferredCurrency: currency,
        marketingOptIn,
        termsAccepted: true,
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
      <div className="w-full max-w-md rounded-2xl bg-white border border-[#E2E8F0] shadow-card-hover p-6 space-y-5 my-8">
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
          <form onSubmit={handleSavePreferences} className="space-y-4">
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

            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">
                {dict.profile.countryLabel}
              </label>
              <select
                value={locale}
                onChange={(e) => {
                  const m = GLOBAL_MARKETS.find(
                    (x) => x.locale === e.target.value
                  );
                  if (m) {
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

            {errorMsg && (
              <p className="text-xs text-[#DC2626] bg-[#FEE2E2] px-3 py-2 rounded-lg">
                {errorMsg}
              </p>
            )}

            <div className="flex items-center justify-between gap-2 pt-2">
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
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold"
              >
                {saving ? "..." : dict.profile.saveContinueBtn}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="flex items-start gap-2.5 text-xs text-[#0F172A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 rounded border-[#CBD5E1]"
                />
                <span>{dict.profile.termsLabel}</span>
              </label>
              <div className="flex items-center gap-3 pl-6 text-[11px] text-[#475569]">
                <a
                  href="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-[#0F172A]"
                >
                  {dict.footer.termsLink}
                </a>
                <span>•</span>
                <a
                  href="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-[#0F172A]"
                >
                  {dict.footer.privacyLink}
                </a>
              </div>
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

            {errorMsg && (
              <p className="text-xs text-[#DC2626] bg-[#FEE2E2] px-3 py-2 rounded-lg">
                {errorMsg}
              </p>
            )}

            <button
              type="button"
              onClick={handleGoogleOAuth}
              className="w-full py-3 px-4 rounded-xl bg-white hover:bg-[#F8FAFC] text-[#0F172A] border border-[#CBD5E1] text-sm font-semibold flex items-center justify-center gap-3 transition-colors shadow-sm"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="shrink-0"
              >
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>{dict.profile.googleBtn}</span>
            </button>

            <p className="text-[11px] text-[#475569] text-center">
              {dict.profile.googleHint}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
