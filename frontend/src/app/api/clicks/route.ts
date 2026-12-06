import { NextRequest, NextResponse } from "next/server";
import { FALLBACK_OTAS, parseJsonSafe, proxyToRender } from "@/lib/edge-proxy";
import { estimateUserRewardUsd } from "@/lib/finance";
import { buildComparativeOtaUrl, buildOfficialKlookDeeplink } from "@/lib/klook";

export const runtime = "edge";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const authHeader = req.headers.get("authorization");
    const forwardHeaders: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (authHeader) forwardHeaders["Authorization"] = authHeader;

    const proxied = await proxyToRender("/api/clicks", {
      method: "POST",
      headers: forwardHeaders,
      body: JSON.stringify(body),
    });

    if (proxied && proxied.ok) {
      return NextResponse.json(await parseJsonSafe(proxied));
    }

    const {
      otaCode = "klook",
      hotelName,
      city = "",
      checkIn,
      checkOut,
      adults = 2,
      children = 0,
      rooms = 1,
      quotedPriceUsd,
    } = body;

    if (!hotelName || !checkIn || !checkOut || !quotedPriceUsd) {
      return NextResponse.json(
        { error: "Missing click parameters" },
        { status: 400 }
      );
    }

    const ota = FALLBACK_OTAS.find((o) => o.code === otaCode) ?? FALLBACK_OTAS[0];
    const clickId = crypto.randomUUID();
    const estRewardUsd = estimateUserRewardUsd(
      Number(quotedPriceUsd),
      ota.base_commission_rate
    );

    const redirectUrl =
      ota.code === "klook"
        ? buildOfficialKlookDeeplink({
            city,
            hotelName,
            checkIn,
            checkOut,
            adults: Number(adults),
            children: Number(children),
            rooms: Number(rooms),
            clickId,
          })
        : buildComparativeOtaUrl(ota.deeplink_template, {
            city,
            hotelName,
            checkIn,
            checkOut,
            adults: Number(adults),
            children: Number(children),
            rooms: Number(rooms),
            clickId,
          });

    return NextResponse.json({
      clickId,
      persisted: false,
      estimatedRewardUsd: estRewardUsd,
      redirectUrl,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to register click" },
      { status: 500 }
    );
  }
}
