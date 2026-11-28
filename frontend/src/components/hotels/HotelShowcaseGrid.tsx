"use client";

import React, { useMemo, useState } from "react";
import {
  Star,
  ExternalLink,
  Award,
  ChevronDown,
  ChevronUp,
  MapPin,
  CheckCircle2,
  SlidersHorizontal,
} from "lucide-react";
import type { Dictionary, LocaleCode } from "@/i18n/dictionaries";
import {
  estimateUserRewardUsd,
  formatMoney,
  type CurrencyCode,
  type ExchangeRateMap,
} from "@/lib/finance";
import { buildComparativeOtaUrl, buildOfficialKlookDeeplink } from "@/lib/klook";
import type { SearchParamsState } from "@/components/search/SearchHero";

export interface HotelRecord {
  id: string;
  name: string;
  city: string;
  country_code: string;
  stars: number | null;
  rating: number;
  base_nightly_usd: number;
  image_url: string;
  is_featured: boolean;
}

export interface OtaRecord {
  id: number;
  code: string;
  name: string;
  deeplink_template: string;
  base_commission_rate: number;
  is_active: boolean;
}

interface HotelShowcaseGridProps {
  dict: Dictionary;
  locale: LocaleCode;
  currency: CurrencyCode;
  rates: ExchangeRateMap;
  hotels: HotelRecord[];
  otas: OtaRecord[];
  searchParams: SearchParamsState;
  onClearDestination: () => void;
  onBookOffer: (payload: {
    hotelId: string;
    hotelName: string;
    city: string;
    otaCode: string;
    otaName: string;
    quotedPriceUsd: number;
    estimatedRewardUsd: number;
    fallbackUrl: string;
  }) => void;
}

const OTA_MULTIPLIERS: Record<string, number> = {
  klook: 1.0,
  agoda: 1.03,
  trip: 1.05,
  booking: 1.07,
  expedia: 1.11,
};

const MARKET_TABS = [
  { code: "ALL", label: "ALL" },
  { code: "CO", label: "Colombia" },
  { code: "US", label: "USA" },
  { code: "JP", label: "Japan" },
  { code: "CN", label: "China" },
  { code: "GB", label: "UK" },
  { code: "BR", label: "Brasil" },
];

type SortOption = "reward" | "price" | "rating";

