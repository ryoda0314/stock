import { NextRequest, NextResponse } from "next/server";
import { getStockProvider } from "@/lib/api/stock-api";

export async function GET(request: NextRequest) {
  const ticker = request.nextUrl.searchParams.get("ticker");
  if (!ticker) {
    return NextResponse.json({ error: "ticker is required" }, { status: 400 });
  }

  try {
    const provider = getStockProvider();
    const quote = await provider.getQuote(ticker);
    return NextResponse.json(quote);
  } catch {
    return NextResponse.json({ error: "Failed to fetch quote" }, { status: 500 });
  }
}
