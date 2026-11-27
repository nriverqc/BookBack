"use client";

import React, { useCallback, useEffect, useState } from "react";
import { NextIntlClientProvider } from "next-intl";
import { Search, ShieldCheck, Gift, X } from "lucide-react";

import {
  DICTIONARIES,
  GLOBAL_MARKETS,
  type LocaleCode,
} from "@/i18n/dictionaries";
import {
  DEFAULT_EXCHANGE_RATES,
  type CurrencyCode,
  type ExchangeRateMap,
} from "@/lib/finance";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  SearchHero,
  type SearchParamsState,
} from "@/components/search/SearchHero";
import { BridgeModal } from "@/components/search/BridgeModal";
import {
  HotelShowcaseGrid,
  type HotelRecord,
  type OtaRecord,
} from "@/components/hotels/HotelShowcaseGrid";
import {
  WalletSection,
  type LedgerEntry,
} from "@/components/wallet/WalletSection";
import {
  GiftCardStore,
  type GiftcardOrderRecord,
  type GiftcardProduct,
} from "@/components/giftcards/GiftCardStore";
import { ProfileModal } from "@/components/profile/ProfileModal";
import {
  SocialProofToast,
  type SocialProofEvent,
} from "@/components/ui/SocialProofToast";

interface UserProfileState {
  id: string;
  email: string;
  full_name: string;
  country_code: string;
  preferred_locale: LocaleCode;
  preferred_currency: CurrencyCode;
  marketing_opt_in: boolean;
  pending_balance_usd: number;
  available_balance_usd: number;
  terms_version?: string;
}

function getDefaultDates() {
  const checkIn = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
  const checkOut = new Date(Date.now() + 17 * 86400000).toISOString().slice(0, 10);
  return { checkIn, checkOut };
}

