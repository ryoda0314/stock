import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PriceDisplay } from "@/components/stock/price-display";
import { StockChartWrapper } from "@/components/chart/stock-chart-wrapper";
import { getStockProvider } from "@/lib/api/stock-api";
import { formatPrice, formatVolume } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function StockDetailPage({
  params,
}: {
  params: Promise<{ ticker: string }>;
}) {
  const { ticker } = await params;
  const decoded = decodeURIComponent(ticker);

  const provider = getStockProvider();
  const [jpStocks, usStocks] = await Promise.all([
    provider.getStockList("JP"),
    provider.getStockList("US"),
  ]);
  const allStocks = [...jpStocks, ...usStocks];
  const stock = allStocks.find((s) => s.ticker === decoded);

  if (!stock) return notFound();

  const [quote, history] = await Promise.all([
    provider.getQuote(decoded),
    provider.getHistory(decoded, "1Y"),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold">{stock.name}</h1>
            <Badge variant="outline">{stock.ticker}</Badge>
            <Badge variant="outline">{stock.exchange}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">{stock.sector}</p>
        </div>
        <PriceDisplay
          price={quote.price}
          change={quote.change}
          changePercent={quote.changePercent}
          currency={stock.currency}
          size="lg"
        />
      </div>

      <div className="mb-6">
        <StockChartWrapper ticker={decoded} initialData={history} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">始値</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-lg font-semibold">
              {formatPrice(quote.open, stock.currency)}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">高値</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-lg font-semibold">
              {formatPrice(quote.high, stock.currency)}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">安値</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-lg font-semibold">
              {formatPrice(quote.low, stock.currency)}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">出来高</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-lg font-semibold">
              {formatVolume(quote.volume)}
            </span>
          </CardContent>
        </Card>
        {quote.per && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">PER</CardTitle>
            </CardHeader>
            <CardContent>
              <span className="text-lg font-semibold">{quote.per}倍</span>
            </CardContent>
          </Card>
        )}
        {quote.pbr && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">PBR</CardTitle>
            </CardHeader>
            <CardContent>
              <span className="text-lg font-semibold">{quote.pbr}倍</span>
            </CardContent>
          </Card>
        )}
        {quote.dividendYield && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">配当利回り</CardTitle>
            </CardHeader>
            <CardContent>
              <span className="text-lg font-semibold">{quote.dividendYield}%</span>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
