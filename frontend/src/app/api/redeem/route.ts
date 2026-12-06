import { NextRequest, NextResponse } from "next/server";
import { parseJsonSafe, proxyToRender } from "@/lib/edge-proxy";

export const runtime = "edge";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const proxied = await proxyToRender("/api/redeem", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: authHeader,
      },
      body: JSON.stringify(body),
    });

    if (proxied) {
      const payload = await parseJsonSafe(proxied);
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
