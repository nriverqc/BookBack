import { NextRequest, NextResponse } from "next/server";
import { proxyToRender } from "@/lib/edge-proxy";

export const runtime = "edge";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const proxied = await proxyToRender("/api/redeem", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (proxied) {
      const payload = await proxied.json();
      return NextResponse.json(payload, { status: proxied.status });
    }

    return NextResponse.json(
      {
        error: "Gift card redemption service is temporarily unavailable. Please try again later.",
      },
      { status: 503 }
    );
  } catch {
    return NextResponse.json({ error: "Redemption failed" }, { status: 400 });
  }
}
