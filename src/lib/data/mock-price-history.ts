import type { OHLCVData } from "@/lib/types/stock";
import type { StockQuote } from "@/lib/types/stock";

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return s / 2147483647;
  };
}

function hashTicker(ticker: string): number {
  let hash = 0;
  for (let i = 0; i < ticker.length; i++) {
    hash = (hash * 31 + ticker.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

const basePrice: Record<string, number> = {
  "7203.T": 2800,
  "6758.T": 13500,
  "7974.T": 7200,
  "9984.T": 8500,
  "6861.T": 65000,
  "8306.T": 1600,
  "9433.T": 4500,
  "4063.T": 5800,
  "6501.T": 3200,
  "7267.T": 1700,
  AAPL: 185,
  GOOGL: 140,
  MSFT: 420,
  AMZN: 185,
  TSLA: 240,
  NVDA: 880,
  META: 500,
  JPM: 195,
  V: 280,
  JNJ: 155,
};

export function generatePriceHistory(
  ticker: string,
  days: number = 365 * 2
): OHLCVData[] {
  const seed = hashTicker(ticker);
  const rand = seededRandom(seed);
  const start = basePrice[ticker] ?? 100;
  const isJP = ticker.endsWith(".T");
  const volatility = isJP ? 0.018 : 0.022;

  const data: OHLCVData[] = [];
  let price = start;
  const now = new Date();
  const startDate = new Date(now);
  startDate.setDate(startDate.getDate() - days);

  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);

    const dow = date.getDay();
    if (dow === 0 || dow === 6) continue;

    const trend = Math.sin((i / days) * Math.PI * 4) * 0.001;
    const change = (rand() - 0.48 + trend) * volatility;
    price = price * (1 + change);
    if (price < 1) price = 1;

    const dayVolatility = volatility * (0.5 + rand());
    const open = price * (1 + (rand() - 0.5) * dayVolatility * 0.5);
    const close = price;
    const high = Math.max(open, close) * (1 + rand() * dayVolatility * 0.3);
    const low = Math.min(open, close) * (1 - rand() * dayVolatility * 0.3);

    const roundTo = isJP ? 0 : 2;
    const avgVol = isJP ? 5000000 : 30000000;
    const volume = Math.round(avgVol * (0.5 + rand() * 1.5));

    const fmt = (n: number) => Number(n.toFixed(roundTo));

    data.push({
      time: date.toISOString().split("T")[0],
      open: fmt(open),
      high: fmt(high),
      low: fmt(low),
      close: fmt(close),
      volume,
    });
  }

  return data;
}

export function generateQuote(ticker: string): StockQuote {
  const history = generatePriceHistory(ticker, 5);
  const latest = history[history.length - 1];
  const prev = history[history.length - 2];

  if (!latest || !prev) {
    const bp = basePrice[ticker] ?? 100;
    return {
      ticker,
      price: bp,
      previousClose: bp,
      change: 0,
      changePercent: 0,
      high: bp,
      low: bp,
      open: bp,
      volume: 0,
      timestamp: new Date().toISOString(),
    };
  }

  const change = latest.close - prev.close;
  const changePercent = (change / prev.close) * 100;

  return {
    ticker,
    price: latest.close,
    previousClose: prev.close,
    change: Number(change.toFixed(2)),
    changePercent: Number(changePercent.toFixed(2)),
    high: latest.high,
    low: latest.low,
    open: latest.open,
    volume: latest.volume,
    per: Number((10 + hashTicker(ticker) % 30).toFixed(1)),
    pbr: Number((0.5 + (hashTicker(ticker) % 40) / 10).toFixed(2)),
    dividendYield: Number((0.5 + (hashTicker(ticker) % 35) / 10).toFixed(2)),
    timestamp: new Date().toISOString(),
  };
}
