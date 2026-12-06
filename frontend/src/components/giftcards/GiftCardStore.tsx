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
          const canRedeemMin = availableUsd >= MIN_REDEEM_USD && availableUsd >= minDenom;
          const instructions =
            product.instructions_i18n?.[shortLang] ||
            product.instructions_i18n?.en ||
            "";

          return (
            <div
              key={product.id}
              className="rounded-xl bg-white border border-[#E2E8F0] p-5 shadow-card flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-[11px] font-semibold">
                    {dict.giftcards.categories[
                      product.category_group as keyof typeof dict.giftcards.categories
                    ] || product.category_group}
                  </span>
                  <span className="text-xs font-semibold text-[#475569]">
                    {product.country_code} • {product.currency}
                  </span>
                </div>

                <h3 className="font-display font-bold text-lg text-[#0F172A]">
                  {product.brand_name}
                </h3>

                {instructions && (
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {instructions}
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {denominations.map((val) => {
                    const affordable =
                      Boolean(userProfile) &&
                      availableUsd >= MIN_REDEEM_USD &&
                      availableUsd >= val;
                    return (
                      <button
                        key={val}
                        type="button"
                        disabled={!affordable}
                        onClick={() =>
                          userProfile
                            ? setConfirmItem({ product, amountUsd: val })
                            : onRequireAuth()
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold tabular-nums-mono border transition-colors ${
                          affordable
                            ? "bg-[#FEF3C7] border-[#F59E0B] text-[#0F172A] hover:bg-[#F59E0B]"
                            : "bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] opacity-60 cursor-not-allowed"
                        }`}
                      >
                        ${val} USD
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={Boolean(userProfile) && !canRedeemMin}
                  onClick={() =>
                    userProfile
                      ? setConfirmItem({ product, amountUsd: minDenom })
                      : onRequireAuth()
                  }
                  className={`w-full py-2.5 rounded-lg text-xs font-bold transition-colors ${
                    !userProfile || canRedeemMin
                      ? "bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A]"
                      : "bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569] cursor-not-allowed"
                  }`}
                >
                  {!userProfile
                    ? dict.nav.signIn
                    : canRedeemMin
                    ? `${dict.giftcards.redeemBtn} ($${minDenom} USD)`
                    : dict.giftcards.lockedBtn}
                </button>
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
