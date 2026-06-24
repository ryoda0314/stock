"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils/cn";
import { StockChartWrapper } from "@/components/chart/stock-chart-wrapper";
import { jpStocks } from "@/lib/data/mock-stocks-jp";
import { usStocks } from "@/lib/data/mock-stocks-us";
import {
  getTradeState,
  executeBuy,
  executeSell,
  getPortfolio,
  getTradeStats,
  resetTradeState,
  updatePositionPrices,
  checkStopLossTakeProfit,
} from "@/lib/store/trade-store";
import { formatPrice, formatPercent } from "@/lib/utils/format";
import type { StockQuote, OHLCVData } from "@/lib/types/stock";

const allStocks = [...jpStocks, ...usStocks];

export default function TradePage() {
  const [mounted, setMounted] = useState(false);
  const [selectedTicker, setSelectedTicker] = useState("7203.T");
  const [quantity, setQuantity] = useState("100");
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [orderType, setOrderType] = useState<"market" | "limit">("market");
  const [limitPrice, setLimitPrice] = useState("");
  const [stopLoss, setStopLoss] = useState("");
  const [takeProfit, setTakeProfit] = useState("");
  const [memo, setMemo] = useState("");
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [portfolio, setPortfolio] = useState(getPortfolio());
  const [stats, setStats] = useState(getTradeStats());
  const [tradeState, setTradeState] = useState(getTradeState());
  const [quote, setQuote] = useState<StockQuote | null>(null);
  const [history, setHistory] = useState<OHLCVData[]>([]);
  const [lastUpdate, setLastUpdate] = useState<string>("");
  const refreshTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refreshState = useCallback(() => {
    setPortfolio(getPortfolio());
    setStats(getTradeStats());
    setTradeState(getTradeState());
  }, []);

  const fetchQuote = useCallback(async (ticker: string) => {
    try {
      const res = await fetch(`/api/stocks/quote?ticker=${encodeURIComponent(ticker)}`);
      if (res.ok) {
        const data = await res.json();
        setQuote(data);
        setLastUpdate(new Date().toLocaleTimeString("ja-JP"));
        return data as StockQuote;
      }
    } catch {}
    return null;
  }, []);

  // Initial mount
  useEffect(() => {
    setMounted(true);
    const p = getPortfolio();
    setPortfolio(p);
    setStats(getTradeStats());
    setTradeState(getTradeState());

    if (p.positions.length > 0) {
      Promise.all(
        p.positions.map((pos) =>
          fetch(`/api/stocks/quote?ticker=${encodeURIComponent(pos.ticker)}`)
            .then((res) => res.json())
            .then((q) => [pos.ticker, q.price] as const)
            .catch(() => [pos.ticker, pos.currentPrice] as const)
        )
      ).then((entries) => {
        const priceMap: Record<string, number> = Object.fromEntries(entries);
        updatePositionPrices(priceMap);

        // Check SL/TP triggers
        const triggered = checkStopLossTakeProfit(priceMap);
        if (triggered.length > 0) {
          const msgs = triggered.map(
            (t) => `${t.name}: ${t.reason === "sl" ? "損切り" : "利確"}（${t.pnl >= 0 ? "+" : ""}${Math.round(t.pnl).toLocaleString()}円）`
          );
          setMessage({ text: msgs.join("\n"), type: "success" });
        }

        setPortfolio(getPortfolio());
        setStats(getTradeStats());
        setTradeState(getTradeState());
      });
    }
  }, []);

  // Fetch quote + history on ticker change
  useEffect(() => {
    if (!mounted) return;
    let cancelled = false;

    fetchQuote(selectedTicker);

    fetch(`/api/stocks/history?ticker=${encodeURIComponent(selectedTicker)}&range=1Y`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setHistory(data);
      })
      .catch(() => {});

    return () => { cancelled = true; };
  }, [selectedTicker, mounted, fetchQuote]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    if (!mounted) return;
    refreshTimerRef.current = setInterval(async () => {
      const q = await fetchQuote(selectedTicker);
      if (q) {
        // Update all positions with fresh prices
        const p = getPortfolio();
        if (p.positions.length > 0) {
          const entries = await Promise.all(
            p.positions.map(async (pos) => {
              if (pos.ticker === selectedTicker) return [pos.ticker, q.price] as const;
              try {
                const res = await fetch(`/api/stocks/quote?ticker=${encodeURIComponent(pos.ticker)}`);
                const data = await res.json();
                return [pos.ticker, data.price] as const;
              } catch {
                return [pos.ticker, pos.currentPrice] as const;
              }
            })
          );
          const priceMap: Record<string, number> = Object.fromEntries(entries);
          updatePositionPrices(priceMap);
          checkStopLossTakeProfit(priceMap);
          refreshState();
        }
      }
    }, 30000);

    return () => {
      if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
    };
  }, [mounted, selectedTicker, fetchQuote, refreshState]);

  if (!mounted || !quote) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="animate-pulse h-96 rounded-xl bg-muted" />
      </div>
    );
  }

  const stock = allStocks.find((s) => s.ticker === selectedTicker)!;

  const execPrice = orderType === "limit" && limitPrice ? parseFloat(limitPrice) : quote.price;

  const handleTrade = () => {
    const qty = parseInt(quantity);
    if (isNaN(qty) || qty <= 0) {
      setMessage({ text: "有効な数量を入力してください", type: "error" });
      return;
    }
    if (orderType === "limit" && (!limitPrice || isNaN(parseFloat(limitPrice)))) {
      setMessage({ text: "指値価格を入力してください", type: "error" });
      return;
    }

    const sl = stopLoss ? parseFloat(stopLoss) : undefined;
    const tp = takeProfit ? parseFloat(takeProfit) : undefined;

    const result =
      side === "buy"
        ? executeBuy(stock.ticker, stock.name, stock.market, qty, execPrice, orderType, {
            stopLoss: sl,
            takeProfit: tp,
            memo: memo || undefined,
          })
        : executeSell(stock.ticker, stock.name, stock.market, qty, execPrice, orderType, {
            memo: memo || undefined,
          });

    setMessage({
      text: result.message,
      type: result.success ? "success" : "error",
    });

    if (result.success) {
      setMemo("");
      setStopLoss("");
      setTakeProfit("");
      setLimitPrice("");
    }

    refreshState();
  };

  const handleReset = () => {
    if (confirm("模擬トレードをリセットしますか？全ての取引データが消去されます。")) {
      resetTradeState();
      refreshState();
      setMessage({ text: "リセットしました", type: "success" });
    }
  };

  const currentPosition = portfolio.positions.find(
    (p) => p.ticker === selectedTicker
  );

  const riskPerShare = stopLoss ? execPrice - parseFloat(stopLoss) : 0;
  const rewardPerShare = takeProfit ? parseFloat(takeProfit) - execPrice : 0;
  const riskRewardRatio = riskPerShare > 0 && rewardPerShare > 0
    ? (rewardPerShare / riskPerShare).toFixed(2) : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold">模擬トレード</h1>
          <select
            value={selectedTicker}
            onChange={(e) => setSelectedTicker(e.target.value)}
            className="h-8 rounded-md border border-border bg-background px-2 text-sm"
          >
            <optgroup label="日本株">
              {jpStocks.map((s) => (
                <option key={s.ticker} value={s.ticker}>
                  {s.ticker} {s.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="米国株">
              {usStocks.map((s) => (
                <option key={s.ticker} value={s.ticker}>
                  {s.ticker} {s.name}
                </option>
              ))}
            </optgroup>
          </select>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold tabular-nums">
              {formatPrice(quote.price, stock.currency)}
            </span>
            <span
              className={cn(
                "text-sm font-medium tabular-nums",
                quote.change >= 0 ? "text-gain" : "text-loss"
              )}
            >
              {quote.change >= 0 ? "+" : ""}
              {quote.change.toFixed(stock.currency === "JPY" ? 0 : 2)}{" "}
              ({formatPercent(quote.changePercent)})
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdate && (
            <span className="text-xs text-muted-foreground">更新 {lastUpdate}</span>
          )}
          <Button variant="ghost" size="sm" onClick={handleReset}>
            リセット
          </Button>
        </div>
      </div>

      {/* 資産バー */}
      <div className="flex gap-4 mb-4 text-sm">
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">JPY:</span>
          <span className="font-medium tabular-nums">¥{Math.round(portfolio.cashJPY).toLocaleString()}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">USD:</span>
          <span className="font-medium tabular-nums">${portfolio.cashUSD.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">損益:</span>
          <span className={cn("font-medium tabular-nums", portfolio.totalPnL >= 0 ? "text-gain" : "text-loss")}>
            {portfolio.totalPnL >= 0 ? "+" : ""}{Math.round(portfolio.totalPnL).toLocaleString()}円
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">勝率:</span>
          <span className="font-medium tabular-nums">{stats.totalTrades > 0 ? `${stats.winRate.toFixed(1)}%` : "-"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">取引:</span>
          <span className="font-medium tabular-nums">{stats.totalTrades}回</span>
        </div>
      </div>

      {/* メインエリア: チャート + 注文パネル */}
      <div className="grid gap-4 lg:grid-cols-[1fr_320px] mb-4">
        {/* チャート */}
        <div>
          {history.length > 0 ? (
            <StockChartWrapper ticker={selectedTicker} initialData={history} key={selectedTicker} />
          ) : (
            <div className="flex h-[500px] items-center justify-center rounded-xl border border-border bg-card">
              <span className="text-muted-foreground">読み込み中...</span>
            </div>
          )}
        </div>

        {/* 注文パネル */}
        <div className="space-y-3">
          {/* 売買 */}
          <div className="flex gap-1">
            <Button
              variant={side === "buy" ? "default" : "outline"}
              className={cn("flex-1 h-9", side === "buy" && "bg-gain hover:bg-gain/90")}
              onClick={() => setSide("buy")}
            >
              買い
            </Button>
            <Button
              variant={side === "sell" ? "default" : "outline"}
              className={cn("flex-1 h-9", side === "sell" && "bg-loss hover:bg-loss/90")}
              onClick={() => setSide("sell")}
            >
              売り
            </Button>
          </div>

          {/* 注文タイプ */}
          <div className="flex gap-1">
            <Button
              variant={orderType === "market" ? "default" : "outline"}
              size="sm"
              className="flex-1 h-8 text-xs"
              onClick={() => setOrderType("market")}
            >
              成行
            </Button>
            <Button
              variant={orderType === "limit" ? "default" : "outline"}
              size="sm"
              className="flex-1 h-8 text-xs"
              onClick={() => setOrderType("limit")}
            >
              指値
            </Button>
          </div>

          {/* 指値価格 */}
          {orderType === "limit" && (
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">指値価格</label>
              <Input
                type="number"
                value={limitPrice}
                onChange={(e) => setLimitPrice(e.target.value)}
                placeholder={quote.price.toString()}
                className="h-8 text-sm"
              />
            </div>
          )}

          {/* 数量 */}
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">数量（株）</label>
            <Input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              min="1"
              className="h-8 text-sm"
            />
            <div className="text-xs text-muted-foreground mt-1 tabular-nums">
              約定金額: {formatPrice(execPrice * (parseInt(quantity) || 0), stock.currency)}
            </div>
          </div>

          {/* SL / TP */}
          {side === "buy" && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-loss mb-1 block">損切り (SL)</label>
                <Input
                  type="number"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(e.target.value)}
                  placeholder="価格"
                  className="h-8 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gain mb-1 block">利確 (TP)</label>
                <Input
                  type="number"
                  value={takeProfit}
                  onChange={(e) => setTakeProfit(e.target.value)}
                  placeholder="価格"
                  className="h-8 text-sm"
                />
              </div>
              {riskRewardRatio && (
                <div className="col-span-2 text-xs text-muted-foreground">
                  リスクリワード比: 1:{riskRewardRatio}
                  {stopLoss && (
                    <span className="ml-2">
                      最大損失: {formatPrice(riskPerShare * (parseInt(quantity) || 0), stock.currency)}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* メモ */}
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">メモ（取引理由）</label>
            <textarea
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="なぜこのタイミングで？"
              rows={2}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm resize-none"
            />
          </div>

          {/* 保有情報 */}
          {currentPosition && (
            <div className="p-2.5 rounded-md border border-border text-sm">
              <div className="flex justify-between mb-1">
                <span className="text-muted-foreground">保有</span>
                <span>{currentPosition.quantity}株</span>
              </div>
              <div className="flex justify-between mb-1">
                <span className="text-muted-foreground">平均取得</span>
                <span className="tabular-nums">{formatPrice(currentPosition.averageCost, stock.currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">含み損益</span>
                <span className={cn("font-medium tabular-nums", currentPosition.unrealizedPnL >= 0 ? "text-gain" : "text-loss")}>
                  {currentPosition.unrealizedPnL >= 0 ? "+" : ""}
                  {Math.round(currentPosition.unrealizedPnL).toLocaleString()}
                  {stock.currency === "JPY" ? "円" : "$"}
                </span>
              </div>
              {currentPosition.stopLoss && (
                <div className="flex justify-between mt-1">
                  <span className="text-xs text-loss">SL</span>
                  <span className="text-xs tabular-nums">{formatPrice(currentPosition.stopLoss, stock.currency)}</span>
                </div>
              )}
              {currentPosition.takeProfit && (
                <div className="flex justify-between">
                  <span className="text-xs text-gain">TP</span>
                  <span className="text-xs tabular-nums">{formatPrice(currentPosition.takeProfit, stock.currency)}</span>
                </div>
              )}
              {currentPosition.memo && (
                <div className="mt-1 text-xs text-muted-foreground border-t border-border pt-1">
                  {currentPosition.memo}
                </div>
              )}
            </div>
          )}

          {/* 注文ボタン */}
          <Button
            onClick={handleTrade}
            className={cn(
              "w-full h-10",
              side === "buy"
                ? "bg-gain hover:bg-gain/90"
                : "bg-loss hover:bg-loss/90"
            )}
          >
            {side === "buy" ? "買い" : "売り"}注文（{orderType === "market" ? "成行" : `指値 ${limitPrice || "-"}`}）
          </Button>

          {message && (
            <div
              className={cn(
                "p-2.5 rounded-md text-sm whitespace-pre-line",
                message.type === "success"
                  ? "bg-gain/10 text-gain"
                  : "bg-loss/10 text-loss"
              )}
            >
              {message.text}
            </div>
          )}
        </div>
      </div>

      {/* 下段: ポジション / 履歴 / 統計 */}
      <Tabs defaultValue="portfolio">
        <TabsList>
          <TabsTrigger value="portfolio">
            ポジション {portfolio.positions.length > 0 && `(${portfolio.positions.length})`}
          </TabsTrigger>
          <TabsTrigger value="history">
            履歴 {tradeState.history.length > 0 && `(${tradeState.history.length})`}
          </TabsTrigger>
          <TabsTrigger value="stats">統計</TabsTrigger>
        </TabsList>

        <TabsContent value="portfolio">
          {portfolio.positions.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground text-sm">
              ポジションなし
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="text-left py-2 px-2 font-normal">銘柄</th>
                    <th className="text-right py-2 px-2 font-normal">数量</th>
                    <th className="text-right py-2 px-2 font-normal">平均取得</th>
                    <th className="text-right py-2 px-2 font-normal">現在値</th>
                    <th className="text-right py-2 px-2 font-normal">含み損益</th>
                    <th className="text-right py-2 px-2 font-normal">SL</th>
                    <th className="text-right py-2 px-2 font-normal">TP</th>
                    <th className="text-left py-2 px-2 font-normal">メモ</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolio.positions.map((pos) => {
                    const cur = pos.market === "JP" ? "JPY" as const : "USD" as const;
                    return (
                      <tr
                        key={pos.ticker}
                        className={cn(
                          "border-b border-border/50 hover:bg-accent/30 cursor-pointer transition-colors",
                          pos.ticker === selectedTicker && "bg-accent/50"
                        )}
                        onClick={() => setSelectedTicker(pos.ticker)}
                      >
                        <td className="py-2 px-2">
                          <div className="font-medium">{pos.ticker}</div>
                          <div className="text-xs text-muted-foreground">{pos.name}</div>
                        </td>
                        <td className="text-right py-2 px-2 tabular-nums">{pos.quantity}</td>
                        <td className="text-right py-2 px-2 tabular-nums">{formatPrice(pos.averageCost, cur)}</td>
                        <td className="text-right py-2 px-2 tabular-nums">{formatPrice(pos.currentPrice, cur)}</td>
                        <td className={cn("text-right py-2 px-2 tabular-nums font-medium", pos.unrealizedPnL >= 0 ? "text-gain" : "text-loss")}>
                          {pos.unrealizedPnL >= 0 ? "+" : ""}
                          {Math.round(pos.unrealizedPnL).toLocaleString()}
                          <span className="text-xs ml-0.5">({formatPercent(pos.unrealizedPnLPercent)})</span>
                        </td>
                        <td className="text-right py-2 px-2 tabular-nums text-xs">
                          {pos.stopLoss ? formatPrice(pos.stopLoss, cur) : "-"}
                        </td>
                        <td className="text-right py-2 px-2 tabular-nums text-xs">
                          {pos.takeProfit ? formatPrice(pos.takeProfit, cur) : "-"}
                        </td>
                        <td className="py-2 px-2 text-xs text-muted-foreground max-w-[200px] truncate">
                          {pos.memo || "-"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="history">
          {tradeState.history.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground text-sm">
              取引履歴なし
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="text-left py-2 px-2 font-normal">売買</th>
                    <th className="text-left py-2 px-2 font-normal">銘柄</th>
                    <th className="text-right py-2 px-2 font-normal">数量</th>
                    <th className="text-right py-2 px-2 font-normal">取得</th>
                    <th className="text-right py-2 px-2 font-normal">決済</th>
                    <th className="text-right py-2 px-2 font-normal">損益</th>
                    <th className="text-left py-2 px-2 font-normal">メモ</th>
                    <th className="text-right py-2 px-2 font-normal">日時</th>
                  </tr>
                </thead>
                <tbody>
                  {[...tradeState.history].reverse().map((trade) => {
                    const cur = trade.market === "JP" ? "JPY" as const : "USD" as const;
                    return (
                      <tr key={trade.id} className="border-b border-border/50">
                        <td className="py-2 px-2">
                          <Badge variant={trade.pnl >= 0 ? "gain" : "loss"} className="text-xs">
                            {trade.side === "sell" ? "売却" : "購入"}
                          </Badge>
                        </td>
                        <td className="py-2 px-2">
                          <span className="font-medium">{trade.ticker}</span>
                          <span className="text-xs text-muted-foreground ml-1">{trade.name}</span>
                        </td>
                        <td className="text-right py-2 px-2 tabular-nums">{trade.quantity}</td>
                        <td className="text-right py-2 px-2 tabular-nums">{formatPrice(trade.entryPrice, cur)}</td>
                        <td className="text-right py-2 px-2 tabular-nums">{formatPrice(trade.exitPrice, cur)}</td>
                        <td className={cn("text-right py-2 px-2 tabular-nums font-medium", trade.pnl >= 0 ? "text-gain" : "text-loss")}>
                          {trade.pnl >= 0 ? "+" : ""}{Math.round(trade.pnl).toLocaleString()}{trade.market === "JP" ? "円" : "$"}
                        </td>
                        <td className="py-2 px-2 text-xs text-muted-foreground max-w-[200px] truncate">
                          {trade.memo || "-"}
                        </td>
                        <td className="text-right py-2 px-2 text-xs text-muted-foreground tabular-nums">
                          {new Date(trade.exitDate).toLocaleDateString("ja-JP", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="stats">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <Card className="p-3">
              <div className="text-xs text-muted-foreground mb-1">累計損益</div>
              <div className={cn("text-lg font-bold tabular-nums", stats.totalPnL >= 0 ? "text-gain" : "text-loss")}>
                {stats.totalPnL >= 0 ? "+" : ""}{Math.round(stats.totalPnL).toLocaleString()}円
              </div>
            </Card>
            <Card className="p-3">
              <div className="text-xs text-muted-foreground mb-1">勝率</div>
              <div className="text-lg font-bold tabular-nums">
                {stats.totalTrades > 0 ? `${stats.winRate.toFixed(1)}%` : "-"}
              </div>
            </Card>
            <Card className="p-3">
              <div className="text-xs text-muted-foreground mb-1">平均利益</div>
              <div className="text-lg font-bold text-gain tabular-nums">
                {stats.averageWin > 0 ? `+${Math.round(stats.averageWin).toLocaleString()}円` : "-"}
              </div>
            </Card>
            <Card className="p-3">
              <div className="text-xs text-muted-foreground mb-1">平均損失</div>
              <div className="text-lg font-bold text-loss tabular-nums">
                {stats.averageLoss > 0 ? `-${Math.round(stats.averageLoss).toLocaleString()}円` : "-"}
              </div>
            </Card>
            <Card className="p-3">
              <div className="text-xs text-muted-foreground mb-1">PF</div>
              <div className="text-lg font-bold tabular-nums">
                {stats.profitFactor > 0 && stats.profitFactor !== Infinity ? stats.profitFactor.toFixed(2) : "-"}
              </div>
            </Card>
            <Card className="p-3">
              <div className="text-xs text-muted-foreground mb-1">総取引</div>
              <div className="text-lg font-bold tabular-nums">{stats.totalTrades}回</div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
