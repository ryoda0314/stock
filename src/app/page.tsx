import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";
import { getStockProvider } from "@/lib/api/stock-api";
import { formatPrice, formatPercent } from "@/lib/utils/format";
import type { Currency } from "@/lib/types/stock";

export const dynamic = "force-dynamic";

export default async function Home() {
  const provider = getStockProvider();
  const [jpStockList, usStockList] = await Promise.all([
    provider.getStockList("JP"),
    provider.getStockList("US"),
  ]);

  const [jpQuotes, usQuotes] = await Promise.all([
    Promise.all(
      jpStockList.map(async (s) => ({
        stock: s,
        quote: await provider.getQuote(s.ticker),
      }))
    ),
    Promise.all(
      usStockList.map(async (s) => ({
        stock: s,
        quote: await provider.getQuote(s.ticker),
      }))
    ),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="grid gap-4 lg:grid-cols-2 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">日本株</CardTitle>
            <Link
              href="/stocks"
              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-0.5"
            >
              全銘柄 <ArrowUpRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {jpQuotes.map(({ stock, quote }) => (
                <Link
                  key={stock.ticker}
                  href={`/stocks/${stock.ticker}`}
                  className="flex items-center justify-between py-1.5 hover:bg-accent/50 -mx-2 px-2 rounded transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-14">
                      {stock.ticker.replace(".T", "")}
                    </span>
                    <span className="text-sm">{stock.name}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium tabular-nums">
                      {formatPrice(quote.price, "JPY")}
                    </span>
                    <span
                      className={cn(
                        "text-xs font-medium tabular-nums w-16 text-right",
                        quote.change >= 0 ? "text-gain" : "text-loss"
                      )}
                    >
                      {formatPercent(quote.changePercent)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">米国株</CardTitle>
            <Link
              href="/stocks"
              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-0.5"
            >
              全銘柄 <ArrowUpRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {usQuotes.map(({ stock, quote }) => (
                <Link
                  key={stock.ticker}
                  href={`/stocks/${stock.ticker}`}
                  className="flex items-center justify-between py-1.5 hover:bg-accent/50 -mx-2 px-2 rounded transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-14">
                      {stock.ticker}
                    </span>
                    <span className="text-sm">{stock.name}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium tabular-nums">
                      {formatPrice(quote.price, "USD")}
                    </span>
                    <span
                      className={cn(
                        "text-xs font-medium tabular-nums w-16 text-right",
                        quote.change >= 0 ? "text-gain" : "text-loss"
                      )}
                    >
                      {formatPercent(quote.changePercent)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Link href="/learn">
          <Card className="p-4 hover:border-primary/50 transition-colors">
            <span className="text-sm font-medium">用語集・記事</span>
            <p className="text-xs text-muted-foreground mt-1">
              投資の基礎知識を学ぶ
            </p>
          </Card>
        </Link>
        <Link href="/quiz">
          <Card className="p-4 hover:border-primary/50 transition-colors">
            <span className="text-sm font-medium">知識テスト</span>
            <p className="text-xs text-muted-foreground mt-1">
              6カテゴリ・60問以上
            </p>
          </Card>
        </Link>
        <Link href="/trade">
          <Card className="p-4 hover:border-primary/50 transition-colors">
            <span className="text-sm font-medium">模擬トレード</span>
            <p className="text-xs text-muted-foreground mt-1">
              仮想100万円で売買練習
            </p>
          </Card>
        </Link>
      </div>
    </div>
  );
}
