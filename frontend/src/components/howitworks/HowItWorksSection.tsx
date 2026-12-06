"use client";

import React from "react";
import { Search, ShieldCheck, Gift, Scale, ArrowRight } from "lucide-react";
import type { Dictionary, LocaleCode } from "@/i18n/dictionaries";
import type { ActiveSection } from "@/components/layout/Navbar";

interface HowItWorksSectionProps {
  dict: Dictionary;
  locale: LocaleCode;
  onNavigate: (section: ActiveSection) => void;
}

const REWARD_EXAMPLES = [
  {
    labelEs: "Estancia Económica",
    labelEn: "Budget Stay",
    stayUsd: "$100 USD",
    rewardUsd: "$0.70 – $1.40 USD",
  },
  {
    labelEs: "Estancia Estándar",
    labelEn: "Standard Stay",
    stayUsd: "$250 USD",
    rewardUsd: "$1.75 – $3.50 USD",
  },
  {
    labelEs: "Viaje Familiar / Grupo",
    labelEn: "Family / Group Stay",
    stayUsd: "$600 USD",
    rewardUsd: "$4.20 – $8.40 USD",
  },
];

export function HowItWorksSection({ dict, locale, onNavigate }: HowItWorksSectionProps) {
  const isSpanish = locale.startsWith("es");
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="space-y-2 max-w-3xl">
        <h1 className="font-display font-bold text-3xl text-[#0F172A] tracking-[-0.02em]">
          {dict.stepsGuide.title}
        </h1>
        <p className="text-sm text-[#475569] leading-relaxed">
          {dict.footer.creditsNotice}
        </p>
      </div>

      {/* 3 Steps */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-xl bg-white border border-[#E2E8F0] p-6 space-y-3 shadow-card">
          <div className="w-11 h-11 rounded-lg bg-[#0F172A] text-white flex items-center justify-center">
            <Search size={20} strokeWidth={1.75} />
          </div>
          <h2 className="font-display font-bold text-lg text-[#0F172A]">
            {dict.stepsGuide.step1Title}
          </h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            {dict.stepsGuide.step1Desc}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#E2E8F0] p-6 space-y-3 shadow-card">
          <div className="w-11 h-11 rounded-lg bg-[#0F172A] text-[#F59E0B] flex items-center justify-center">
            <ShieldCheck size={20} strokeWidth={1.75} />
          </div>
          <h2 className="font-display font-bold text-lg text-[#0F172A]">
            {dict.stepsGuide.step2Title}
          </h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            {dict.stepsGuide.step2Desc}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#E2E8F0] p-6 space-y-3 shadow-card">
          <div className="w-11 h-11 rounded-lg bg-[#F59E0B] text-[#0F172A] flex items-center justify-center">
            <Gift size={20} strokeWidth={1.75} />
          </div>
          <h2 className="font-display font-bold text-lg text-[#0F172A]">
            {dict.stepsGuide.step3Title}
          </h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            {dict.stepsGuide.step3Desc}
          </p>
        </div>
      </div>

      {/* User-Facing Reward Examples Table */}
      <div className="rounded-xl bg-white border border-[#E2E8F0] overflow-hidden shadow-card">
        <div className="bg-[#0F172A] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display font-bold text-lg">
            {isSpanish
              ? "Ejemplos de Créditos de Viaje Estimados (USD)"
              : "Estimated Travel Credit Examples (USD)"}
          </h2>
          <span className="px-3 py-1 rounded-full bg-[#FEF3C7] text-[#B45309] text-xs font-bold">
            {isSpanish
              ? "35% de la comisión verificada para ti"
              : "35% of verified partner commission"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8FAFC] text-[#475569] text-xs uppercase border-b border-[#E2E8F0]">
              <tr>
                <th className="px-6 py-3">
                  {isSpanish ? "Tipo de Reserva" : "Stay Type"}
                </th>
                <th className="px-6 py-3">
                  {isSpanish ? "Valor de la Reserva" : "Booking Value"}
                </th>
                <th className="px-6 py-3">
                  {isSpanish ? "Tu Recompensa Estimada" : "Your Estimated Reward"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] tabular-nums-mono">
              {REWARD_EXAMPLES.map((row) => (
                <tr key={row.stayUsd} className="hover:bg-[#F8FAFC]">
                  <td className="px-6 py-3.5 font-sans font-semibold text-[#0F172A]">
                    {isSpanish ? row.labelEs : row.labelEn}
                  </td>
                  <td className="px-6 py-3.5 text-[#475569]">{row.stayUsd}</td>
                  <td className="px-6 py-3.5 font-bold text-[#B45309]">
                    {row.rewardUsd}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legal & Compliance Block */}
      <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 space-y-3">
        <div className="flex items-center gap-2 text-[#0F172A] font-display font-bold text-base">
          <Scale size={18} strokeWidth={1.75} className="text-[#F59E0B]" />
          <span>{dict.footer.affiliateLink}</span>
        </div>
        <p className="text-xs text-[#475569] leading-relaxed">
          {dict.footer.disclaimer}
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate("hotels")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold"
          >
            <span>{dict.nav.hotels}</span>
            <ArrowRight size={14} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("giftcards")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] text-xs font-bold"
          >
            <span>{dict.nav.giftcards}</span>
            <ArrowRight size={14} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </section>
  );
}
