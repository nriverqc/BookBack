import {
  INITIAL_GIFTCARDS,
  INITIAL_HOTELS,
  INITIAL_OTAS,
} from "@/lib/catalog-data";
import { DEFAULT_EXCHANGE_RATES } from "@/lib/finance";

export function getConfiguredBackendUrl(): string | null {
  try {
    const raw =
      process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL || "";
    const trimmed = String(raw).trim().replace(/\/+$/, "");
    if (
      !trimmed ||
      trimmed.includes("localhost") ||
      trimmed.includes("127.0.0.1") ||
      !trimmed.startsWith("http")
    ) {
      return null;
    }
    return trimmed;
  } catch {
    return null;
  }
}

export async function proxyToRender(
  path: string,
  init: RequestInit & { timeoutMs?: number } = {}
): Promise<Response | null> {
  const baseUrl = getConfiguredBackendUrl();
  if (!baseUrl) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), init.timeoutMs ?? 9000);
  try {
    const resp = await fetch(`${baseUrl}${path}`, {
      ...init,
      signal: controller.signal,
      cache: "no-store",
    });
    return resp;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function parseJsonSafe(
  resp: Response
): Promise<Record<string, unknown>> {
  const text = await resp.text();
  if (!text) return {};
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return {
      error: text.slice(0, 200) || `Upstream error (${resp.status})`,
    };
  }
}

export const FALLBACK_HOTELS = INITIAL_HOTELS;
export const FALLBACK_OTAS = INITIAL_OTAS;
export const FALLBACK_GIFTCARDS = INITIAL_GIFTCARDS;

export async function fetchEdgeFrankfurterRates() {
  const rates = { ...DEFAULT_EXCHANGE_RATES };
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const resp = await fetch(
      "https://api.frankfurter.app/latest?from=USD&to=CNY,JPY,GBP,BRL",
      { cache: "no-store", signal: controller.signal }
    );
    clearTimeout(timeout);
    if (resp.ok) {
      const data = await resp.json();
      for (const [code, val] of Object.entries(data?.rates ?? {})) {
        if (typeof val === "number" && rates[code]) {
          rates[code] = { ...rates[code], rate_from_usd: val };
        }
      }
    }
  } catch {
    // Graceful fallback to DEFAULT_EXCHANGE_RATES
  }
  return rates;
}
