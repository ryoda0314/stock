import type { Stock } from "@/lib/types/stock";

export const usStocks: Stock[] = [
  { ticker: "AAPL", name: "Apple", market: "US", currency: "USD", sector: "テクノロジー", exchange: "NASDAQ" },
  { ticker: "GOOGL", name: "Alphabet (Google)", market: "US", currency: "USD", sector: "テクノロジー", exchange: "NASDAQ" },
  { ticker: "MSFT", name: "Microsoft", market: "US", currency: "USD", sector: "テクノロジー", exchange: "NASDAQ" },
  { ticker: "AMZN", name: "Amazon", market: "US", currency: "USD", sector: "一般消費財", exchange: "NASDAQ" },
  { ticker: "TSLA", name: "Tesla", market: "US", currency: "USD", sector: "自動車", exchange: "NASDAQ" },
  { ticker: "NVDA", name: "NVIDIA", market: "US", currency: "USD", sector: "半導体", exchange: "NASDAQ" },
  { ticker: "META", name: "Meta Platforms", market: "US", currency: "USD", sector: "テクノロジー", exchange: "NASDAQ" },
  { ticker: "JPM", name: "JPMorgan Chase", market: "US", currency: "USD", sector: "金融", exchange: "NYSE" },
  { ticker: "V", name: "Visa", market: "US", currency: "USD", sector: "金融", exchange: "NYSE" },
  { ticker: "JNJ", name: "Johnson & Johnson", market: "US", currency: "USD", sector: "ヘルスケア", exchange: "NYSE" },
];
