"use client";

import React from "react";
import { Search, ShieldCheck, Gift, Scale, ArrowRight } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { ActiveSection } from "@/components/layout/Navbar";

interface HowItWorksSectionProps {
  dict: Dictionary;
  onNavigate: (section: ActiveSection) => void;
}

const SCENARIOS = [
  {
    label: "Reserva Económica ($100 USD)",
    gross: "4.5% ($4.50 USD)",
    user: "$1.57 USD (35%)",
    cloud: "$0.90 USD (20%)",
    founder: "$2.03 USD (45%)",
  },
  {
    label: "Reserva Estándar ($250 USD)",
    gross: "6.0% ($15.00 USD)",
    user: "$5.25 USD (35%)",
    cloud: "$3.00 USD (20%)",
    founder: "$6.75 USD (45%)",
  },
  {
    label: "Reserva Familiar / Grupo ($600 USD)",
    gross: "6.5% ($39.00 USD)",
    user: "$13.65 USD (35%)",
    cloud: "$7.80 USD (20%)",
    founder: "$17.55 USD (45%)",
  },
];

export function HowItWorksSection({ dict, onNavigate }: HowItWorksSectionProps) {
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

      {/* 65/35 Financial Model Transparency Table */}
      <div className="rounded-xl bg-white border border-[#E2E8F0] overflow-hidden shadow-card">
        <div className="bg-[#0F172A] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display font-bold text-lg">
            Ingeniería Financiera 65/35 sobre Ganancia Real (USD)
          </h2>
          <span className="px-3 py-1 rounded-full bg-[#FEF3C7] text-[#B45309] text-xs font-bold">
            35% Viajero • 20% Fondo Cloud • 45% Operación
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8FAFC] text-[#475569] text-xs uppercase border-b border-[#E2E8F0]">
              <tr>
                <th className="px-6 py-3">Escenario</th>
                <th className="px-6 py-3">Comisión Bruta OTA</th>
                <th className="px-6 py-3">Usuario (35%)</th>
                <th className="px-6 py-3">Fondo Cloud (20%)</th>
                <th className="px-6 py-3">Operación Neta (45%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] tabular-nums-mono">
              {SCENARIOS.map((row) => (
                <tr key={row.label} className="hover:bg-[#F8FAFC]">
                  <td className="px-6 py-3.5 font-sans font-semibold text-[#0F172A]">
                    {row.label}
                  </td>
                  <td className="px-6 py-3.5 text-[#475569]">{row.gross}</td>
                  <td className="px-6 py-3.5 font-bold text-[#B45309]">
                    {row.user}
                  </td>
                  <td className="px-6 py-3.5 text-[#475569]">{row.cloud}</td>
                  <td className="px-6 py-3.5 text-[#0F172A]">{row.founder}</td>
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
