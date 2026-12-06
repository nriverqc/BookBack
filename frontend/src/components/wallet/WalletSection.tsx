"use client";

import React, { useState } from "react";
import {
  Wallet,
  Clock,
  CheckCircle2,
  Info,
  RefreshCw,
  Gift,
  Trash2,
} from "lucide-react";
import type { Dictionary, LocaleCode } from "@/i18n/dictionaries";
import { formatMoney, type CurrencyCode, type ExchangeRateMap } from "@/lib/finance";

export interface LedgerEntry {
  id: string;
  transaction_type: string;
  amount_usd: number;
  balance_after_usd: number;
  description_i18n: Record<string, string>;
  created_at: string;
}

interface WalletSectionProps {
  dict: Dictionary;
  locale: LocaleCode;
  currency: CurrencyCode;
  rates: ExchangeRateMap;
  userProfile: {
    id: string;
    role?: string;
    pending_balance_usd: number;
    available_balance_usd: number;
  } | null;
  ledger: LedgerEntry[];
  sandboxMode?: boolean;
  onSimulateBooking: () => Promise<string | void>;
  onConfirmCheckout: () => Promise<string | void>;
  onSyncTravelpayouts: () => Promise<string>;
  onResetSandbox?: () => Promise<string | void>;
  onRequireAuth: () => void;
  onGoToGiftCards: () => void;
  onExploreHotels?: () => void;
}

