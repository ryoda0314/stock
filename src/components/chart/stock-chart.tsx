"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useTheme } from "next-themes";
import {
  createChart,
  CandlestickSeries,
  HistogramSeries,
  LineSeries,
  type IChartApi,
  type ISeriesApi,
  type CandlestickData,
  type HistogramData,
  type Time,
  type TickMarkType,
  ColorType,
  CrosshairMode,
} from "lightweight-charts";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { OHLCVData, TimeRange, CandleInterval } from "@/lib/types/stock";
import {
  calculateSMA,
  calculateEMA,
  calculateBollingerBands,
  calculateRSI,
  calculateMACD,
} from "@/lib/utils/indicators";

const timeRanges: { label: string; value: TimeRange }[] = [
  { label: "1日", value: "1D" },
  { label: "1週", value: "1W" },
  { label: "1M", value: "1M" },
  { label: "3M", value: "3M" },
  { label: "6M", value: "6M" },
  { label: "1Y", value: "1Y" },
  { label: "5Y", value: "5Y" },
  { label: "全期間", value: "ALL" },
];

type IntervalOption = { label: string; value: CandleInterval };

const intervalsByRange: Record<TimeRange, IntervalOption[]> = {
  "1D": [
    { label: "1分", value: "1m" },
    { label: "5分", value: "5m" },
    { label: "15分", value: "15m" },
    { label: "30分", value: "30m" },
  ],
  "1W": [
    { label: "5分", value: "5m" },
    { label: "15分", value: "15m" },
    { label: "30分", value: "30m" },
    { label: "1時間", value: "1h" },
  ],
  "1M": [
    { label: "30分", value: "30m" },
    { label: "1時間", value: "1h" },
    { label: "日足", value: "1d" },
  ],
  "3M": [
    { label: "1時間", value: "1h" },
    { label: "日足", value: "1d" },
  ],
  "6M": [
    { label: "日足", value: "1d" },
    { label: "週足", value: "1wk" },
  ],
  "1Y": [
    { label: "日足", value: "1d" },
    { label: "週足", value: "1wk" },
  ],
  "5Y": [
    { label: "日足", value: "1d" },
    { label: "週足", value: "1wk" },
    { label: "月足", value: "1mo" },
  ],
  ALL: [
    { label: "週足", value: "1wk" },
    { label: "月足", value: "1mo" },
  ],
};

const defaultIntervalByRange: Record<TimeRange, CandleInterval> = {
  "1D": "5m",
  "1W": "15m",
  "1M": "1d",
  "3M": "1d",
  "6M": "1d",
  "1Y": "1d",
  "5Y": "1wk",
  ALL: "1wk",
};

function isIntradayInterval(interval: CandleInterval): boolean {
  return ["1m", "5m", "15m", "30m", "1h"].includes(interval);
}

function pad2(n: number) { return n.toString().padStart(2, "0"); }

// TickMarkType: 0=Year, 1=Month, 2=DayOfMonth, 3=Time, 4=TimeWithSeconds
function jaTickMarkFormatter(time: Time, tickMarkType: TickMarkType): string {
  if (typeof time === "number") {
    const d = new Date(time * 1000);
    const h = pad2(d.getUTCHours());
    const m = pad2(d.getUTCMinutes());
    // tickMarkType 3 or 4 = time label
    if (tickMarkType >= 3) return `${h}:${m}`;
    // date label
    return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
  }
  // string "YYYY-MM-DD"
  const s = String(time);
  const parts = s.split("-");
  if (parts.length === 3) {
    const y = parts[0];
    const mo = parseInt(parts[1], 10);
    const day = parseInt(parts[2], 10);
    if (tickMarkType === 0) return `${y}年`;
    if (tickMarkType === 1) return `${y}/${mo}`;
    return `${mo}/${day}`;
  }
  return s;
}

type OverlayType = "SMA" | "EMA" | "BOLLINGER";
type SubChartType = "RSI" | "MACD";

const overlayOptions: { label: string; value: OverlayType }[] = [
  { label: "SMA", value: "SMA" },
  { label: "EMA", value: "EMA" },
  { label: "BB", value: "BOLLINGER" },
];

const subChartOptions: { label: string; value: SubChartType }[] = [
  { label: "RSI", value: "RSI" },
  { label: "MACD", value: "MACD" },
];

interface StockChartProps {
  ticker: string;
  initialData: OHLCVData[];
}

