import { StockList } from "@/components/stock/stock-list";
import { getStockProvider } from "@/lib/api/stock-api";
import type { StockQuote } from "@/lib/types/stock";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "銘柄一覧 - 株式学習ナビ",
  description: "日本株・米国株の株価情報一覧",
};

export default async function StocksPage() {
  const provider = getStockProvider();
  const [jpStocks, usStocks] = await Promise.all([
    provider.getStockList("JP"),
    provider.getStockList("US"),
  ]);

  const allStocks = [...jpStocks, ...usStocks];
  const quoteEntries = await Promise.all(
    allStocks.map(async (s) => [s.ticker, await provider.getQuote(s.ticker)] as const)
  );
  const quotes: Record<string, StockQuote> = Object.fromEntries(quoteEntries);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">銘柄一覧</h1>
      <StockList
        jpStocks={jpStocks}
        usStocks={usStocks}
        quotes={quotes}
      />
    </div>
  );
}
