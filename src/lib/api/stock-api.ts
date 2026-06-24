import type { Stock, StockQuote, OHLCVData, Market, TimeRange, CandleInterval } from "@/lib/types/stock";
import { MockStockProvider } from "./mock-provider";

export interface StockDataProvider {
  getStockList(market: Market): Promise<Stock[]>;
  getQuote(ticker: string): Promise<StockQuote>;
  getHistory(ticker: string, range: TimeRange, interval?: CandleInterval): Promise<OHLCVData[]>;
  searchStocks(query: string): Promise<Stock[]>;
}

export { MockStockProvider };

let provider: StockDataProvider | undefined;

export function getStockProvider(): StockDataProvider {
  if (!provider) {
    if (process.env.DATA_SOURCE === "yahoo") {
      const { YahooStockProvider } = require("./yahoo-provider");
      provider = new YahooStockProvider();
    } else {
      provider = new MockStockProvider();
    }
  }
  return provider!;
}
