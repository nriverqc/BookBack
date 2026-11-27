export type CurrencyCode = "USD" | "CNY" | "JPY" | "GBP" | "BRL" | "COP";

export interface ExchangeRateMap {
  [code: string]: {
    rate_from_usd: number;
    symbol: string;
  };
}

export const DEFAULT_EXCHANGE_RATES: ExchangeRateMap = {
  USD: { rate_from_usd: 1.0, symbol: "$" },
  CNY: { rate_from_usd: 7.24, symbol: "¥" },
  JPY: { rate_from_usd: 153.5, symbol: "¥" },
  GBP: { rate_from_usd: 0.79, symbol: "£" },
  BRL: { rate_from_usd: 5.75, symbol: "R$" },
  COP: { rate_from_usd: 4350.0, symbol: "$" },
};

export const USER_SHARE = 0.35;
export const CLOUD_FUND_SHARE = 0.20;
export const FOUNDER_NET_SHARE = 0.45;
export const MIN_REDEEM_USD = 10.0;

export function calculate6535Split(grossCommissionUsd: number) {
  const safeGross = Math.max(0, Number(grossCommissionUsd) || 0);
  const userRewardUsd = Math.round(safeGross * USER_SHARE * 100) / 100;
  const cloudFundUsd = Math.round(safeGross * CLOUD_FUND_SHARE * 100) / 100;
  const netProfitUsd =
    Math.round((safeGross - userRewardUsd - cloudFundUsd) * 100) / 100;
  return {
    grossCommissionUsd: Math.round(safeGross * 100) / 100,
    userRewardUsd,
    cloudFundUsd,
    netProfitUsd,
  };
}

export function estimateUserRewardUsd(
  totalPriceUsd: number,
  commissionRate: number
): number {
  return calculate6535Split(totalPriceUsd * commissionRate).userRewardUsd;
}

export function computeGroupRecommendation(
  adults: number,
  children: number,
  rooms: number
) {
  const totalGuests = Math.max(1, adults + children);
  const isLargeGroup = totalGuests > 10;
  const suggestedRooms = Math.max(1, Math.ceil(totalGuests / 3));
  return {
    totalGuests,
    isLargeGroup,
    suggestedRooms,
    effectiveRooms: Math.max(1, rooms),
  };
}

export function formatMoney(
  amountUsd: number,
  currency: CurrencyCode,
  rates: ExchangeRateMap = DEFAULT_EXCHANGE_RATES,
  locale = "en-US"
): string {
  const rateInfo = rates[currency] ?? DEFAULT_EXCHANGE_RATES[currency] ?? { rate_from_usd: 1, symbol: "$" };
  const converted = amountUsd * rateInfo.rate_from_usd;
  const fractionDigits = currency === "JPY" || currency === "COP" ? 0 : 2;
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(converted);
  } catch {
    return `${rateInfo.symbol}${converted.toFixed(fractionDigits)} ${currency}`;
  }
}
