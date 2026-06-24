"use client";

import dynamic from "next/dynamic";
import type { OHLCVData } from "@/lib/types/stock";

const StockChart = dynamic(() => import("./stock-chart").then((m) => m.StockChart), {
  ssr: false,
  loading: () => (
    <div className="flex h-[500px] items-center justify-center rounded-xl border border-border bg-card">
      <span className="text-muted-foreground">チャートを読み込み中...</span>
    </div>
  ),
});

interface StockChartWrapperProps {
  ticker: string;
  initialData: OHLCVData[];
}

export function StockChartWrapper({ ticker, initialData }: StockChartWrapperProps) {
  return <StockChart ticker={ticker} initialData={initialData} />;
}
