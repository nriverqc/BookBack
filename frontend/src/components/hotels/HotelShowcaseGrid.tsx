"use client";

import React, { useMemo, useState } from "react";
import {
  Star,
  Gift,
  ChevronDown,
  ChevronUp,
  MapPin,
  Heart,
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
  reviews_count?: number;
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
  agoda: 1.02,
  booking: 1.05,
  trip: 1.07,
  expedia: 1.1,
};

const OTA_BRAND_COLORS: Record<string, string> = {
  klook: "text-[#D97706]",
  agoda: "text-[#0F172A]",
  booking: "text-[#1E3A8A]",
  trip: "text-[#1D4ED8]",
  expedia: "text-[#0F172A]",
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

type SortOption = "price" | "reward" | "rating";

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
  const [sortBy, setSortBy] = useState<SortOption>("price");
  const [expandedHotels, setExpandedHotels] = useState<Record<string, boolean>>({});
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});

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
      return Number(b.is_featured) - Number(a.is_featured) || b.rating - a.rating;
    });
  }, [hotels, selectedCountry, searchParams.destination, sortBy]);

  const isSpanish = locale.startsWith("es");
  const isPortuguese = locale.startsWith("pt");
  const isChinese = locale.startsWith("zh");
  const isJapanese = locale.startsWith("ja");

  const sortLabels: Record<SortOption, string> = isSpanish
    ? { price: "Menor Tarifa", reward: "Recomendados", rating: "Mejor Calificación" }
    : isPortuguese
    ? { price: "Menor Preço", reward: "Recomendados", rating: "Melhor Avaliação" }
    : isChinese
    ? { price: "最低价格", reward: "推荐排序", rating: "最高评分" }
    : isJapanese
    ? { price: "最安値", reward: "おすすめ", rating: "高評価" }
    : { price: "Lowest Price", reward: "Recommended", rating: "Top Rated" };

  const giftcardLabel = isSpanish
    ? "en Gift Card estimada"
    : isPortuguese
    ? "em cartão presente"
    : isChinese
    ? "礼品卡返还"
    : isJapanese
    ? "ギフトカード"
    : "est. Gift Card";

  const bestPriceLabel = isSpanish
    ? "Partner oficial"
    : isPortuguese
    ? "Parceiro oficial"
    : isChinese
    ? "官方合作"
    : isJapanese
    ? "公式パートナー"
    : "Official partner";

  const reviewsWord = isSpanish
    ? "opiniones"
    : isPortuguese
    ? "avaliações"
    : isChinese
    ? "条评价"
    : isJapanese
    ? "件のクチコミ"
    : "reviews";

  const bookCtaLabel = isSpanish
    ? "Reservar en Klook →"
    : isPortuguese
    ? "Reservar na Klook →"
    : isChinese
    ? "前往 Klook 预订 →"
    : isJapanese
    ? "Klookで予約する →"
    : "Book on Klook →";

  const ratingBadgeText = (rating: number) => {
    if (isSpanish) return rating >= 9.0 ? "Excepcional" : "Muy bueno";
    if (isPortuguese) return rating >= 9.0 ? "Excepcional" : "Muito bom";
    if (isChinese) return rating >= 9.0 ? "极好" : "很好";
    if (isJapanese) return rating >= 9.0 ? "最高" : "とても良い";
    return rating >= 9.0 ? "Exceptional" : "Very good";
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

          <div className="flex items-center gap-2 text-xs">
            <SlidersHorizontal
              size={14}
              strokeWidth={1.75}
              className="text-[#475569]"
            />
            {(["price", "reward", "rating"] as SortOption[]).map((opt) => (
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

        {/* Clear 3-step user action guide */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5 text-[#0F172A]">
            <span className="font-bold text-[#B45309] mr-1.5">1.</span>
            {isSpanish
              ? "Elige destino, fechas y huéspedes arriba."
              : "Pick your destination, dates, and guests above."}
          </div>
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5 text-[#0F172A]">
            <span className="font-bold text-[#B45309] mr-1.5">2.</span>
            {isSpanish
              ? "Haz clic en el hotel para reservar y pagar directo en Klook."
              : "Click any hotel offer to book and pay directly on Klook."}
          </div>
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5 text-[#0F172A]">
            <span className="font-bold text-[#B45309] mr-1.5">3.</span>
            {isSpanish
              ? "Tras tu estadía, canjea tu saldo por Gift Cards desde $10 USD."
              : "After check-out, redeem your USD credits for Gift Cards from $10."}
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHotels.map((hotel) => {
            const safeOtas = otas.filter((o) => o.is_active && o.code !== "hotellook");
            const offers = safeOtas
              .map((ota) => {
                const multiplier = OTA_MULTIPLIERS[ota.code] ?? 1.06;
                const nightlyUsd =
                  Math.round(hotel.base_nightly_usd * multiplier * 100) / 100;
                const totalStayUsd =
                  Math.round(
                    nightlyUsd *
                      nights *
                      Math.max(1, searchParams.rooms) *
                      100
                  ) / 100;

                // Strictly proportional per-night reward: 35% of real 2%-5% partner commission
                const nightlyRewardUsd = estimateUserRewardUsd(
                  nightlyUsd,
                  ota.base_commission_rate
                );
                const totalStayRewardUsd = estimateUserRewardUsd(
                  totalStayUsd,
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
                  totalStayUsd,
                  nightlyRewardUsd,
                  totalStayRewardUsd,
                  isLive: ota.code === "klook",
                  fallbackUrl,
                };
              })
              .sort((a, b) => a.nightlyUsd - b.nightlyUsd);

            const isExpanded = Boolean(expandedHotels[hotel.id]);
            const visibleOffers = isExpanded ? offers : offers.slice(0, 4);
            const extraCount = Math.max(0, offers.length - 4);
            const isFav = Boolean(favorites[hotel.id]);
            const reviewsCount = hotel.reviews_count ?? 840;

            return (
              <article
                key={hotel.id}
                className="rounded-2xl bg-white border border-[#E2E8F0] shadow-card hover:border-[#CBD5E1] hover:shadow-card-hover transition-all duration-150 overflow-hidden flex flex-col"
              >
                {/* Top Photo with Rating Pill, Favorite Heart & Star Pill */}
                <div className="relative h-52 w-full bg-[#F8FAFC] overflow-hidden">
                  <img
                    src={hotel.image_url}
                    alt={`${hotel.name} in ${hotel.city}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallbackApplied) {
                        img.dataset.fallbackApplied = "true";
                        img.src =
                          "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80";
                      }
                    }}
                  />

                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#0F172A] text-xs font-bold shadow-sm">
                    {ratingBadgeText(hotel.rating)} •{" "}
                    <span className="tabular-nums-mono">
                      {hotel.rating.toFixed(1)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setFavorites((prev) => ({
                        ...prev,
                        [hotel.id]: !prev[hotel.id],
                      }))
                    }
                    aria-label="Favorite hotel"
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 hover:bg-white flex items-center justify-center shadow-sm transition-colors"
                  >
                    <Heart
                      size={16}
                      strokeWidth={1.75}
                      className={
                        isFav
                          ? "fill-[#F59E0B] text-[#F59E0B]"
                          : "text-[#475569]"
                      }
                    />
                  </button>

                  <div className="absolute bottom-3 left-3 inline-flex items-center gap-0.5 px-2.5 py-1 rounded-lg bg-[#0F172A]/85 text-white">
                    {Array.from({ length: hotel.stars ?? 4 }).map((_, idx) => (
                      <Star
                        key={idx}
                        size={12}
                        strokeWidth={1.75}
                        className="fill-[#F59E0B] text-[#F59E0B]"
                      />
                    ))}
                  </div>
                </div>

                {/* Hotel Title, Location & Reviews */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <h3 className="font-display font-bold text-lg leading-snug text-[#0F172A]">
                      {hotel.name}
                    </h3>
                    <div className="flex items-center justify-between text-xs text-[#475569]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin
                          size={13}
                          strokeWidth={1.75}
                          className="text-[#475569]"
                        />
                        <span>{hotel.city}</span>
                      </span>
                      <span className="tabular-nums-mono">
                        {reviewsCount.toLocaleString(locale)} {reviewsWord}
                      </span>
                    </div>
                  </div>

                  {/* Responsive Grid of Active Tracked OTA Cards */}
                  <div
                    className={`grid gap-2.5 ${
                      visibleOffers.length === 1 ? "grid-cols-1" : "grid-cols-2"
                    }`}
                  >
                    {visibleOffers.map((offer, idx) => {
                      const isBestPrice = idx === 0;
                      const brandColor =
                        OTA_BRAND_COLORS[offer.ota.code] ?? "text-[#0F172A]";

                      return (
                        <button
                          key={`${hotel.id}-${offer.ota.code}`}
                          type="button"
                          onClick={() =>
                            onBookOffer({
                              hotelId: hotel.id,
                              hotelName: hotel.name,
                              city: hotel.city,
                              otaCode: offer.ota.code,
                              otaName: offer.ota.name,
                              quotedPriceUsd: offer.totalStayUsd,
                              estimatedRewardUsd: offer.totalStayRewardUsd,
                              fallbackUrl: offer.fallbackUrl,
                            })
                          }
                          className={`text-left rounded-xl p-3 border transition-all duration-150 flex flex-col justify-between gap-2 hover:shadow-sm ${
                            isBestPrice
                              ? "border-[#0F172A] bg-white ring-1 ring-[#0F172A]/15 hover:bg-[#F8FAFC]"
                              : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
                          }`}
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className={`font-display font-bold text-xs ${brandColor}`}
                              >
                                {offer.ota.name}
                              </span>
                              {offer.isLive && (
                                <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" title="Klook Live Partner" />
                              )}
                            </div>
                            {isBestPrice && (
                              <span className="block text-[11px] font-semibold text-[#15803D]">
                                {bestPriceLabel}
                              </span>
                            )}
                          </div>

                          <div>
                            <div className="font-display font-bold text-[15px] leading-tight text-[#0F172A]">
                              {isSpanish
                                ? "Tarifa en vivo en Klook"
                                : isPortuguese
                                ? "Tarifa ao vivo na Klook"
                                : "Live rate on Klook"}
                            </div>
                            <div className="text-[11px] text-[#475569] mt-0.5">
                              {isSpanish
                                ? `${nights} noche${nights > 1 ? "s" : ""} • ${searchParams.adults + searchParams.children} huésp.`
                                : `${nights} night${nights > 1 ? "s" : ""} • ${searchParams.adults + searchParams.children} guests`}
                            </div>
                          </div>

                          {/* Honest Real-Commission Gift Card Reward Box */}
                          <div className="rounded-lg bg-[#FEF3C7] px-2.5 py-2 border border-[#F59E0B]/30 flex items-center justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-1 text-[#B45309] font-bold text-[11px]">
                                <Gift
                                  size={12}
                                  strokeWidth={1.75}
                                  className="text-[#F59E0B] shrink-0"
                                />
                                <span>
                                  {isSpanish
                                    ? "0.7% – 1.7% en Gift Card"
                                    : "0.7% – 1.7% Gift Card back"}
                                </span>
                              </div>
                              <div className="text-[10px] text-[#B45309] leading-tight mt-0.5">
                                {isSpanish
                                  ? "Calculado sobre tu reserva real"
                                  : "Based on verified checkout total"}
                              </div>
                            </div>
                            <span className="px-2.5 py-1.5 rounded-md bg-[#0F172A] text-white text-[11px] font-semibold shrink-0">
                              {bookCtaLabel}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Bottom Toggle to Expand Extra OTAs */}
                  {extraCount > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedHotels((prev) => ({
                          ...prev,
                          [hotel.id]: !prev[hotel.id],
                        }))
                      }
                      className="w-full py-1.5 text-xs font-semibold text-[#0F172A] hover:text-[#B45309] inline-flex items-center justify-center gap-1 transition-colors"
                    >
                      <span>
                        {isExpanded
                          ? dict.showcase.showLessOtas
                          : isSpanish
                          ? `Ver ${extraCount} sitio${extraCount > 1 ? "s" : ""} más`
                          : `View ${extraCount} more site${extraCount > 1 ? "s" : ""}`}
                      </span>
                      {isExpanded ? (
                        <ChevronUp size={14} strokeWidth={1.75} />
                      ) : (
                        <ChevronDown size={14} strokeWidth={1.75} />
                      )}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
