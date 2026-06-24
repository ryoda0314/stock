import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PriceDisplay } from "./price-display";
import type { Stock, StockQuote } from "@/lib/types/stock";

interface StockCardProps {
  stock: Stock;
  quote: StockQuote;
}

export function StockCard({ stock, quote }: StockCardProps) {
  return (
    <Link href={`/stocks/${stock.ticker}`}>
      <Card className="p-4 transition-colors hover:border-primary/50 hover:shadow-md">
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm">{stock.ticker}</span>
              <Badge variant="outline" className="text-xs">
                {stock.exchange}
              </Badge>
            </div>
            <span className="text-sm text-muted-foreground truncate max-w-[160px]">
              {stock.name}
            </span>
          </div>
          <PriceDisplay
            price={quote.price}
            change={quote.change}
            changePercent={quote.changePercent}
            currency={stock.currency}
            size="sm"
          />
        </div>
      </Card>
    </Link>
  );
}
