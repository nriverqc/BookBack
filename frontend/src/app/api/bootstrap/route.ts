import { NextRequest, NextResponse } from "next/server";
import {
  FALLBACK_GIFTCARDS,
  FALLBACK_HOTELS,
  FALLBACK_OTAS,
  fetchEdgeFrankfurterRates,
  parseJsonSafe,
  proxyToRender,
} from "@/lib/edge-proxy";
import { DEFAULT_EXCHANGE_RATES } from "@/lib/finance";

export const runtime = "edge";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const cfCountry =
      req.headers.get("CF-IPCountry") ||
      req.headers.get("x-vercel-ip-country") ||
      null;

    const qs = req.nextUrl?.searchParams?.toString() || "";
    const authHeader = req.headers.get("authorization");
    const forwardHeaders: Record<string, string> = {};
    if (cfCountry) forwardHeaders["CF-IPCountry"] = cfCountry;
    if (authHeader) forwardHeaders["Authorization"] = authHeader;

    const proxied = await proxyToRender(
      `/api/bootstrap${qs ? `?${qs}` : ""}`,
      {
        method: "GET",
        headers: forwardHeaders,
      }
    );

    if (proxied && proxied.ok) {
      const data = await parseJsonSafe(proxied);
      return NextResponse.json({
        ...data,
        hotels:
          Array.isArray(data.hotels) && data.hotels.length > 0
            ? data.hotels
            : FALLBACK_HOTELS,
        otas:
          Array.isArray(data.otas) && data.otas.length > 0
            ? data.otas
            : FALLBACK_OTAS,
        giftcards:
          Array.isArray(data.giftcards) && data.giftcards.length > 0
            ? data.giftcards
            : FALLBACK_GIFTCARDS,
        detectedCountry: data.detectedCountry || cfCountry,
      });
    }

    const rates = await fetchEdgeFrankfurterRates();
    return NextResponse.json({
      detectedCountry: cfCountry,
      hotels: FALLBACK_HOTELS,
      otas: FALLBACK_OTAS,
      rates,
      giftcards: FALLBACK_GIFTCARDS,
      categoryOrder: [
        "hotels_travel",
        "mobility",
        "shopping",
        "entertainment",
        "prepaid",
      ],
      socialProof: [],
      profile: null,
      ledger: [],
      bookings: [],
      orders: [],
    });
  } catch {
    return NextResponse.json({
      detectedCountry: null,
      hotels: FALLBACK_HOTELS,
      otas: FALLBACK_OTAS,
      rates: DEFAULT_EXCHANGE_RATES,
      giftcards: FALLBACK_GIFTCARDS,
      categoryOrder: [
        "hotels_travel",
        "mobility",
        "shopping",
        "entertainment",
        "prepaid",
      ],
      socialProof: [],
      profile: null,
      ledger: [],
      bookings: [],
      orders: [],
    });
  }
}
