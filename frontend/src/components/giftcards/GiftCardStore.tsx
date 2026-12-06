"use client";

import React, { useMemo, useState } from "react";
import {
  Gift,
  Plane,
  Car,
  ShoppingBag,
  Gamepad2,
  CreditCard,
  Copy,
  Check,
  X,
} from "lucide-react";
import type { Dictionary, LocaleCode } from "@/i18n/dictionaries";
import {
  formatMoney,
  MIN_REDEEM_USD,
  type CurrencyCode,
  type ExchangeRateMap,
} from "@/lib/finance";

export interface GiftcardProduct {
  id: string;
  brand_name: string;
  category_group:
    | "hotels_travel"
    | "mobility"
    | "shopping"
    | "entertainment"
    | "prepaid"
    | string;
  country_code: string;
  currency: string;
  available_denominations: number[];
  instructions_i18n?: Record<string, string> | null;
}

export interface GiftcardOrderRecord {
  id: string;
  brand_name: string;
  face_value_usd: number;
  redemption_code: string | null;
  redemption_pin: string | null;
  redemption_url: string | null;
  status: string;
  instructions_i18n?: Record<string, string> | null;
  created_at: string;
}

interface GiftCardStoreProps {
  dict: Dictionary;
  locale: LocaleCode;
  currency: CurrencyCode;
  rates: ExchangeRateMap;
  products: GiftcardProduct[];
  orders: GiftcardOrderRecord[];
  userProfile: {
    id: string;
    email: string;
    available_balance_usd: number;
  } | null;
  onRedeem: (productId: string, amountUsd: number) => Promise<void>;
  onRequireAuth: () => void;
}

const ORDERED_CATEGORIES = [
  "hotels_travel",
  "mobility",
  "shopping",
  "entertainment",
  "prepaid",
] as const;

interface BrandTheme {
  gradient: string;
  accentText: string;
  badge: string;
  mark: React.ReactNode;
}