export function HotelShowcaseGrid({
  dict,
  locale,
  currency,
  rates,
  hotels,
  otas,
  searchParams,
  onClearDestination,
  onBookOffer,
}: HotelShowcaseGridProps) {
  const [selectedCountry, setSelectedCountry] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<SortOption>("reward");
  const [expandedHotels, setExpandedHotels] = useState<Record<string, boolean>>({});
  const [selectedOtaByHotel, setSelectedOtaByHotel] = useState<
    Record<string, string>
  >({});

  const nights = useMemo(() => {
    const start = new Date(searchParams.checkIn).getTime();
    const end = new Date(searchParams.checkOut).getTime();
    const diff = Math.round((end - start) / 86400000);
    return Number.isFinite(diff) && diff > 0 ? diff : 3;
  }, [searchParams.checkIn, searchParams.checkOut]);

  const filteredHotels = useMemo(() => {
    const query = searchParams.destination.trim().toLowerCase();
    const list = hotels.filter((h) => {
      const countryOk =
        selectedCountry === "ALL" || h.country_code === selectedCountry;
      const queryOk =
        !query ||
        h.city.toLowerCase().includes(query) ||
        h.name.toLowerCase().includes(query) ||
        h.country_code.toLowerCase() === query;
      return countryOk && queryOk;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price") return a.base_nightly_usd - b.base_nightly_usd;
      if (sortBy === "rating") return b.rating - a.rating;
      // Default: highest estimated reward / featured
      return Number(b.is_featured) - Number(a.is_featured) || b.rating - a.rating;
    });
  }, [hotels, selectedCountry, searchParams.destination, sortBy]);

  const toggleExpand = (hotelId: string) => {
    setExpandedHotels((prev) => ({ ...prev, [hotelId]: !prev[hotelId] }));
  };

  const sortLabels: Record<SortOption, string> =
    locale.startsWith("es")
      ? {
          reward: "Mejor Recompensa",
          price: "Menor Tarifa",
          rating: "Mejor Calificación",
        }
      : {
          reward: "Best Reward",
          price: "Lowest Price",
          rating: "Top Rated",
        };

  return (
    <section
      id="showcase"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6"
    >
      {/* Header + Market Filter + Sort Controls */}
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-2xl text-[#0F172A] tracking-[-0.01em]">
              {dict.showcase.title}
            </h2>
            <p className="text-sm text-[#475569]">{dict.showcase.subtitle}</p>
          </div>

          {/* Sort Pill Group */}
          <div className="flex items-center gap-2 text-xs">
            <SlidersHorizontal
              size={14}
              strokeWidth={1.75}
              className="text-[#475569]"
            />
            {(["reward", "price", "rating"] as SortOption[]).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSortBy(opt)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors border ${
                  sortBy === opt
                    ? "bg-[#FEF3C7] text-[#B45309] border-[#F59E0B]"
                    : "bg-white text-[#475569] border-[#E2E8F0] hover:border-[#CBD5E1]"
                }`}
              >
                {sortLabels[opt]}
              </button>
            ))}
          </div>
        </div>

        {/* Country Market Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {MARKET_TABS.map((tab) => {
            const active = selectedCountry === tab.code;
            return (
              <button
                key={tab.code}
                type="button"
                onClick={() => setSelectedCountry(tab.code)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors border ${
                  active
                    ? "bg-[#0F172A] text-white border-[#0F172A]"
                    : "bg-white text-[#475569] border-[#E2E8F0] hover:border-[#CBD5E1]"
                }`}
              >
                {tab.code === "ALL" ? dict.showcase.allMarkets : tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {filteredHotels.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-8 text-center space-y-3">
          <p className="text-sm text-[#475569]">{dict.showcase.noResults}</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCountry("ALL");
              onClearDestination();
            }}
            className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold"
          >
            {dict.showcase.clearFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredHotels.map((hotel) => {
            const safeOtas = otas.filter((o) => o.code !== "hotellook");
            const offers = safeOtas
              .map((ota) => {
                const multiplier = OTA_MULTIPLIERS[ota.code] ?? 1.06;
                const nightlyUsd =
                  Math.round(hotel.base_nightly_usd * multiplier * 100) / 100;
                const totalUsd =
                  Math.round(
                    nightlyUsd *
                      nights *
                      Math.max(1, searchParams.rooms) *
                      100
                  ) / 100;
                const rewardUsd = estimateUserRewardUsd(
                  totalUsd,
                  ota.base_commission_rate
                );
                const fallbackUrl =
                  ota.code === "klook"
                    ? buildOfficialKlookDeeplink({
                        city: hotel.city,
                        hotelName: hotel.name,
                        checkIn: searchParams.checkIn,
                        checkOut: searchParams.checkOut,
                        adults: searchParams.adults,
                        children: searchParams.children,
                        rooms: searchParams.rooms,
                      })
                    : buildComparativeOtaUrl(ota.deeplink_template, {
                        city: hotel.city,
                        hotelName: hotel.name,
                        checkIn: searchParams.checkIn,
                        checkOut: searchParams.checkOut,
                        adults: searchParams.adults,
                        children: searchParams.children,
                        rooms: searchParams.rooms,
                      });
                return {
                  ota,
                  nightlyUsd,
                  totalUsd,
                  rewardUsd,
                  isLive: ota.code === "klook",
                  fallbackUrl,
                };
              })
              .sort(
                (a, b) =>
                  Number(b.isLive) - Number(a.isLive) || a.totalUsd - b.totalUsd
              );

            const highestTotal = Math.max(...offers.map((o) => o.totalUsd), 0);
            const isExpanded = Boolean(expandedHotels[hotel.id]);
            const visibleOffers = isExpanded ? offers : offers.slice(0, 4);
            const chosenCode = selectedOtaByHotel[hotel.id] ?? offers[0]?.ota.code;
            const chosenOffer =
              offers.find((o) => o.ota.code === chosenCode) ?? offers[0];

            return (
              <article
                key={hotel.id}
                className="rounded-xl bg-white border border-[#E2E8F0] shadow-card hover:border-[#CBD5E1] hover:shadow-card-hover transition-all duration-150 overflow-hidden flex flex-col"
              >
                {/* Hotel Header */}
                <div className="relative h-52 w-full bg-[#F8FAFC] overflow-hidden">
                  <img
                    src={hotel.image_url}
                    alt={`${hotel.name} in ${hotel.city}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0F172A]/90 text-white text-xs font-semibold">
                    <MapPin
                      size={12}
                      strokeWidth={1.75}
                      className="text-[#F59E0B]"
                    />
                    <span>
                      {hotel.city}, {hotel.country_code}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[#0F172A] text-white text-xs font-bold tabular-nums-mono shadow">
                    {hotel.rating.toFixed(1)}
                  </div>
                  {chosenOffer && (
                    <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]/50 text-xs font-bold shadow-sm">
                      <Award
                        size={14}
                        strokeWidth={1.75}
                        className="text-[#F59E0B]"
                      />
                      <span>
                        {dict.showcase.estRewardPrefix}{" "}
                        <span className="tabular-nums-mono">
                          {formatMoney(
                            chosenOffer.rewardUsd,
                            currency,
                            rates,
                            locale
                          )}
                        </span>{" "}
                        {dict.showcase.estRewardSuffix}
                      </span>
                    </div>
                  )}
                </div>

                {/* Hotel Info + Interactive OTA Selector */}
                <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-1 text-[#F59E0B] mb-1">
                      {Array.from({ length: hotel.stars ?? 4 }).map((_, idx) => (
                        <Star
                          key={idx}
                          size={13}
                          strokeWidth={1.75}
                          className="fill-[#F59E0B] text-[#F59E0B]"
                        />
                      ))}
                      <span className="text-[11px] text-[#475569] ml-1.5">
                        {nights} nights • {searchParams.rooms} room(s) •{" "}
                        {searchParams.adults + searchParams.children} guests
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-[19px] leading-[1.3] text-[#0F172A]">
                      {hotel.name}
                    </h3>
                  </div>

                  {/* Click-to-Select Multi-OTA Comparator Rows */}
                  <div className="space-y-2" role="radiogroup" aria-label={`Compare OTAs for ${hotel.name}`}>
                    {visibleOffers.map((offer) => {
                      const isSelected = chosenOffer?.ota.code === offer.ota.code;
                      const savings = Math.max(0, highestTotal - offer.totalUsd);

                      return (
                        <div
                          key={`${hotel.id}-${offer.ota.code}`}
                          role="radio"
                          aria-checked={isSelected}
                          tabIndex={0}
                          onClick={() =>
                            setSelectedOtaByHotel((prev) => ({
                              ...prev,
                              [hotel.id]: offer.ota.code,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedOtaByHotel((prev) => ({
                                ...prev,
                                [hotel.id]: offer.ota.code,
                              }));
                            }
                          }}
                          className={`rounded-xl border p-3 transition-all duration-150 cursor-pointer ${
                            isSelected
                              ? "border-[#0F172A] bg-[#FEF3C7]/35 ring-1 ring-[#0F172A]"
                              : "border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] hover:border-[#CBD5E1]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? "border-[#0F172A] bg-[#0F172A] text-white"
                                    : "border-[#CBD5E1] bg-white"
                                }`}
                              >
                                {isSelected && (
                                  <CheckCircle2 size={12} strokeWidth={2.5} />
                                )}
                              </span>
                              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                <span className="font-semibold text-sm text-[#0F172A]">
                                  {offer.ota.name}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                    offer.isLive
                                      ? "bg-[#FEF3C7] text-[#B45309]"
                                      : "bg-slate-100 text-[#475569]"
                                  }`}
                                >
                                  {offer.isLive
                                    ? dict.showcase.livePartner
                                    : dict.showcase.directoryCompare}
                                </span>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <div className="tabular-nums-mono font-bold text-[18px] leading-none text-[#0F172A]">
                                {formatMoney(
                                  offer.nightlyUsd,
                                  currency,
                                  rates,
                                  locale
                                )}
                                <span className="text-[11px] font-normal text-[#475569] ml-1">
                                  {dict.showcase.perNight}
                                </span>
                              </div>
                              <div className="text-[11px] text-[#475569] tabular-nums-mono mt-0.5">
                                {dict.showcase.totalStay}:{" "}
                                {formatMoney(
                                  offer.totalUsd,
                                  currency,
                                  rates,
                                  locale
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="mt-2 pt-2 border-t border-[#E2E8F0]/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="text-[#B45309] font-semibold tabular-nums-mono">
                              {dict.showcase.estRewardPrefix}{" "}
                              {formatMoney(
                                offer.rewardUsd,
                                currency,
                                rates,
                                locale
                              )}{" "}
                              {dict.showcase.estRewardSuffix}
                            </span>
                            {savings > 0 && (
                              <span className="text-[#15803D] bg-[#DCFCE7] px-2 py-0.5 rounded-full font-semibold tabular-nums-mono">
                                {dict.showcase.saveVsHighest.replace(
                                  "{amount}",
                                  formatMoney(savings, currency, rates, locale)
                                )}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Card Footer: Expand extra OTAs + Primary Book Selected OTA Button */}
                  <div className="space-y-2.5 pt-1">
                    {offers.length > 4 && (
                      <button
                        type="button"
                        onClick={() => toggleExpand(hotel.id)}
                        className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-lg border-[1.5px] border-[#0F172A] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-xs font-semibold transition-colors"
                      >
                        <span>
                          {isExpanded
                            ? dict.showcase.showLessOtas
                            : `${dict.showcase.showMoreOtas} (${offers.length - 4})`}
                        </span>
                        {isExpanded ? (
                          <ChevronUp size={15} strokeWidth={1.75} />
                        ) : (
                          <ChevronDown size={15} strokeWidth={1.75} />
                        )}
                      </button>
                    )}

                    {chosenOffer && (
                      <button
                        type="button"
                        onClick={() =>
                          onBookOffer({
                            hotelId: hotel.id,
                            hotelName: hotel.name,
                            city: hotel.city,
                            otaCode: chosenOffer.ota.code,
                            otaName: chosenOffer.ota.name,
                            quotedPriceUsd: chosenOffer.totalUsd,
                            estimatedRewardUsd: chosenOffer.rewardUsd,
                            fallbackUrl: chosenOffer.fallbackUrl,
                          })
                        }
                        className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-semibold transition-colors"
                      >
                        <span>
                          {dict.showcase.bookNow} ({chosenOffer.ota.name}) • +
                          {formatMoney(
                            chosenOffer.rewardUsd,
                            currency,
                            rates,
                            locale
                          )}
                        </span>
                        <ExternalLink size={16} strokeWidth={1.75} />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