export function StockChart({ ticker, initialData }: StockChartProps) {
  const mainContainerRef = useRef<HTMLDivElement>(null);
  const rsiContainerRef = useRef<HTMLDivElement>(null);
  const macdContainerRef = useRef<HTMLDivElement>(null);

  const mainChartRef = useRef<IChartApi | null>(null);
  const rsiChartRef = useRef<IChartApi | null>(null);
  const macdChartRef = useRef<IChartApi | null>(null);

  const candlestickRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const volumeRef = useRef<ISeriesApi<"Histogram"> | null>(null);
  const overlaySeriesRef = useRef<ISeriesApi<"Line">[]>([]);

  const { theme } = useTheme();
  const [selectedRange, setSelectedRange] = useState<TimeRange>("1Y");
  const [selectedInterval, setSelectedInterval] = useState<CandleInterval>("1d");
  const [activeOverlays, setActiveOverlays] = useState<Set<OverlayType>>(new Set(["SMA"]));
  const [activeSubCharts, setActiveSubCharts] = useState<Set<SubChartType>>(new Set());
  const [tooltipData, setTooltipData] = useState<{
    time: string; open: number; high: number; low: number; close: number; volume: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const isDark = theme === "dark";
  const intraday = isIntradayInterval(selectedInterval);

  const colors = useCallback(() => ({
    background: isDark ? "#09090b" : "#ffffff",
    text: isDark ? "#a1a1aa" : "#71717a",
    grid: isDark ? "#1e1e22" : "#f0f0f0",
    upColor: isDark ? "#22c55e" : "#16a34a",
    downColor: isDark ? "#ef4444" : "#dc2626",
  }), [isDark]);

  const [chartData, setChartData] = useState<OHLCVData[]>(initialData);

  const fetchData = useCallback(async (range: TimeRange, interval: CandleInterval) => {
    if (range === "1Y" && interval === "1d" && initialData.length > 0) {
      setChartData(initialData);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `/api/stocks/history?ticker=${encodeURIComponent(ticker)}&range=${range}&interval=${interval}`
      );
      if (res.ok) setChartData(await res.json());
    } catch {} finally {
      setLoading(false);
    }
  }, [ticker, initialData]);

  useEffect(() => { fetchData(selectedRange, selectedInterval); }, [selectedRange, selectedInterval, fetchData]);

  // When range changes, auto-select a valid interval
  const handleRangeChange = useCallback((range: TimeRange) => {
    setSelectedRange(range);
    const validIntervals = intervalsByRange[range].map((o) => o.value);
    if (!validIntervals.includes(selectedInterval)) {
      setSelectedInterval(defaultIntervalByRange[range]);
    }
  }, [selectedInterval]);

  const chartOpts = useCallback((height: number) => {
    const c = colors();
    return {
      layout: { background: { type: ColorType.Solid as const, color: c.background }, textColor: c.text },
      grid: { vertLines: { color: c.grid }, horzLines: { color: c.grid } },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: c.grid },
      timeScale: {
        borderColor: c.grid,
        timeVisible: intraday,
        secondsVisible: false,
        tickMarkFormatter: jaTickMarkFormatter,
      },
      localization: {
        locale: "ja-JP",
        timeFormatter: (time: Time) => {
          if (typeof time === "number") {
            const d = new Date(time * 1000);
            return `${d.getUTCFullYear()}/${pad2(d.getUTCMonth() + 1)}/${pad2(d.getUTCDate())} ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
          }
          const s = String(time);
          const p = s.split("-");
          return p.length === 3 ? `${p[0]}/${parseInt(p[1])}/${parseInt(p[2])}` : s;
        },
      },
      height,
    };
  }, [colors, intraday]);

  // Sync time scales
  const syncCharts = useCallback(() => {
    const charts = [mainChartRef.current, rsiChartRef.current, macdChartRef.current].filter(Boolean) as IChartApi[];
    if (charts.length < 2) return;

    for (const src of charts) {
      src.timeScale().subscribeVisibleLogicalRangeChange((range) => {
        if (!range) return;
        for (const dst of charts) {
          if (dst !== src) {
            dst.timeScale().setVisibleLogicalRange(range);
          }
        }
      });
    }
  }, []);

  // Main chart
  useEffect(() => {
    if (!mainContainerRef.current) return;
    const c = colors();
    const chart = createChart(mainContainerRef.current, {
      ...chartOpts(400),
      width: mainContainerRef.current.clientWidth,
    });
    mainChartRef.current = chart;

    const candles = chart.addSeries(CandlestickSeries, {
      upColor: c.upColor, downColor: c.downColor,
      borderUpColor: c.upColor, borderDownColor: c.downColor,
      wickUpColor: c.upColor, wickDownColor: c.downColor,
    });
    candlestickRef.current = candles;

    const vol = chart.addSeries(HistogramSeries, {
      priceFormat: { type: "volume" }, priceScaleId: "volume",
    });
    chart.priceScale("volume").applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
    volumeRef.current = vol;

    chart.subscribeCrosshairMove((param) => {
      if (!param.time || !param.seriesData) { setTooltipData(null); return; }
      const cd = param.seriesData.get(candles) as CandlestickData | undefined;
      const vd = param.seriesData.get(vol) as HistogramData | undefined;
      if (cd) {
        setTooltipData({ time: String(param.time), open: cd.open, high: cd.high, low: cd.low, close: cd.close, volume: vd?.value ?? 0 });
      }
    });

    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w) {
        chart.applyOptions({ width: w });
        rsiChartRef.current?.applyOptions({ width: w });
        macdChartRef.current?.applyOptions({ width: w });
      }
    });
    ro.observe(mainContainerRef.current);

    return () => {
      ro.disconnect();
      chart.remove();
      mainChartRef.current = null;
      candlestickRef.current = null;
      volumeRef.current = null;
      overlaySeriesRef.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intraday]);

  // Theme + timeVisible update
  useEffect(() => {
    const c = colors();
    const opts = {
      layout: { background: { type: ColorType.Solid as const, color: c.background }, textColor: c.text },
      grid: { vertLines: { color: c.grid }, horzLines: { color: c.grid } },
      timeScale: { timeVisible: intraday, secondsVisible: false },
    };
    mainChartRef.current?.applyOptions(opts);
    rsiChartRef.current?.applyOptions(opts);
    macdChartRef.current?.applyOptions(opts);
    candlestickRef.current?.applyOptions({
      upColor: c.upColor, downColor: c.downColor,
      borderUpColor: c.upColor, borderDownColor: c.downColor,
      wickUpColor: c.upColor, wickDownColor: c.downColor,
    });
  }, [isDark, colors, intraday]);

  // Update main chart data + overlays
  useEffect(() => {
    if (!mainChartRef.current || !candlestickRef.current || !volumeRef.current) return;
    if (chartData.length === 0) return;
    const data = chartData;

    const timeData = data.map((d) => {
      const n = Number(d.time);
      return (!isNaN(n) && n > 1e9) ? n as unknown as Time : d.time as Time;
    });

    candlestickRef.current.setData(data.map((d, i) => ({
      time: timeData[i], open: d.open, high: d.high, low: d.low, close: d.close,
    })));

    volumeRef.current.setData(data.map((d, i) => ({
      time: timeData[i], value: d.volume,
      color: d.close >= d.open
        ? isDark ? "rgba(34,197,94,0.3)" : "rgba(22,163,74,0.3)"
        : isDark ? "rgba(239,68,68,0.3)" : "rgba(220,38,38,0.3)",
    })));

    for (const s of overlaySeriesRef.current) mainChartRef.current.removeSeries(s);
    overlaySeriesRef.current = [];
    const chart = mainChartRef.current;

    if (activeOverlays.has("SMA")) {
      const sma25 = calculateSMA(data, 25);
      if (sma25.length > 0) {
        const s25 = chart.addSeries(LineSeries, { color: "#f59e0b", lineWidth: 1, title: "SMA25" });
        s25.setData(sma25.map((d) => {
          const n = Number(d.time);
          return { time: ((!isNaN(n) && n > 1e9) ? n as unknown as Time : d.time as Time), value: d.value };
        }));
        overlaySeriesRef.current.push(s25);
      }

      const sma75 = calculateSMA(data, 75);
      if (sma75.length > 0) {
        const s75 = chart.addSeries(LineSeries, { color: "#8b5cf6", lineWidth: 1, title: "SMA75" });
        s75.setData(sma75.map((d) => {
          const n = Number(d.time);
          return { time: ((!isNaN(n) && n > 1e9) ? n as unknown as Time : d.time as Time), value: d.value };
        }));
        overlaySeriesRef.current.push(s75);
      }
    }

    if (activeOverlays.has("EMA")) {
      const ema12 = calculateEMA(data, 12);
      if (ema12.length > 0) {
        const s = chart.addSeries(LineSeries, { color: "#06b6d4", lineWidth: 1, title: "EMA12" });
        s.setData(ema12.map((d) => {
          const n = Number(d.time);
          return { time: ((!isNaN(n) && n > 1e9) ? n as unknown as Time : d.time as Time), value: d.value };
        }));
        overlaySeriesRef.current.push(s);
      }
    }

    if (activeOverlays.has("BOLLINGER")) {
      const bb = calculateBollingerBands(data, 20, 2);
      if (bb.length > 0) {
        const bbCol = isDark ? "rgba(168,85,247,0.5)" : "rgba(139,92,246,0.5)";
        const toTime = (t: string) => {
          const n = Number(t);
          return (!isNaN(n) && n > 1e9) ? n as unknown as Time : t as Time;
        };
        const upper = chart.addSeries(LineSeries, { color: bbCol, lineWidth: 1, title: "BB+" });
        upper.setData(bb.map((d) => ({ time: toTime(d.time), value: d.upper })));
        overlaySeriesRef.current.push(upper);
        const lower = chart.addSeries(LineSeries, { color: bbCol, lineWidth: 1, title: "BB-" });
        lower.setData(bb.map((d) => ({ time: toTime(d.time), value: d.lower })));
        overlaySeriesRef.current.push(lower);
      }
    }

    chart.timeScale().fitContent();
    // intraday: chart gets recreated, need to re-populate data
  }, [chartData, activeOverlays, isDark, colors, intraday]);

  const toTime = useCallback((t: string): Time => {
    const n = Number(t);
    return (!isNaN(n) && n > 1e9) ? n as unknown as Time : t as Time;
  }, []);

  // RSI sub-chart
  useEffect(() => {
    if (!activeSubCharts.has("RSI")) {
      if (rsiChartRef.current) {
        rsiChartRef.current.remove();
        rsiChartRef.current = null;
      }
      return;
    }
    if (!rsiContainerRef.current || chartData.length === 0) return;

    const chart = createChart(rsiContainerRef.current, {
      ...chartOpts(120),
      width: mainContainerRef.current?.clientWidth ?? rsiContainerRef.current.clientWidth,
    });
    rsiChartRef.current = chart;

    const rsiSeries = chart.addSeries(LineSeries, { color: "#f59e0b", lineWidth: 2, title: "RSI(14)" });
    const rsiData = calculateRSI(chartData, 14);
    rsiSeries.setData(rsiData.map((d) => ({ time: toTime(d.time), value: d.value })));

    const ob = chart.addSeries(LineSeries, { color: isDark ? "rgba(239,68,68,0.3)" : "rgba(220,38,38,0.3)", lineWidth: 1, title: "" });
    const os = chart.addSeries(LineSeries, { color: isDark ? "rgba(34,197,94,0.3)" : "rgba(22,163,74,0.3)", lineWidth: 1, title: "" });
    const times = rsiData.map((d) => toTime(d.time));
    ob.setData(times.map((t) => ({ time: t, value: 70 })));
    os.setData(times.map((t) => ({ time: t, value: 30 })));

    chart.priceScale("right").applyOptions({ scaleMargins: { top: 0.05, bottom: 0.05 } });
    chart.timeScale().fitContent();
    syncCharts();

    return () => {
      chart.remove();
      rsiChartRef.current = null;
    };
  }, [activeSubCharts, chartData, isDark, colors, chartOpts, syncCharts, toTime]);

  // MACD sub-chart
  useEffect(() => {
    if (!activeSubCharts.has("MACD")) {
      if (macdChartRef.current) {
        macdChartRef.current.remove();
        macdChartRef.current = null;
      }
      return;
    }
    if (!macdContainerRef.current || chartData.length === 0) return;

    const chart = createChart(macdContainerRef.current, {
      ...chartOpts(120),
      width: mainContainerRef.current?.clientWidth ?? macdContainerRef.current.clientWidth,
    });
    macdChartRef.current = chart;

    const macdData = calculateMACD(chartData, 12, 26, 9);

    const histSeries = chart.addSeries(HistogramSeries, { title: "MACD Hist" });
    histSeries.setData(macdData.map((d) => ({
      time: toTime(d.time),
      value: d.histogram ?? 0,
      color: (d.histogram ?? 0) >= 0
        ? isDark ? "rgba(34,197,94,0.6)" : "rgba(22,163,74,0.6)"
        : isDark ? "rgba(239,68,68,0.6)" : "rgba(220,38,38,0.6)",
    })));

    const macdLine = chart.addSeries(LineSeries, { color: "#3b82f6", lineWidth: 2, title: "MACD" });
    macdLine.setData(macdData.map((d) => ({ time: toTime(d.time), value: d.value })));

    const sigLine = chart.addSeries(LineSeries, { color: "#f97316", lineWidth: 1, title: "Signal" });
    sigLine.setData(macdData.filter((d) => d.signal != null).map((d) => ({ time: toTime(d.time), value: d.signal! })));

    chart.timeScale().fitContent();
    syncCharts();

    return () => {
      chart.remove();
      macdChartRef.current = null;
    };
  }, [activeSubCharts, chartData, isDark, colors, chartOpts, syncCharts, toTime]);

  const toggleOverlay = (v: OverlayType) => {
    setActiveOverlays((prev) => {
      const next = new Set(prev);
      next.has(v) ? next.delete(v) : next.add(v);
      return next;
    });
  };

  const toggleSubChart = (v: SubChartType) => {
    setActiveSubCharts((prev) => {
      const next = new Set(prev);
      next.has(v) ? next.delete(v) : next.add(v);
      return next;
    });
  };

  const availableIntervals = intervalsByRange[selectedRange];

  return (
    <div className="rounded-xl border border-border bg-card p-3">
      {/* Controls */}
      <div className="mb-3 flex flex-wrap items-center gap-1.5 text-xs">
        {/* Time range */}
        <div className="flex gap-0.5">
          {timeRanges.map((r) => (
            <Button key={r.value} variant={selectedRange === r.value ? "default" : "ghost"} size="sm"
              className="h-7 px-2 text-xs" onClick={() => handleRangeChange(r.value)}>
              {r.label}
            </Button>
          ))}
        </div>
        <div className="mx-1 h-5 w-px bg-border" />
        {/* Candle interval */}
        <span className="text-muted-foreground mr-0.5">足:</span>
        <div className="flex gap-0.5">
          {availableIntervals.map((opt) => (
            <Button key={opt.value} variant={selectedInterval === opt.value ? "default" : "ghost"} size="sm"
              className="h-7 px-2 text-xs" onClick={() => setSelectedInterval(opt.value)}>
              {opt.label}
            </Button>
          ))}
        </div>
        <div className="mx-1 h-5 w-px bg-border" />
        {/* Overlays */}
        <span className="text-muted-foreground mr-0.5">重ね:</span>
        {overlayOptions.map((ind) => (
          <Button key={ind.value} variant={activeOverlays.has(ind.value) ? "outline" : "ghost"} size="sm"
            className={cn("h-7 px-2 text-xs", activeOverlays.has(ind.value) && "border-primary text-primary")}
            onClick={() => toggleOverlay(ind.value)}>
            {ind.label}
          </Button>
        ))}
        <div className="mx-1 h-5 w-px bg-border" />
        {/* Sub-charts */}
        <span className="text-muted-foreground mr-0.5">下段:</span>
        {subChartOptions.map((ind) => (
          <Button key={ind.value} variant={activeSubCharts.has(ind.value) ? "outline" : "ghost"} size="sm"
            className={cn("h-7 px-2 text-xs", activeSubCharts.has(ind.value) && "border-primary text-primary")}
            onClick={() => toggleSubChart(ind.value)}>
            {ind.label}
          </Button>
        ))}
      </div>

      {/* Tooltip */}
      {tooltipData && (
        <div className="mb-1.5 flex flex-wrap gap-3 text-xs text-muted-foreground tabular-nums">
          <span>{tooltipData.time}</span>
          <span>O {tooltipData.open}</span>
          <span>H {tooltipData.high}</span>
          <span>L {tooltipData.low}</span>
          <span>C {tooltipData.close}</span>
          <span>V {tooltipData.volume.toLocaleString()}</span>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex h-[400px] items-center justify-center text-sm text-muted-foreground">
          読み込み中...
        </div>
      )}

      {/* Main chart */}
      <div ref={mainContainerRef} className={loading ? "hidden" : ""} />

      {/* RSI */}
      {activeSubCharts.has("RSI") && (
        <div className={cn("mt-0.5 border-t border-border/50", loading && "hidden")}>
          <div ref={rsiContainerRef} />
        </div>
      )}

      {/* MACD */}
      {activeSubCharts.has("MACD") && (
        <div className={cn("mt-0.5 border-t border-border/50", loading && "hidden")}>
          <div ref={macdContainerRef} />
        </div>
      )}
    </div>
  );
}