function getBrandTheme(productId: string, brandName: string): BrandTheme {
  const id = productId.toLowerCase();
  if (id.includes("airbnb")) {
    return {
      gradient: "from-[#FF385C] to-[#E31C5F]",
      accentText: "text-white",
      badge: "bg-white/20 text-white",
      mark: (
        <svg viewBox="0 0 24 24" className="w-7 h-7 fill-white" aria-hidden="true">
          <path d="M12 2.2c-1.5 0-2.7 1.1-3.9 3.4-.9 1.8-2.6 5.6-3.4 7.7-.8 2.1-.4 4.1 1 5.3 1.3 1.1 3.2 1.2 4.7.3.7-.4 1.2-.9 1.6-1.5.4.6.9 1.1 1.6 1.5 1.5.9 3.4.8 4.7-.3 1.4-1.2 1.8-3.2 1-5.3-.8-2.1-2.5-5.9-3.4-7.7C14.7 3.3 13.5 2.2 12 2.2Zm0 13.2c-.8-1-1.3-2.1-1.3-3.1 0-.9.6-1.6 1.3-1.6s1.3.7 1.3 1.6c0 1-.5 2.1-1.3 3.1Z" />
        </svg>
      ),
    };
  }
  if (id.includes("hotels")) {
    return {
      gradient: "from-[#D32F2F] to-[#991B1B]",
      accentText: "text-white",
      badge: "bg-white/20 text-white",
      mark: (
        <span className="font-display font-extrabold text-lg tracking-tight text-white">
          H.com
        </span>
      ),
    };
  }
  if (id.includes("klook")) {
    return {
      gradient: "from-[#FF5B00] to-[#EA580C]",
      accentText: "text-white",
      badge: "bg-white/20 text-white",
      mark: (
        <svg viewBox="0 0 24 24" className="w-7 h-7 fill-white" aria-hidden="true">
          <circle cx="12" cy="12" r="9" fillOpacity="0.25" />
          <path d="M9 7v10h2v-4.2l4.1 4.2H18l-4.8-4.9L17.7 7h-2.8L11 11.1V7H9Z" />
        </svg>
      ),
    };
  }
  if (id.includes("uber")) {
    return {
      gradient: "from-[#111827] to-[#000000]",
      accentText: "text-white",
      badge: "bg-white/15 text-white",
      mark: (
        <span className="font-display font-bold text-lg tracking-tight text-white">
          Uber
        </span>
      ),
    };
  }
  if (id.includes("amazon")) {
    return {
      gradient: "from-[#232F3E] to-[#131921]",
      accentText: "text-white",
      badge: "bg-[#FF9900]/20 text-[#FF9900]",
      mark: (
        <span className="font-display font-extrabold text-base text-[#FF9900]">
          amazon
        </span>
      ),
    };
  }
  if (id.includes("spotify")) {
    return {
      gradient: "from-[#1DB954] to-[#15803D]",
      accentText: "text-white",
      badge: "bg-white/20 text-white",
      mark: (
        <svg viewBox="0 0 24 24" className="w-7 h-7 fill-white" aria-hidden="true">
          <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.6 14.4c-.2.3-.5.4-.8.2-2.2-1.3-5-1.6-8.3-.9-.3.1-.7-.1-.7-.4-.1-.3.1-.7.4-.7 3.6-.8 6.7-.4 9.2 1.1.3.1.4.5.2.7Zm1.2-2.7c-.2.3-.7.4-1 .2-2.5-1.5-6.3-2-9.3-1.1-.4.1-.8-.1-.9-.5-.1-.4.1-.8.5-.9 3.4-1 7.6-.5 10.5 1.3.3.2.4.7.2 1Zm.1-2.8c-3-1.8-8-2-10.9-1.1-.5.1-.9-.1-1.1-.6-.1-.5.1-.9.6-1.1 3.3-1 8.8-.8 12.3 1.3.4.2.5.8.3 1.2-.2.3-.8.5-1.2.3Z" />
        </svg>
      ),
    };
  }
  if (id.includes("netflix")) {
    return {
      gradient: "from-[#18181B] to-[#09090B]",
      accentText: "text-white",
      badge: "bg-[#E50914]/20 text-[#EF4444]",
      mark: (
        <span className="font-display font-black text-xl text-[#E50914]">
          N
        </span>
      ),
    };
  }
  if (id.includes("visa")) {
    return {
      gradient: "from-[#1A1F71] to-[#0F172A]",
      accentText: "text-white",
      badge: "bg-[#F59E0B]/20 text-[#F59E0B]",
      mark: (
        <span className="font-display font-black italic text-lg tracking-wider text-white">
          VISA
        </span>
      ),
    };
  }
  return {
    gradient: "from-[#0F172A] to-[#1E293B]",
    accentText: "text-white",
    badge: "bg-[#F59E0B]/20 text-[#F59E0B]",
    mark: (
      <span className="font-display font-bold text-base text-[#F59E0B]">
        {brandName.slice(0, 2).toUpperCase()}
      </span>
    ),
  };
}

