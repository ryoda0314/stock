import YahooFinance from "yahoo-finance2";
import type { StockDataProvider } from "./stock-api";
import type { Stock, StockQuote, OHLCVData, Market, TimeRange, CandleInterval } from "@/lib/types/stock";
import { jpStocks } from "@/lib/data/mock-stocks-jp";
import { usStocks } from "@/lib/data/mock-stocks-us";

const yf = new YahooFinance({ suppressNotices: ["yahooSurvey"] });

const defaultInterval: Record<TimeRange, string> = {
  "1D": "5m",
  "1W": "15m",
  "1M": "1d",
  "3M": "1d",
  "6M": "1d",
  "1Y": "1d",
  "5Y": "1wk",
  ALL: "1wk",
};

function isIntraday(interval: string): boolean {
  return ["1m", "2m", "5m", "15m", "30m", "60m", "1h", "90m"].includes(interval);
}

// lightweight-charts displays Unix timestamps as UTC.
// To show local exchange time, shift by the exchange's UTC offset.
function getTimezoneOffsetSec(ticker: string): number {
  if (ticker.endsWith(".T")) return 9 * 3600;   // JST (UTC+9)
  return -5 * 3600;                              // US Eastern (EST, approximate)
}

export class YahooStockProvider implements StockDataProvider {
  async getStockList(market: Market): Promise<Stock[]> {
    return market === "JP" ? jpStocks : usStocks;
  }

  async getQuote(ticker: string): Promise<StockQuote> {
    const result = await yf.quote(ticker);

    return {
      ticker,
      price: result.regularMarketPrice ?? 0,
      previousClose: result.regularMarketPreviousClose ?? 0,
      change: result.regularMarketChange ?? 0,
      changePercent: result.regularMarketChangePercent ?? 0,
      high: result.regularMarketDayHigh ?? 0,
      low: result.regularMarketDayLow ?? 0,
      open: result.regularMarketOpen ?? 0,
      volume: result.regularMarketVolume ?? 0,
      marketCap: result.marketCap,
      per: result.trailingPE,
      pbr: result.priceToBook,
      dividendYield: result.dividendYield
        ? result.dividendYield * 100
        : undefined,
      timestamp: new Date().toISOString(),
    };
  }

  async getHistory(ticker: string, range: TimeRange, interval?: CandleInterval): Promise<OHLCVData[]> {
    const period1 = getStartDate(range);
    const yfInterval = interval ?? defaultInterval[range];
    const intraday = isIntraday(yfInterval);
    const tzOffset = getTimezoneOffsetSec(ticker);

    const result = await yf.chart(ticker, {
      period1,
      interval: yfInterval as "1d",
    });

    if (!result.quotes) return [];

    const all = result.quotes
      .filter((q) => q.open != null && q.close != null)
      .map((q) => {
        const utcSec = Math.floor(
          (q.date instanceof Date ? q.date.getTime() : new Date(String(q.date)).getTime()) / 1000
        );
        const localSec = utcSec + tzOffset;
        return {
          time: intraday
            ? localSec.toString()
            : q.date instanceof Date
              ? q.date.toISOString().split("T")[0]
              : String(q.date),
          open: Number(q.open?.toFixed(2)),
          high: Number(q.high?.toFixed(2)),
          low: Number(q.low?.toFixed(2)),
          close: Number(q.close?.toFixed(2)),
          volume: q.volume ?? 0,
          _localSec: localSec,
        };
      });

    // For 1D/1W: we fetch extra days to cover weekends/holidays,
    // then trim to the correct number of trading days.
    if (intraday && (range === "1D" || range === "1W")) {
      const tradingDays = range === "1D" ? 1 : 5;
      // Group by calendar date (using shifted local timestamps)
      const daySet = new Set<string>();
      for (let i = all.length - 1; i >= 0; i--) {
        const d = new Date(all[i]._localSec * 1000);
        daySet.add(`${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`);
        if (daySet.size > tradingDays) break;
      }
      // Keep the most recent N trading days
      const keepDays = new Set<string>();
      const daysArr = [...daySet];
      for (let i = 0; i < tradingDays && i < daysArr.length; i++) {
        keepDays.add(daysArr[i]);
      }
      const filtered = all.filter((q) => {
        const d = new Date(q._localSec * 1000);
        return keepDays.has(`${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`);
      });
      return filtered.map(({ _localSec, ...rest }) => rest);
    }

    return all.map(({ _localSec, ...rest }) => rest);
  }

  async searchStocks(query: string): Promise<Stock[]> {
    const q = query.toLowerCase();
    const all = [...jpStocks, ...usStocks];
    return all.filter(
      (s) =>
        s.ticker.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        (s.nameEn && s.nameEn.toLowerCase().includes(q))
    );
  }
}

function getStartDate(range: TimeRange): Date {
  const now = new Date();
  switch (range) {
    case "1D":
      return new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000);
    case "1W":
      return new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);
    case "1M":
      return new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    case "3M":
      return new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
    case "6M":
      return new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
    case "1Y":
      return new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
    case "5Y":
      return new Date(now.getFullYear() - 5, now.getMonth(), now.getDate());
    case "ALL":
      return new Date(2000, 0, 1);
  }
}
