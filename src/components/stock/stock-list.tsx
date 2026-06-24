"use client";

import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { StockCard } from "./stock-card";
import type { Stock, StockQuote, Market } from "@/lib/types/stock";

interface StockListProps {
  jpStocks: Stock[];
  usStocks: Stock[];
  quotes: Record<string, StockQuote>;
  defaultMarket?: Market;
}

export function StockList({
  jpStocks,
  usStocks,
  quotes,
  defaultMarket = "JP",
}: StockListProps) {
  const [search, setSearch] = useState("");

  const filterStocks = (stocks: Stock[]) => {
    if (!search) return stocks;
    const q = search.toLowerCase();
    return stocks.filter(
      (s) =>
        s.ticker.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        (s.nameEn && s.nameEn.toLowerCase().includes(q))
    );
  };

  const filteredJP = useMemo(() => filterStocks(jpStocks), [search, jpStocks]);
  const filteredUS = useMemo(() => filterStocks(usStocks), [search, usStocks]);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="銘柄名またはティッカーで検索..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      <Tabs defaultValue={defaultMarket}>
        <TabsList>
          <TabsTrigger value="JP">日本株 ({filteredJP.length})</TabsTrigger>
          <TabsTrigger value="US">米国株 ({filteredUS.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="JP">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredJP.map((stock) => (
              <StockCard
                key={stock.ticker}
                stock={stock}
                quote={quotes[stock.ticker]}
              />
            ))}
            {filteredJP.length === 0 && (
              <p className="col-span-full text-center text-muted-foreground py-8">
                該当する銘柄が見つかりません
              </p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="US">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredUS.map((stock) => (
              <StockCard
                key={stock.ticker}
                stock={stock}
                quote={quotes[stock.ticker]}
              />
            ))}
            {filteredUS.length === 0 && (
              <p className="col-span-full text-center text-muted-foreground py-8">
                該当する銘柄が見つかりません
              </p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
