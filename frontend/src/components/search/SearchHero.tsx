"use client";

import React, { useMemo, useState } from "react";
import {
  MapPin,
  Calendar,
  Users,
  BedDouble,
  Search,
  Info,
  Sparkles,
} from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import { computeGroupRecommendation } from "@/lib/finance";

export interface SearchParamsState {
  destination: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  rooms: number;
}

interface SearchHeroProps {
  dict: Dictionary;
  searchParams: SearchParamsState;
  onChangeSearch: (next: SearchParamsState) => void;
  onSubmitSearch: (next: SearchParamsState) => void;
}

export function SearchHero({
  dict,
  searchParams,
  onChangeSearch,
  onSubmitSearch,
}: SearchHeroProps) {
  const [dateError, setDateError] = useState<string | null>(null);

  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const groupMeta = useMemo(
    () =>
      computeGroupRecommendation(
        searchParams.adults,
        searchParams.children,
        searchParams.rooms
      ),
    [searchParams.adults, searchParams.children, searchParams.rooms]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !searchParams.checkIn ||
      !searchParams.checkOut ||
      searchParams.checkIn < todayIso ||
      searchParams.checkOut <= searchParams.checkIn
    ) {
      setDateError(dict.hero.dateError);
      return;
    }
    setDateError(null);
    const nextRooms =
      groupMeta.isLargeGroup && searchParams.rooms === 1
        ? groupMeta.suggestedRooms
        : searchParams.rooms;
    const updated = { ...searchParams, rooms: nextRooms };
    onChangeSearch(updated);
    onSubmitSearch(updated);
  };

  return (
    <section
      id="top"
      className="bg-gradient-to-b from-[#0F172A] via-[#0F172A] to-[#1E293B] text-white py-12 md:py-16 border-b border-slate-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FEF3C7] text-[#B45309] text-xs font-semibold">
            <Sparkles size={14} strokeWidth={1.75} />
            <span>{dict.hero.badge}</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-[36px] leading-[1.15] tracking-[-0.02em] text-white">
            {dict.hero.title}
          </h1>
          <p className="text-[15px] leading-relaxed text-slate-300">
            {dict.hero.subtitle}
          </p>
        </div>

        {/* Universal Metasearch Bar */}
        <form
          onSubmit={handleSubmit}
          className="bg-white text-[#0F172A] rounded-2xl p-4 sm:p-5 shadow-card-hover border border-[#E2E8F0] space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Destination */}
            <div className="md:col-span-4 flex flex-col gap-1">
              <label className="text-xs font-semibold text-[#475569] flex items-center gap-1.5">
                <MapPin size={14} strokeWidth={1.75} className="text-[#0F172A]" />
                {dict.hero.destinationLabel}
              </label>
              <input
                type="text"
                value={searchParams.destination}
                onChange={(e) =>
                  onChangeSearch({ ...searchParams, destination: e.target.value })
                }
                placeholder={dict.hero.destinationPlaceholder}
                className="h-11 px-3 rounded-lg border border-[#CBD5E1] bg-white text-[14px] focus:outline-none focus:ring-2 focus:ring-[#0F172A]"
              />
            </div>

            {/* Check-in */}
            <div className="md:col-span-2 flex flex-col gap-1">
              <label className="text-xs font-semibold text-[#475569] flex items-center gap-1.5">
                <Calendar size={14} strokeWidth={1.75} className="text-[#0F172A]" />
                {dict.hero.checkInLabel}
              </label>
              <input
                type="date"
                min={todayIso}
                value={searchParams.checkIn}
                onChange={(e) =>
                  onChangeSearch({ ...searchParams, checkIn: e.target.value })
                }
                className="h-11 px-2.5 rounded-lg border border-[#CBD5E1] bg-white text-[13px] tabular-nums-mono focus:outline-none focus:ring-2 focus:ring-[#0F172A]"
              />
            </div>

            {/* Check-out */}
            <div className="md:col-span-2 flex flex-col gap-1">
              <label className="text-xs font-semibold text-[#475569] flex items-center gap-1.5">
                <Calendar size={14} strokeWidth={1.75} className="text-[#0F172A]" />
                {dict.hero.checkOutLabel}
              </label>
              <input
                type="date"
                min={searchParams.checkIn || todayIso}
                value={searchParams.checkOut}
                onChange={(e) =>
                  onChangeSearch({ ...searchParams, checkOut: e.target.value })
                }
                className="h-11 px-2.5 rounded-lg border border-[#CBD5E1] bg-white text-[13px] tabular-nums-mono focus:outline-none focus:ring-2 focus:ring-[#0F172A]"
              />
            </div>

            {/* Adults / Children / Rooms */}
            <div className="md:col-span-4 grid grid-cols-3 gap-2">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-[#475569] flex items-center gap-1 truncate">
                  <Users size={14} strokeWidth={1.75} />
                  {dict.hero.adultsLabel}
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={searchParams.adults}
                  onChange={(e) => {
                    const nextAdults = Math.max(1, Math.min(50, Number(e.target.value) || 1));
                    const nextMeta = computeGroupRecommendation(
                      nextAdults,
                      searchParams.children,
                      searchParams.rooms
                    );
                    onChangeSearch({
                      ...searchParams,
                      adults: nextAdults,
                      rooms:
                        nextMeta.isLargeGroup && searchParams.rooms === 1
                          ? nextMeta.suggestedRooms
                          : searchParams.rooms,
                    });
                  }}
                  className="h-11 px-2.5 rounded-lg border border-[#CBD5E1] text-[14px] tabular-nums-mono focus:outline-none focus:ring-2 focus:ring-[#0F172A]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-[#475569] flex items-center gap-1 truncate">
                  <Users size={14} strokeWidth={1.75} />
                  {dict.hero.childrenLabel}
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={searchParams.children}
                  onChange={(e) => {
                    const nextChildren = Math.max(0, Math.min(30, Number(e.target.value) || 0));
                    const nextMeta = computeGroupRecommendation(
                      searchParams.adults,
                      nextChildren,
                      searchParams.rooms
                    );
                    onChangeSearch({
                      ...searchParams,
                      children: nextChildren,
                      rooms:
                        nextMeta.isLargeGroup && searchParams.rooms === 1
                          ? nextMeta.suggestedRooms
                          : searchParams.rooms,
                    });
                  }}
                  className="h-11 px-2.5 rounded-lg border border-[#CBD5E1] text-[14px] tabular-nums-mono focus:outline-none focus:ring-2 focus:ring-[#0F172A]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-[#475569] flex items-center gap-1 truncate">
                  <BedDouble size={14} strokeWidth={1.75} />
                  {dict.hero.roomsLabel}
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={searchParams.rooms}
                  onChange={(e) =>
                    onChangeSearch({
                      ...searchParams,
                      rooms: Math.max(1, Math.min(20, Number(e.target.value) || 1)),
                    })
                  }
                  className="h-11 px-2.5 rounded-lg border border-[#CBD5E1] text-[14px] tabular-nums-mono focus:outline-none focus:ring-2 focus:ring-[#0F172A]"
                />
              </div>
            </div>
          </div>

          {/* Large Group Preventive Advisory (>10 guests, e.g. 20 people -> 6-7 rooms) */}
          {groupMeta.isLargeGroup && (
            <div className="rounded-xl bg-[#FEF3C7] border border-[#F59E0B]/40 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[#B45309]">
              <div className="flex items-start gap-2.5 text-xs sm:text-[13px] leading-relaxed">
                <Info size={16} strokeWidth={1.75} className="shrink-0 mt-0.5 text-[#B45309]" />
                <div>
                  <span className="font-semibold text-[#0F172A] mr-1.5">
                    {dict.hero.largeGroupTitle}:
                  </span>
                  <span>
                    {dict.hero.largeGroupBody
                      .replace("{rooms}", String(groupMeta.suggestedRooms))
                      .replace("{guests}", String(groupMeta.totalGuests))}
                  </span>
                </div>
              </div>
              {searchParams.rooms !== groupMeta.suggestedRooms && (
                <button
                  type="button"
                  onClick={() =>
                    onChangeSearch({
                      ...searchParams,
                      rooms: groupMeta.suggestedRooms,
                    })
                  }
                  className="shrink-0 px-3 py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold transition-colors"
                >
                  {dict.hero.applySuggestedRooms.replace(
                    "{rooms}",
                    String(groupMeta.suggestedRooms)
                  )}
                </button>
              )}
            </div>
          )}

          {dateError && (
            <p className="text-xs font-medium text-[#DC2626] bg-[#FEE2E2] px-3 py-2 rounded-lg">
              {dateError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs text-[#475569]">
              <span className="inline-block w-2 h-2 rounded-full bg-[#F59E0B]" />
              <span>
                Klook Travelpayouts Active (`marker=740868`, `p=4110`) • Zero Hotellook
              </span>
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-[15px] font-semibold transition-colors"
            >
              <Search size={18} strokeWidth={1.75} />
              <span>{dict.hero.searchBtn}</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
