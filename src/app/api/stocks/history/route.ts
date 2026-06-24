import { NextRequest, NextResponse } from "next/server";
import { getStockProvider } from "@/lib/api/stock-api";
import type { TimeRange, CandleInterval } from "@/lib/types/stock";

export async function GET(request: NextRequest) {
  const ticker = request.nextUrl.searchParams.get("ticker");
  const range = (request.nextUrl.searchParams.get("range") || "1Y") as TimeRange;
  const interval = request.nextUrl.searchParams.get("interval") as CandleInterval | null;

  if (!ticker) {
    return NextResponse.json({ error: "ticker is required" }, { status: 400 });
  }

  try {
    const provider = getStockProvider();
    const history = await provider.getHistory(ticker, range, interval ?? undefined);
    return NextResponse.json(history);
  } catch {
    return NextResponse.json({ error: "Failed to fetch history" }, { status: 500 });
  }
}
