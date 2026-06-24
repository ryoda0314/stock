import type { StockDataProvider } from "./stock-api";
import type { Stock, StockQuote, OHLCVData, Market, TimeRange, CandleInterval } from "@/lib/types/stock";
import { jpStocks } from "@/lib/data/mock-stocks-jp";
import { usStocks } from "@/lib/data/mock-stocks-us";
import { generatePriceHistory, generateQuote } from "@/lib/data/mock-price-history";

const timeRangeDays: Record<TimeRange, number> = {
  "1D": 1,
  "1W": 7,
  "1M": 30,
  "3M": 90,
  "6M": 180,
  "1Y": 365,
  "5Y": 365 * 5,
  ALL: 365 * 10,
};

export class MockStockProvider implements StockDataProvider {
  async getStockList(market: Market): Promise<Stock[]> {
    return market === "JP" ? jpStocks : usStocks;
  }

  async getQuote(ticker: string): Promise<StockQuote> {
    return generateQuote(ticker);
  }

  async getHistory(ticker: string, range: TimeRange, _interval?: CandleInterval): Promise<OHLCVData[]> {
    const days = timeRangeDays[range];
    const allData = generatePriceHistory(ticker, Math.max(days + 30, 365 * 2));
    return allData.slice(-days);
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
