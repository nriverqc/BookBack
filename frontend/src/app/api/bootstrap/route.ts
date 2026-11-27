import { NextRequest, NextResponse } from "next/server";
import {
  FALLBACK_GIFTCARDS,
  FALLBACK_HOTELS,
  FALLBACK_OTAS,
  fetchEdgeFrankfurterRates,
  proxyToRender,
} from "@/lib/edge-proxy";

export const runtime = "edge";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const cfCountry =
    req.headers.get("CF-IPCountry") ||
    req.headers.get("x-vercel-ip-country") ||
    null;

  const qs = req.nextUrl.searchParams.toString();
  const proxied = await proxyToRender(`/api/bootstrap${qs ? `?${qs}` : ""}`, {
    method: "GET",
    headers: cfCountry ? { "CF-IPCountry": cfCountry } : {},
  });

  if (proxied && proxied.ok) {
    const data = await proxied.json();
    return NextResponse.json({
      ...data,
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
}
