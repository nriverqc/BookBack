import { NextRequest, NextResponse } from "next/server";
import { proxyToRender } from "@/lib/edge-proxy";
import { calculate6535Split } from "@/lib/finance";

export const runtime = "edge";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const proxied = await proxyToRender("/api/reconcile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (proxied) {
      const payload = await proxied.json();
      return NextResponse.json(payload, { status: proxied.status });
    }

    if (body.mode === "travelpayouts_sync") {
      const token = process.env.TRAVELPAYOUTS_API_TOKEN;
      if (!token) {
        return NextResponse.json(
          { error: "TRAVELPAYOUTS_API_TOKEN is not configured" },
          { status: 400 }
        );
      }
      const resp = await fetch(
        "https://api.travelpayouts.com/finance/v2/get_user_actions_affecting_balance?limit=50",
        {
          headers: { "X-Access-Token": token },
          cache: "no-store",
        }
      );
      if (!resp.ok) {
        return NextResponse.json({
          synced: 0,
          apiStatus: resp.status,
          message: "Travelpayouts API responded with non-200 status",
        });
      }
      const data = await resp.json();
      const actions = data?.actions || data?.data || [];
      return NextResponse.json({
        synced: 0,
        apiStatus: 200,
        fetchedActions: Array.isArray(actions) ? actions.length : 0,
        message: `Connected to Travelpayouts Finance API v2 (${
          Array.isArray(actions) ? actions.length : 0
        } actions returned).`,
      });
    }

    const split = calculate6535Split(Number(body.grossCommissionUsd || 39));
    return NextResponse.json({
      split,
      pendingBalanceUsd: split.userRewardUsd,
      message: "Backend Render URL not connected yet; returned Edge 65/35 preview.",
    });
  } catch {
    return NextResponse.json(
      { error: "Reconciliation failed" },
      { status: 500 }
    );
  }
}