export function GiftCardStore({
  dict,
  locale,
  currency,
  rates,
  products,
  orders,
  userProfile,
  onRedeem,
  onRequireAuth,
}: GiftCardStoreProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("hotels_travel");
  const [selectedDenoms, setSelectedDenoms] = useState<Record<string, number>>({});
  const [confirmItem, setConfirmItem] = useState<{
    product: GiftcardProduct;
    amountUsd: number;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const availableUsd = userProfile?.available_balance_usd ?? 0;
  const missingUsd = Math.max(0, MIN_REDEEM_USD - availableUsd);
  const progressPct = Math.min(100, Math.round((availableUsd / MIN_REDEEM_USD) * 100));
  const shortLang = locale.slice(0, 2);
  const isSpanish = locale.startsWith("es");

  const statusLabel = (status: string) => {
    if (status === "delivered") return isSpanish ? "Entregada" : "Delivered";
    if (status === "processing") return isSpanish ? "Procesando" : "Processing";
    if (status === "failed") return isSpanish ? "Fallida" : "Failed";
    return status;
  };

  const categoryIcons: Record<string, React.ReactNode> = {
    hotels_travel: <Plane size={16} strokeWidth={1.75} />,
    mobility: <Car size={16} strokeWidth={1.75} />,
    shopping: <ShoppingBag size={16} strokeWidth={1.75} />,
    entertainment: <Gamepad2 size={16} strokeWidth={1.75} />,
    prepaid: <CreditCard size={16} strokeWidth={1.75} />,
  };

  const visibleProducts = useMemo(() => {
    const byCat = products.filter((p) => p.category_group === selectedCategory);
    return byCat.length > 0 ? byCat : products;
  }, [products, selectedCategory]);

  const handleConfirmRedeem = async () => {
    if (!confirmItem) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onRedeem(confirmItem.product.id, confirmItem.amountUsd);
      setConfirmItem(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Redemption failed");
    } finally {
      setSubmitting(false);
    }
  };

  const copyCode = async (orderId: string, code: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedId(orderId);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <section id="giftcards" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div className="space-y-1.5">
        <h2 className="font-display font-bold text-2xl text-[#0F172A] tracking-[-0.01em] flex items-center gap-2.5">
          <Gift size={24} strokeWidth={1.75} className="text-[#F59E0B]" />
          <span>{dict.giftcards.title}</span>
        </h2>
        <p className="text-sm text-[#475569]">{dict.giftcards.subtitle}</p>
      </div>

      {/* Navy Progress Banner toward $10.00 USD minimum */}
      <div className="rounded-xl bg-[#0F172A] text-white p-5 sm:p-6 space-y-3 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="text-sm font-semibold">
            {missingUsd <= 0
              ? dict.giftcards.bannerReady.replace(
                  "{balance}",
                  `$${availableUsd.toFixed(2)} USD`
                )
              : dict.giftcards.bannerMissing.replace(
                  "{missing}",
                  `$${missingUsd.toFixed(2)} USD`
                )}
          </p>
          <span className="text-xs text-[#F59E0B] font-semibold tabular-nums-mono">
            {dict.giftcards.minRedeemNote}
          </span>
        </div>

        <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-[#F59E0B] transition-all duration-300 rounded-full"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Ordered Category Tabs ('Hotels & Travel' FIRST) */}
      <div className="flex flex-wrap items-center gap-2">
        {ORDERED_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                active
                  ? "bg-[#0F172A] text-white border-[#0F172A]"
                  : "bg-white text-[#475569] border-[#E2E8F0] hover:border-[#CBD5E1]"
              }`}
            >
              {categoryIcons[cat]}
              <span>{dict.giftcards.categories[cat]}</span>
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleProducts.map((product) => {
          const denominations = Array.isArray(product.available_denominations)
            ? product.available_denominations
            : [10, 25, 50];
          const minDenom = denominations[0] ?? 10;
          const activeDenom = selectedDenoms[product.id] ?? minDenom;
          const canRedeemSelected =
            availableUsd >= MIN_REDEEM_USD && availableUsd >= activeDenom;
          const missingForSelected = Math.max(0, activeDenom - availableUsd);
          const theme = getBrandTheme(product.id, product.brand_name);
          const instructions =
            product.instructions_i18n?.[shortLang] ||
            product.instructions_i18n?.en ||
            "";

          return (
            <div
              key={product.id}
              className="rounded-2xl bg-white border border-[#E2E8F0] shadow-card hover:shadow-card-hover transition-all overflow-hidden flex flex-col justify-between"
            >
              {/* Visual Branded Gift Card Face */}
              <div
                className={`bg-gradient-to-br ${theme.gradient} p-5 text-white relative overflow-hidden`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="w-12 h-12 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20">
                    {theme.mark}
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${theme.badge}`}
                  >
                    {product.country_code} • {product.currency}
                  </span>
                </div>
                <div className="mt-5 flex items-end justify-between gap-2">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-white/75 font-semibold">
                      {dict.giftcards.categories[
                        product.category_group as keyof typeof dict.giftcards.categories
                      ] || product.category_group}
                    </div>
                    <h3 className="font-display font-bold text-xl text-white leading-tight">
                      {product.brand_name}
                    </h3>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase text-white/75">
                      {isSpanish ? "Valor" : "Value"}
                    </div>
                    <div className="tabular-nums-mono font-bold text-2xl text-white">
                      ${activeDenom}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                {instructions && (
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {instructions}
                  </p>
                )}

                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {denominations.map((val) => {
                      const isSelected = activeDenom === val;
                      const affordable =
                        Boolean(userProfile) &&
                        availableUsd >= MIN_REDEEM_USD &&
                        availableUsd >= val;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() =>
                            setSelectedDenoms((prev) => ({
                              ...prev,
                              [product.id]: val,
                            }))
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold tabular-nums-mono border transition-all ${
                            isSelected
                              ? "bg-[#0F172A] border-[#0F172A] text-white shadow-sm"
                              : affordable
                              ? "bg-[#FEF3C7] border-[#F59E0B] text-[#0F172A] hover:bg-[#F59E0B]"
                              : "bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:border-[#CBD5E1]"
                          }`}
                        >
                          ${val} USD
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={Boolean(userProfile) && !canRedeemSelected}
                    onClick={() =>
                      userProfile
                        ? setConfirmItem({ product, amountUsd: activeDenom })
                        : onRequireAuth()
                    }
                    className={`w-full py-2.5 rounded-lg text-xs font-bold transition-colors ${
                      !userProfile || canRedeemSelected
                        ? "bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A]"
                        : "bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569] cursor-not-allowed"
                    }`}
                  >
                    {!userProfile
                      ? dict.nav.signIn
                      : canRedeemSelected
                      ? `${dict.giftcards.redeemBtn} ($${activeDenom} USD)`
                      : isSpanish
                      ? `Te faltan $${missingForSelected.toFixed(2)} USD`
                      : `Need $${missingForSelected.toFixed(2)} USD more`}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Issued Gift Cards History with 1-click Copy Code */}
      {orders.length > 0 && (
        <div className="rounded-xl bg-white border border-[#E2E8F0] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E2E8F0] font-display font-bold text-sm text-[#0F172A]">
            {dict.giftcards.myOrdersTitle}
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {orders.map((ord) => {
              const instr =
                ord.instructions_i18n?.[shortLang] || ord.instructions_i18n?.en || "";
              return (
                <div
                  key={ord.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-sm text-[#0F172A]">
                        {ord.brand_name} — ${ord.face_value_usd.toFixed(2)} USD
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          ord.status === "failed"
                            ? "bg-[#FEE2E2] text-[#DC2626]"
                            : ord.status === "processing"
                            ? "bg-[#FEF3C7] text-[#B45309]"
                            : "bg-[#DCFCE7] text-[#15803D]"
                        }`}
                      >
                        {statusLabel(ord.status)}
                      </span>
                    </div>
                    {instr && (
                      <p className="text-xs text-[#475569]">
                        <strong className="text-[#0F172A]">
                          {dict.giftcards.instructionsLabel}:
                        </strong>{" "}
                        {instr}
                      </p>
                    )}
                  </div>

                  {ord.redemption_code && (
                    <div className="flex items-center gap-2">
                      <code className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#CBD5E1] tabular-nums-mono text-sm font-bold text-[#0F172A]">
                        {ord.redemption_code}
                      </code>
                      <button
                        type="button"
                        onClick={() => copyCode(ord.id, ord.redemption_code!)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-[1.5px] border-[#0F172A] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-xs font-semibold"
                      >
                        {copiedId === ord.id ? (
                          <>
                            <Check size={14} strokeWidth={1.75} className="text-[#15803D]" />
                            <span>{dict.giftcards.copied}</span>
                          </>
                        ) : (
                          <>
                            <Copy size={14} strokeWidth={1.75} />
                            <span>{dict.giftcards.copyCode}</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Confirmation Modal with explicit Cancel button (Nielsen #3 Control & Freedom) */}
      {confirmItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E2E8F0] p-6 space-y-4 shadow-card-hover">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[#0F172A]">
                {dict.giftcards.confirmTitle}
              </h3>
              <button
                type="button"
                onClick={() => setConfirmItem(null)}
                className="p-1 rounded-lg hover:bg-[#F8FAFC]"
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>
            <p className="text-sm text-[#475569]">
              {dict.giftcards.confirmBody
                .replace("{brand}", confirmItem.product.brand_name)
                .replace("{amount}", confirmItem.amountUsd.toFixed(2))}
            </p>
            <div className="text-xs text-[#475569] tabular-nums-mono">
              ≈{" "}
              {formatMoney(confirmItem.amountUsd, currency, rates, locale)}
            </div>
            {errorMsg && (
              <p className="text-xs text-[#DC2626] bg-[#FEE2E2] px-3 py-2 rounded-lg">
                {errorMsg}
              </p>
            )}
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmItem(null)}
                className="px-4 py-2 rounded-lg border-[1.5px] border-[#0F172A] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-sm font-semibold"
              >
                {dict.giftcards.cancelBtn}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmRedeem}
                className="px-4 py-2 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] text-sm font-bold"
              >
                {submitting ? "..." : dict.giftcards.confirmActionBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
