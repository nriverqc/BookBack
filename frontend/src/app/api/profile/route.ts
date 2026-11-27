import { NextRequest, NextResponse } from "next/server";
import { proxyToRender } from "@/lib/edge-proxy";

export const runtime = "edge";

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const forwardedIp =
      req.headers.get("cf-connecting-ip") ||
      req.headers.get("x-forwarded-for") ||
      "127.0.0.1";

    const proxied = await proxyToRender("/api/profile", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": forwardedIp,
      },
      body: JSON.stringify(body),
    });

    if (proxied) {
      const payload = await proxied.json();
      return NextResponse.json(payload, { status: proxied.status });
    }

    if (!body.email || !body.fullName || !body.termsAccepted) {
      return NextResponse.json(
        { error: "Email, fullName, and Clickwrap acceptance are required" },
        { status: 400 }
      );
    }

    const ipHash = await sha256Hex(forwardedIp.split(",")[0].trim());

    return NextResponse.json({
      profile: {
        id: body.id || crypto.randomUUID(),
        email: String(body.email).trim().toLowerCase(),
        full_name: String(body.fullName).trim().slice(0, 150),
        country_code: String(body.countryCode || "US").toUpperCase().slice(0, 2),
        preferred_locale: body.preferredLocale || "en-US",
        preferred_currency: String(body.preferredCurrency || "USD").toUpperCase().slice(0, 3),
        marketing_opt_in: Boolean(body.marketingOptIn),
        registration_ip_hash: ipHash,
        pending_balance_usd: 0,
        available_balance_usd: 0,
        terms_version: body.termsVersion || "v1.0",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to save profile" },
      { status: 500 }
    );
  }
}