export default function BookBackHomePage() {
  const defaultDates = getDefaultDates();

  const [locale, setLocale] = useState<LocaleCode>("es-CO");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [rates, setRates] = useState<ExchangeRateMap>(DEFAULT_EXCHANGE_RATES);
  const [hotels, setHotels] = useState<HotelRecord[]>([]);
  const [otas, setOtas] = useState<OtaRecord[]>([]);
  const [giftcards, setGiftcards] = useState<GiftcardProduct[]>([]);
  const [socialProof, setSocialProof] = useState<SocialProofEvent[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfileState | null>(null);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [orders, setOrders] = useState<GiftcardOrderRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [profileModalOpen, setProfileModalOpen] = useState<boolean>(false);
  const [legalModal, setLegalModal] = useState<"terms" | "privacy" | "affiliate" | null>(
    null
  );

  const [searchParams, setSearchParams] = useState<SearchParamsState>({
    destination: "",
    checkIn: defaultDates.checkIn,
    checkOut: defaultDates.checkOut,
    adults: 2,
    children: 0,
    rooms: 1,
  });

  const [bridgeState, setBridgeState] = useState<{
    open: boolean;
    otaName: string;
    trackingCode: string;
    redirectUrl: string;
  }>({
    open: false,
    otaName: "Klook",
    trackingCode: "BookBack",
    redirectUrl: "",
  });

  const dict = DICTIONARIES[locale] ?? DICTIONARIES["en-US"];

  const loadBootstrap = useCallback(
    async (identity?: { userId?: string; email?: string }) => {
      try {
        const qs = new URLSearchParams();
        if (identity?.userId) qs.set("userId", identity.userId);
        else if (identity?.email) qs.set("email", identity.email);

        const res = await fetch(`/api/bootstrap?${qs.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();

        setHotels(data.hotels ?? []);
        setOtas(data.otas ?? []);
        if (data.rates) setRates(data.rates);
        setGiftcards(data.giftcards ?? []);
        setSocialProof(data.socialProof ?? []);
        if (data.profile) setUserProfile(data.profile);
        setLedger(data.ledger ?? []);
        setOrders(data.orders ?? []);

        // Auto-detect market from CF-IPCountry when first loading without saved preference
        if (!identity?.userId && !identity?.email && data.detectedCountry) {
          const matched = GLOBAL_MARKETS.find(
            (m) => m.countryCode === String(data.detectedCountry).toUpperCase()
          );
          if (matched) {
            setLocale(matched.locale);
            setCurrency(matched.currency);
          }
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const savedId = window.localStorage.getItem("bookback_user_id") || undefined;
    const savedEmail = window.localStorage.getItem("bookback_user_email") || undefined;
    const savedLocale = window.localStorage.getItem("bookback_locale") as LocaleCode | null;
    const savedCurrency = window.localStorage.getItem("bookback_currency") as CurrencyCode | null;

    if (savedLocale && DICTIONARIES[savedLocale]) setLocale(savedLocale);
    if (savedCurrency) setCurrency(savedCurrency);

    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      supabase.auth.getUser().then(({ data }) => {
        if (data?.user?.email) {
          loadBootstrap({ userId: data.user.id, email: data.user.email });
        } else {
          loadBootstrap({ userId: savedId, email: savedEmail });
        }
      });
    } else {
      loadBootstrap({ userId: savedId, email: savedEmail });
    }
  }, [loadBootstrap]);

  const handleSelectMarket = (
    nextLocale: LocaleCode,
    nextCurrency: CurrencyCode,
    _countryCode: string
  ) => {
    setLocale(nextLocale);
    setCurrency(nextCurrency);
    window.localStorage.setItem("bookback_locale", nextLocale);
    window.localStorage.setItem("bookback_currency", nextCurrency);
  };

  const handleSaveProfile = async (payload: {
    email: string;
    fullName: string;
    countryCode: string;
    preferredLocale: LocaleCode;
    preferredCurrency: CurrencyCode;
    marketingOptIn: boolean;
    termsAccepted: boolean;
  }) => {
    const res = await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: userProfile?.id,
        ...payload,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Unable to save profile");
    }
    window.localStorage.setItem("bookback_user_id", data.profile.id);
    window.localStorage.setItem("bookback_user_email", data.profile.email);
    setUserProfile(data.profile);
    await loadBootstrap({ userId: data.profile.id });
  };

  const handleSignOut = async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    window.localStorage.removeItem("bookback_user_id");
    window.localStorage.removeItem("bookback_user_email");
    setUserProfile(null);
    setLedger([]);
    setOrders([]);
  };

  const handleBookOffer = async (offerPayload: {
    hotelId: string;
    hotelName: string;
    city: string;
    otaCode: string;
    otaName: string;
    quotedPriceUsd: number;
    estimatedRewardUsd: number;
    fallbackUrl: string;
  }) => {
    setBridgeState({
      open: true,
      otaName: offerPayload.otaName,
      trackingCode: userProfile?.id || "guest",
      redirectUrl: offerPayload.fallbackUrl,
    });

    try {
      const res = await fetch("/api/clicks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userProfile?.id || null,
          otaCode: offerPayload.otaCode,
          hotelId: offerPayload.hotelId,
          hotelName: offerPayload.hotelName,
          city: offerPayload.city,
          checkIn: searchParams.checkIn,
          checkOut: searchParams.checkOut,
          adults: searchParams.adults,
          children: searchParams.children,
          rooms: searchParams.rooms,
          quotedPriceUsd: offerPayload.quotedPriceUsd,
          displayCurrency: currency,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setBridgeState({
          open: true,
          otaName: offerPayload.otaName,
          trackingCode: data.clickId,
          redirectUrl: data.redirectUrl || offerPayload.fallbackUrl,
        });
      }
    } catch {
      // Fallback URL already set in modal
    }
  };

  const handleSimulateBooking = async () => {
    if (!userProfile) return;
    await fetch("/api/reconcile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "simulate_pending",
        userId: userProfile.id,
        bookingAmountUsd: 600,
        grossCommissionUsd: 39,
      }),
    });
    await loadBootstrap({ userId: userProfile.id });
  };

  const handleConfirmCheckout = async () => {
    if (!userProfile) return;
    await fetch("/api/reconcile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "confirm_checkout",
        userId: userProfile.id,
      }),
    });
    await loadBootstrap({ userId: userProfile.id });
  };

  const handleSyncTravelpayouts = async () => {
    const res = await fetch("/api/reconcile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "travelpayouts_sync",
        userId: userProfile?.id,
      }),
    });
    const data = await res.json();
    return data.message || `Status ${data.apiStatus ?? res.status}`;
  };

  const handleRedeemGiftcard = async (productId: string, amountUsd: number) => {
    if (!userProfile) return;
    const res = await fetch("/api/redeem", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: userProfile.id,
        productId,
        faceValueUsd: amountUsd,
        recipientEmail: userProfile.email,
        userLocale: locale,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Redemption error");
    }
    await loadBootstrap({ userId: userProfile.id });
  };

  return (
    <NextIntlClientProvider locale={locale} messages={{}}>
      <div className="min-h-screen flex flex-col bg-white text-[#0F172A]">
        <Navbar
          dict={dict}
          locale={locale}
          currency={currency}
          rates={rates}
          onSelectMarket={handleSelectMarket}
          userProfile={userProfile}
          onOpenProfileModal={() => setProfileModalOpen(true)}
        />

        <main className="flex-1">
          <SearchHero
            dict={dict}
            searchParams={searchParams}
            onChangeSearch={setSearchParams}
            onSubmitSearch={() => {
              document
                .getElementById("showcase")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          />

          {/* Skeleton Loader while initial bootstrap loads (Nielsen #1) */}
          {loading ? (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="h-80 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] animate-pulse"
                />
              ))}
            </section>
          ) : (
            <HotelShowcaseGrid
              dict={dict}
              locale={locale}
              currency={currency}
              rates={rates}
              hotels={hotels}
              otas={otas}
              searchParams={searchParams}
              onClearDestination={() =>
                setSearchParams((prev) => ({ ...prev, destination: "" }))
              }
              onBookOffer={handleBookOffer}
            />
          )}

          {/* Contextual 3-Step Visual Guide (Nielsen #10) */}
          <section
            id="how-it-works"
            className="bg-[#F8FAFC] border-y border-[#E2E8F0] py-12"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
              <h2 className="font-display font-bold text-2xl text-[#0F172A] tracking-[-0.01em]">
                {dict.stepsGuide.title}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="rounded-xl bg-white border border-[#E2E8F0] p-6 space-y-2 shadow-card">
                  <div className="w-10 h-10 rounded-lg bg-[#0F172A] text-white flex items-center justify-center">
                    <Search size={20} strokeWidth={1.75} />
                  </div>
                  <h3 className="font-display font-bold text-base text-[#0F172A]">
                    {dict.stepsGuide.step1Title}
                  </h3>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {dict.stepsGuide.step1Desc}
                  </p>
                </div>

                <div className="rounded-xl bg-white border border-[#E2E8F0] p-6 space-y-2 shadow-card">
                  <div className="w-10 h-10 rounded-lg bg-[#0F172A] text-[#F59E0B] flex items-center justify-center">
                    <ShieldCheck size={20} strokeWidth={1.75} />
                  </div>
                  <h3 className="font-display font-bold text-base text-[#0F172A]">
                    {dict.stepsGuide.step2Title}
                  </h3>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {dict.stepsGuide.step2Desc}
                  </p>
                </div>

                <div className="rounded-xl bg-white border border-[#E2E8F0] p-6 space-y-2 shadow-card">
                  <div className="w-10 h-10 rounded-lg bg-[#F59E0B] text-[#0F172A] flex items-center justify-center">
                    <Gift size={20} strokeWidth={1.75} />
                  </div>
                  <h3 className="font-display font-bold text-base text-[#0F172A]">
                    {dict.stepsGuide.step3Title}
                  </h3>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {dict.stepsGuide.step3Desc}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <WalletSection
            dict={dict}
            locale={locale}
            currency={currency}
            rates={rates}
            userProfile={userProfile}
            ledger={ledger}
            onSimulateBooking={handleSimulateBooking}
            onConfirmCheckout={handleConfirmCheckout}
            onSyncTravelpayouts={handleSyncTravelpayouts}
            onRequireAuth={() => setProfileModalOpen(true)}
          />

          <GiftCardStore
            dict={dict}
            locale={locale}
            currency={currency}
            rates={rates}
            products={giftcards}
            orders={orders}
            userProfile={userProfile}
            onRedeem={handleRedeemGiftcard}
            onRequireAuth={() => setProfileModalOpen(true)}
          />
        </main>

        <Footer dict={dict} onOpenLegal={(s) => setLegalModal(s)} />

        <SocialProofToast dict={dict} events={socialProof} />

        <BridgeModal
          open={bridgeState.open}
          dict={dict}
          otaName={bridgeState.otaName}
          trackingCode={bridgeState.trackingCode}
          redirectUrl={bridgeState.redirectUrl}
          onCancel={() => setBridgeState((prev) => ({ ...prev, open: false }))}
        />

        <ProfileModal
          open={profileModalOpen}
          dict={dict}
          locale={locale}
          currency={currency}
          userProfile={userProfile}
          onClose={() => setProfileModalOpen(false)}
          onSaveProfile={handleSaveProfile}
          onSelectMarket={handleSelectMarket}
          onSignOut={handleSignOut}
        />

        {/* Legal / Affiliate Disclosure Modal */}
        {legalModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/70 backdrop-blur-sm p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white border border-[#E2E8F0] p-6 space-y-4 shadow-card-hover">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg text-[#0F172A] capitalize">
                  {legalModal === "terms"
                    ? dict.footer.termsLink
                    : legalModal === "privacy"
                    ? dict.footer.privacyLink
                    : dict.footer.affiliateLink}
                </h3>
                <button
                  type="button"
                  onClick={() => setLegalModal(null)}
                  className="p-1.5 rounded-lg hover:bg-[#F8FAFC]"
                >
                  <X size={18} strokeWidth={1.75} />
                </button>
              </div>
              <div className="text-xs text-[#475569] space-y-2 leading-relaxed">
                <p>{dict.footer.disclaimer}</p>
                <p>{dict.footer.creditsNotice}</p>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setLegalModal(null)}
                  className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </NextIntlClientProvider>
  );
}
