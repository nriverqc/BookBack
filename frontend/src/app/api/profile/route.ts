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

    const forwardedIp =
      req.headers.get("cf-connecting-ip") ||
      req.headers.get("x-forwarded-for") ||
      "127.0.0.1";

    const proxied = await proxyToRender("/api/profile", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": forwardedIp,
        Authorization: authHeader,
      },
      body: JSON.stringify(body),
    });

    if (proxied) {
      const payload = await parseJsonSafe(proxied);
      return NextResponse.json(payload, { status: proxied.status });
    }

    return NextResponse.json(
      { error: "Profile service is temporarily unavailable" },
      { status: 503 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to save profile" },
      { status: 500 }
    );
  }
}
