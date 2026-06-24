export type Market = "JP" | "US";
export type Currency = "JPY" | "USD";
export type TimeRange = "1D" | "1W" | "1M" | "3M" | "6M" | "1Y" | "5Y" | "ALL";
export type CandleInterval = "1m" | "5m" | "15m" | "30m" | "1h" | "1d" | "1wk" | "1mo";

export interface Stock {
  ticker: string;
  name: string;
  nameEn?: string;
  market: Market;
  currency: Currency;
  sector: string;
  exchange: string;
}

export interface StockQuote {
  ticker: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  volume: number;
  marketCap?: number;
  per?: number;
  pbr?: number;
  dividendYield?: number;
  timestamp: string;
}

export interface OHLCVData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}
