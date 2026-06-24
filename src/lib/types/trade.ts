import type { Market } from "./stock";

export type OrderType = "market" | "limit";
export type OrderSide = "buy" | "sell";
export type OrderStatus = "pending" | "filled" | "cancelled";

export interface Order {
  id: string;
  ticker: string;
  market: Market;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  price?: number;
  stopLoss?: number;
  takeProfit?: number;
  status: OrderStatus;
  filledPrice?: number;
  createdAt: string;
  filledAt?: string;
}

export interface Position {
  ticker: string;
  name: string;
  market: Market;
  quantity: number;
  averageCost: number;
  currentPrice: number;
  unrealizedPnL: number;
  unrealizedPnLPercent: number;
  stopLoss?: number;
  takeProfit?: number;
  memo?: string;
}

export interface TradeHistory {
  id: string;
  ticker: string;
  name: string;
  market: Market;
  side: OrderSide;
  quantity: number;
  entryPrice: number;
  exitPrice: number;
  pnl: number;
  pnlPercent: number;
  entryDate: string;
  exitDate: string;
  memo?: string;
}

export interface Portfolio {
  cashJPY: number;
  cashUSD: number;
  positions: Position[];
  totalValue: number;
  totalPnL: number;
  totalPnLPercent: number;
}

export interface TradeStats {
  totalTrades: number;
  winRate: number;
  averageWin: number;
  averageLoss: number;
  profitFactor: number;
  maxDrawdown: number;
  totalPnL: number;
}
