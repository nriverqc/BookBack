"use client";

import React, { useCallback, useEffect, useState } from "react";
import { NextIntlClientProvider } from "next-intl";
import { Gift, ArrowRight, Wallet, X } from "lucide-react";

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
import {
  INITIAL_GIFTCARDS,
  INITIAL_HOTELS,
  INITIAL_OTAS,
} from "@/lib/catalog-data";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { Navbar, type ActiveSection } from "@/components/layout/Navbar";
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
import { HowItWorksSection } from "@/components/howitworks/HowItWorksSection";
import { ProfileModal } from "@/components/profile/ProfileModal";
import {
  SocialProofToast,
  type SocialProofEvent,
} from "@/components/ui/SocialProofToast";

interface UserProfileState {
  id: string;
  email: string;
  full_name: string;
  role?: string;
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

async function readJsonSafe(res: Response): Promise<Record<string, unknown>> {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return { error: text.slice(0, 200) || `HTTP ${res.status}` };
  }
}

export default function BookBackHomePage() {
  const defaultDates = getDefaultDates();

  const [activeSection, setActiveSection] = useState<ActiveSection>("hotels");
  const [locale, setLocale] = useState<LocaleCode>("es-CO");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [rates, setRates] = useState<ExchangeRateMap>(DEFAULT_EXCHANGE_RATES);
  // Pre-populated with curated global catalog so hotels & gift cards render immediately (0ms + SEO)
  const [hotels, setHotels] = useState<HotelRecord[]>(INITIAL_HOTELS);
  const [otas, setOtas] = useState<OtaRecord[]>(INITIAL_OTAS);
  const [giftcards, setGiftcards] =
    useState<GiftcardProduct[]>(INITIAL_GIFTCARDS);
  const [socialProof, setSocialProof] = useState<SocialProofEvent[]>([]);
  const [sandboxMode, setSandboxMode] = useState<boolean>(true);
  const [userProfile, setUserProfile] = useState<UserProfileState | null>(null);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [orders, setOrders] = useState<GiftcardOrderRecord[]>([]);
  const [profileModalOpen, setProfileModalOpen] = useState<boolean>(false);
  const [legalModal, setLegalModal] = useState<
    "terms" | "privacy" | "affiliate" | null
  >(null);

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

  const handleNavigate = useCallback((section: ActiveSection) => {
    setActiveSection(section);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${section}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  // Support deep links like #giftcards, #wallet, #how-it-works
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace("#", "") as ActiveSection;
      if (
        hash === "hotels" ||
        hash === "giftcards" ||
        hash === "wallet" ||
        hash === "how-it-works"
      ) {
        setActiveSection(hash);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const getAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return {};
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  const loadBootstrap = useCallback(
    async (identity?: { userId?: string; email?: string }) => {
      try {
        const authHeaders = await getAuthHeaders();
        const res = await fetch("/api/bootstrap", {
          cache: "no-store",
          headers: authHeaders,
        });
        if (!res.ok) return;
        const data = await res.json();

        if (Array.isArray(data.hotels) && data.hotels.length > 0) {
          setHotels(data.hotels);
        }
        if (Array.isArray(data.otas) && data.otas.length > 0) {
          setOtas(data.otas);
        }
        if (data.rates) setRates(data.rates);
        if (Array.isArray(data.giftcards) && data.giftcards.length > 0) {
          setGiftcards(data.giftcards);
        }
        setSocialProof(data.socialProof ?? []);
        if (typeof data.sandboxMode === "boolean") setSandboxMode(data.sandboxMode);
        if (data.profile) setUserProfile(data.profile);
        setLedger(data.ledger ?? []);
        setOrders(data.orders ?? []);

        if (!identity?.userId && !identity?.email && data.detectedCountry) {
          const matched = GLOBAL_MARKETS.find(
            (m) => m.countryCode === String(data.detectedCountry).toUpperCase()
          );
          if (matched) {
            setLocale(matched.locale);
            setCurrency(matched.currency);
          }
        }
      } catch {
        // Preloaded catalog stays active if API is momentarily unreachable
      }
    },
    [getAuthHeaders]
  );

  useEffect(() => {
    const savedId = window.localStorage.getItem("bookback_user_id") || undefined;
    const savedEmail =
      window.localStorage.getItem("bookback_user_email") || undefined;
    const savedLocale = window.localStorage.getItem(
      "bookback_locale"
    ) as LocaleCode | null;
    const savedCurrency = window.localStorage.getItem(
      "bookback_currency"
    ) as CurrencyCode | null;

    if (savedLocale && DICTIONARIES[savedLocale]) setLocale(savedLocale);
    if (savedCurrency) setCurrency(savedCurrency);

    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const syncGoogleUser = async (user: {
        id: string;
        email?: string;
        user_metadata?: Record<string, unknown>;
      }) => {
        if (!user.email) return;
        const fullName =
          (user.user_metadata?.full_name as string) ||
          (user.user_metadata?.name as string) ||
          user.email.split("@")[0];
        const pendingMarketing =
          window.localStorage.getItem("bookback_pending_marketing_opt_in") === "true";

        // Immediate UI profile state from verified Google session
        setUserProfile((prev) => ({
          id: user.id,
          email: user.email!,
          full_name: fullName,
          role: prev?.role ?? "traveler",
          country_code: prev?.country_code ?? "CO",
          preferred_locale: savedLocale || "es-CO",
          preferred_currency: savedCurrency || "USD",
          marketing_opt_in: pendingMarketing || (prev?.marketing_opt_in ?? false),
          pending_balance_usd: prev?.pending_balance_usd ?? 0,
          available_balance_usd: prev?.available_balance_usd ?? 0,
          terms_version: "v1.0",
        }));

        // Sync directly with Supabase RLS table (and backend API only if needed)
        let hasExistingProfile = false;
        try {
          const { data: dbProfile } = await supabase
            .from("profiles")
            .select(
              "id, email, full_name, role, country_code, preferred_locale, preferred_currency, marketing_opt_in, pending_balance_usd, available_balance_usd, terms_version"
            )
            .eq("id", user.id)
            .maybeSingle();

          if (dbProfile) {
            hasExistingProfile = true;
            setUserProfile({
              ...dbProfile,
              preferred_locale: (dbProfile.preferred_locale as LocaleCode) || "es-CO",
              preferred_currency: (dbProfile.preferred_currency as CurrencyCode) || "USD",
              pending_balance_usd: Number(dbProfile.pending_balance_usd ?? 0),
              available_balance_usd: Number(dbProfile.available_balance_usd ?? 0),
            });
          }
        } catch {
          // Non-fatal if profile row is still propagating
        }

        if (!hasExistingProfile || pendingMarketing) {
          const authHeaders = await getAuthHeaders();
          await fetch("/api/profile", {
            method: "POST",
            headers: { "Content-Type": "application/json", ...authHeaders },
            body: JSON.stringify({
              id: user.id,
              email: user.email,
              fullName,
              countryCode: "CO",
              preferredLocale: savedLocale || "es-CO",
              preferredCurrency: savedCurrency || "USD",
              termsAccepted: true,
              marketingOptIn: pendingMarketing,
            }),
          }).catch(() => {});
          if (pendingMarketing) {
            window.localStorage.removeItem("bookback_pending_marketing_opt_in");
          }
        }

        window.localStorage.setItem("bookback_user_id", user.id);
        window.localStorage.setItem("bookback_user_email", user.email);
        await loadBootstrap({ userId: user.id, email: user.email });
      };

      supabase.auth.getUser().then(({ data }) => {
        if (data?.user?.email) {
          syncGoogleUser(data.user);
        } else {
          loadBootstrap({ userId: savedId, email: savedEmail });
        }
      });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user?.email) {
          syncGoogleUser(session.user);
        }
      });
      return () => subscription.unsubscribe();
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
    const authHeaders = await getAuthHeaders();
    const res = await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders },
      body: JSON.stringify({
        id: userProfile?.id,
        ...payload,
      }),
    });
    const data = await readJsonSafe(res);
    if (!res.ok || !data.profile) {
      throw new Error(
        String(data.detail || data.error || "Unable to save profile")
      );
    }
    const savedProfile = data.profile as UserProfileState;
    window.localStorage.setItem("bookback_user_id", savedProfile.id);
    window.localStorage.setItem("bookback_user_email", savedProfile.email);
    setUserProfile(savedProfile);
    await loadBootstrap({ userId: savedProfile.id });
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
      const authHeaders = await getAuthHeaders();
      const res = await fetch("/api/clicks", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders },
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
      // Fallback URL already set
    }
  };

  const handleSimulateBooking = async () => {
    if (!userProfile) return;
    const authHeaders = await getAuthHeaders();
    const res = await fetch("/api/reconcile", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders },
      body: JSON.stringify({
        mode: "simulate_pending",
        userId: userProfile.id,
        bookingAmountUsd: 600,
        grossCommissionUsd: 39,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || err.error || "Simulation failed");
    }
    const data = await res.json();
    await loadBootstrap({ userId: userProfile.id });
    return data.message;
  };

  const handleConfirmCheckout = async () => {
    if (!userProfile) return;
    const authHeaders = await getAuthHeaders();
    const res = await fetch("/api/reconcile", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders },
      body: JSON.stringify({
        mode: "confirm_checkout",
        userId: userProfile.id,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || err.error || "Confirmation failed");
    }
    const data = await res.json();
    await loadBootstrap({ userId: userProfile.id });
    return data.message;
  };

  const handleResetSandbox = async () => {
    if (!userProfile) return;
    const authHeaders = await getAuthHeaders();
    const res = await fetch("/api/reconcile", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders },
      body: JSON.stringify({
        mode: "reset_sandbox",
        userId: userProfile.id,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || err.error || "Sandbox reset failed");
    }
    const data = await res.json();
    await loadBootstrap({ userId: userProfile.id });
    return data.message;
  };

  const handleSyncTravelpayouts = async () => {
    const authHeaders = await getAuthHeaders();
    const res = await fetch("/api/reconcile", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders },
      body: JSON.stringify({
        mode: "travelpayouts_sync",
        userId: userProfile?.id,
      }),
    });
    const data = await res.json();
    return data.message || data.detail || data.error || `Status ${data.apiStatus ?? res.status}`;
  };

  const handleRedeemGiftcard = async (productId: string, amountUsd: number) => {
    if (!userProfile) return;
    const authHeaders = await getAuthHeaders();
    const res = await fetch("/api/redeem", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders },
      body: JSON.stringify({
        userId: userProfile.id,
        productId,
        faceValueUsd: amountUsd,
        recipientEmail: userProfile.email,
        userLocale: locale,
      }),
    });
    const data = await readJsonSafe(res);
    if (!res.ok) {
      throw new Error(String(data.detail || data.error || "Redemption error"));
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
          activeSection={activeSection}
          onNavigate={handleNavigate}
          onSelectMarket={handleSelectMarket}
          userProfile={userProfile}
          onOpenProfileModal={() => setProfileModalOpen(true)}
        />

        <main className="flex-1">
          {/* DEDICATED VIEW 1: HOTELS & MULTI-OTA COMPARATOR */}
          {activeSection === "hotels" && (
            <>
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

              {/* Clean Cross-Section Callout Banner to Gift Cards & Wallet */}
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
                <div className="rounded-2xl bg-[#0F172A] text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-card">
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F59E0B] uppercase tracking-wide">
                      <Gift size={14} strokeWidth={1.75} />
                      <span>{dict.nav.giftcards}</span>
                    </div>
                    <h2 className="font-display font-bold text-xl sm:text-2xl">
                      {dict.giftcards.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300">
                      {dict.giftcards.subtitle}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleNavigate("giftcards")}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] text-xs font-bold transition-colors"
                    >
                      <Gift size={15} strokeWidth={1.75} />
                      <span>{dict.nav.giftcards}</span>
                      <ArrowRight size={14} strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigate("wallet")}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1E293B] hover:bg-slate-800 border border-slate-700 text-white text-xs font-semibold transition-colors"
                    >
                      <Wallet size={15} strokeWidth={1.75} />
                      <span>{dict.nav.wallet}</span>
                    </button>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* DEDICATED VIEW 2: GIFT CARDS STORE */}
          {activeSection === "giftcards" && (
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
          )}

          {activeSection === "wallet" && (
            <WalletSection
              dict={dict}
              locale={locale}
              currency={currency}
              rates={rates}
              userProfile={userProfile}
              ledger={ledger}
              sandboxMode={sandboxMode}
              onSimulateBooking={handleSimulateBooking}
              onConfirmCheckout={handleConfirmCheckout}
              onSyncTravelpayouts={handleSyncTravelpayouts}
              onResetSandbox={handleResetSandbox}
              onRequireAuth={() => setProfileModalOpen(true)}
              onGoToGiftCards={() => handleNavigate("giftcards")}
              onExploreHotels={() => handleNavigate("hotels")}
            />
          )}

          {/* DEDICATED VIEW 4: HOW IT WORKS & REWARD TRANSPARENCY */}
          {activeSection === "how-it-works" && (
            <HowItWorksSection
              dict={dict}
              locale={locale}
              onNavigate={handleNavigate}
            />
          )}
        </main>

        <Footer
          dict={dict}
          onNavigate={handleNavigate}
          onOpenLegal={(s) => setLegalModal(s)}
        />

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
          onNavigate={handleNavigate}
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
                  {locale.startsWith("es") ? "Entendido" : "Close"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </NextIntlClientProvider>
  );
}