export function WalletSection({
  dict,
  locale,
  currency,
  rates,
  userProfile,
  ledger,
  sandboxMode = true,
  onSimulateBooking,
  onConfirmCheckout,
  onSyncTravelpayouts,
  onResetSandbox,
  onRequireAuth,
  onGoToGiftCards,
  onExploreHotels,
}: WalletSectionProps) {
  const [showPopover, setShowPopover] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const availableUsd = userProfile?.available_balance_usd ?? 0;
  const pendingUsd = userProfile?.pending_balance_usd ?? 0;
  const shortLang = locale.slice(0, 2);
  const isSpanish = locale.startsWith("es");

  const runAction = async (key: string, fn: () => Promise<unknown>) => {
    setBusyAction(key);
    setSyncMessage(null);
    setErrorMsg(null);
    try {
      const res = await fn();
      if (typeof res === "string") setSyncMessage(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <section id="wallet" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div className="space-y-1.5">
        <h2 className="font-display font-bold text-2xl text-[#0F172A] tracking-[-0.01em] flex items-center gap-2.5">
          <Wallet size={24} strokeWidth={1.75} className="text-[#F59E0B]" />
          <span>{dict.wallet.title}</span>
        </h2>
        <p className="text-sm text-[#475569]">{dict.wallet.subtitle}</p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Available Balance Card (Navy Accent Card) */}
        <div className="rounded-xl bg-[#0F172A] text-white p-6 shadow-card flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#15803D] text-xs font-semibold mb-2">
                <CheckCircle2 size={14} strokeWidth={1.75} />
                {dict.wallet.availableTitle}
              </span>
              <div className="tabular-nums-mono font-bold text-[28px] text-white">
                ${availableUsd.toFixed(2)}{" "}
                <span className="text-sm font-medium text-[#F59E0B]">USD</span>
              </div>
              {currency !== "USD" && (
                <div className="text-xs text-slate-300 tabular-nums-mono mt-0.5">
                  ≈ {formatMoney(availableUsd, currency, rates, locale)}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={onGoToGiftCards}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] text-xs font-bold transition-colors"
            >
              <Gift size={15} strokeWidth={1.75} />
              <span>{dict.wallet.redeemCta}</span>
            </button>
          </div>
          <p className="text-xs text-slate-300">{dict.wallet.availableNote}</p>
        </div>

        {/* Pending Balance Card with Non-Invasive Check-in / Check-out Explanation + Popover */}
        <div className="relative rounded-xl bg-white border border-[#E2E8F0] p-6 shadow-card flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#D97706] text-xs font-semibold mb-2">
                <Clock size={14} strokeWidth={1.75} />
                {dict.wallet.pendingTitle}
              </span>
              <div className="tabular-nums-mono font-bold text-[28px] text-[#0F172A]">
                ${pendingUsd.toFixed(2)}{" "}
                <span className="text-sm font-medium text-[#475569]">USD</span>
              </div>
              {currency !== "USD" && (
                <div className="text-xs text-[#475569] tabular-nums-mono mt-0.5">
                  ≈ {formatMoney(pendingUsd, currency, rates, locale)}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowPopover((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#475569] text-xs font-medium transition-colors"
              aria-label={dict.wallet.popoverTitle}
            >
              <Info size={16} strokeWidth={1.75} className="text-[#0F172A]" />
              <span>{isSpanish ? "¿Cómo se libera?" : "How it works"}</span>
            </button>
          </div>

          <p className="text-xs text-[#475569] leading-relaxed">
            {dict.wallet.pendingShortExplain}
          </p>

          {showPopover && (
            <div className="absolute right-4 top-16 z-30 w-80 rounded-xl bg-white border border-[#CBD5E1] shadow-card-hover p-4 space-y-2 text-xs text-[#0F172A]">
              <div className="font-display font-bold text-sm flex items-center justify-between">
                <span>{dict.wallet.popoverTitle}</span>
                <button
                  type="button"
                  onClick={() => setShowPopover(false)}
                  className="text-[#475569] hover:text-[#0F172A]"
                >
                  ✕
                </button>
              </div>
              <p className="text-[#475569]">{dict.wallet.popoverStep1}</p>
              <p className="text-[#475569]">{dict.wallet.popoverStep2}</p>
              <p className="text-[#475569]">{dict.wallet.popoverStep3}</p>
            </div>
          )}
        </div>
      </div>

      {/* Admin-Only Reconciliation Panel */}
      {userProfile?.role === "admin" && (
        <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="inline-block px-2 py-0.5 rounded bg-[#0F172A] text-[#F59E0B] text-[10px] font-bold uppercase tracking-wider">
                  Admin
                </span>
                {sandboxMode && (
                  <span className="inline-block px-2 py-0.5 rounded bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]/40 text-[10px] font-bold uppercase tracking-wider">
                    {isSpanish ? "Modo Sandbox Aislado" : "Isolated Sandbox Mode"}
                  </span>
                )}
              </div>
              <h3 className="font-display font-bold text-base text-[#0F172A]">
                {dict.wallet.simulatorTitle}
              </h3>
              <p className="text-xs text-[#475569]">{dict.wallet.simulatorDesc}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => runAction("pending", onSimulateBooking)}
              className="px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-50 text-white text-xs font-semibold transition-colors"
            >
              {busyAction === "pending" ? "..." : dict.wallet.simulatePendingBtn}
            </button>

            <button
              type="button"
              disabled={pendingUsd <= 0 || busyAction !== null}
              onClick={() => runAction("confirm", onConfirmCheckout)}
              className="px-4 py-2 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] disabled:opacity-50 text-[#0F172A] text-xs font-bold transition-colors"
            >
              {busyAction === "confirm" ? "..." : dict.wallet.simulateConfirmBtn}
            </button>

            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => runAction("sync", onSyncTravelpayouts)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border-[1.5px] border-[#0F172A] bg-white hover:bg-slate-100 disabled:opacity-50 text-[#0F172A] text-xs font-semibold transition-colors"
            >
              <RefreshCw size={14} strokeWidth={1.75} />
              <span>{dict.wallet.syncTravelpayoutsBtn}</span>
            </button>

            {onResetSandbox && (
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => runAction("reset", onResetSandbox)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#DC2626]/40 bg-white hover:bg-[#FEE2E2] disabled:opacity-50 text-[#DC2626] text-xs font-semibold transition-colors"
              >
                <Trash2 size={14} strokeWidth={1.75} />
                <span>{isSpanish ? "Limpiar datos Sandbox" : "Reset Sandbox Data"}</span>
              </button>
            )}
          </div>

          {syncMessage && (
            <p className="text-xs font-medium text-[#15803D] bg-[#DCFCE7] px-3 py-2 rounded-lg">
              {syncMessage}
            </p>
          )}
          {errorMsg && (
            <p className="text-xs font-medium text-[#DC2626] bg-[#FEE2E2] px-3 py-2 rounded-lg">
              {errorMsg}
            </p>
          )}
        </div>
      )}

      {/* Immutable Ledger Table */}
      <div className="rounded-xl bg-white border border-[#E2E8F0] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E8F0] font-display font-bold text-sm text-[#0F172A]">
          {dict.wallet.ledgerTitle}
        </div>
        {ledger.length === 0 ? (
          <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#475569]">
              {userProfile ? dict.wallet.ledgerEmpty : dict.wallet.loginRequired}
            </p>
            {userProfile ? (
              onExploreHotels && (
                <button
                  type="button"
                  onClick={onExploreHotels}
                  className="shrink-0 px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold transition-colors"
                >
                  {dict.nav.hotels}
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={onRequireAuth}
                className="shrink-0 px-4 py-2 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] text-xs font-bold transition-colors"
              >
                {dict.nav.signIn}
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[#E2E8F0]">
            {ledger.map((row) => {
              const desc =
                row.description_i18n?.[shortLang] ||
                row.description_i18n?.en ||
                row.transaction_type;
              const isCredit = row.amount_usd >= 0;
              return (
                <div
                  key={row.id}
                  className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
                >
                  <div className="space-y-0.5">
                    <div className="font-medium text-[#0F172A]">{desc}</div>
                    <div className="text-xs text-[#475569]">
                      {new Date(row.created_at).toLocaleString(locale)}
                    </div>
                  </div>
                  <div className="text-right tabular-nums-mono">
                    <div
                      className={`font-bold ${
                        isCredit ? "text-[#15803D]" : "text-[#0F172A]"
                      }`}
                    >
                      {isCredit ? "+" : ""}
                      ${row.amount_usd.toFixed(2)} USD
                    </div>
                    <div className="text-xs text-[#475569]">
                      {isSpanish ? "Saldo:" : "Balance:"} ${row.balance_after_usd.toFixed(2)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
