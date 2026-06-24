import type { Market, Currency } from "@/lib/types/stock";
import type {
  Order,
  Position,
  TradeHistory,
  Portfolio,
  TradeStats,
  OrderSide,
  OrderType,
} from "@/lib/types/trade";

const STORAGE_KEY = "kabunavi-trade";

interface TradeState {
  cashJPY: number;
  cashUSD: number;
  positions: Position[];
  orders: Order[];
  history: TradeHistory[];
}

const DEFAULT_STATE: TradeState = {
  cashJPY: 1000000,
  cashUSD: 10000,
  positions: [],
  orders: [],
  history: [],
};

function loadState(): TradeState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return JSON.parse(raw);
  } catch {
    return DEFAULT_STATE;
  }
}

function saveState(state: TradeState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function getTradeState(): TradeState {
  return loadState();
}

export function resetTradeState(): TradeState {
  saveState(DEFAULT_STATE);
  return DEFAULT_STATE;
}

export function executeBuy(
  ticker: string,
  name: string,
  market: Market,
  quantity: number,
  price: number,
  orderType: OrderType,
  options?: { stopLoss?: number; takeProfit?: number; memo?: string }
): { success: boolean; message: string; state: TradeState } {
  const state = loadState();
  const currency: Currency = market === "JP" ? "JPY" : "USD";
  const totalCost = price * quantity;

  const cash = currency === "JPY" ? state.cashJPY : state.cashUSD;
  if (totalCost > cash) {
    return { success: false, message: "資金が不足しています", state };
  }

  // Deduct cash
  if (currency === "JPY") {
    state.cashJPY -= totalCost;
  } else {
    state.cashUSD -= totalCost;
  }

  // Update or create position
  const existing = state.positions.find((p) => p.ticker === ticker);
  if (existing) {
    const totalQty = existing.quantity + quantity;
    existing.averageCost =
      (existing.averageCost * existing.quantity + price * quantity) / totalQty;
    existing.quantity = totalQty;
    existing.currentPrice = price;
    existing.unrealizedPnL =
      (price - existing.averageCost) * existing.quantity;
    existing.unrealizedPnLPercent =
      ((price - existing.averageCost) / existing.averageCost) * 100;
    if (options?.stopLoss) existing.stopLoss = options.stopLoss;
    if (options?.takeProfit) existing.takeProfit = options.takeProfit;
    if (options?.memo) existing.memo = options.memo;
  } else {
    state.positions.push({
      ticker,
      name,
      market,
      quantity,
      averageCost: price,
      currentPrice: price,
      unrealizedPnL: 0,
      unrealizedPnLPercent: 0,
      stopLoss: options?.stopLoss,
      takeProfit: options?.takeProfit,
      memo: options?.memo,
    });
  }

  // Add order record
  const order: Order = {
    id: Date.now().toString(),
    ticker,
    market,
    side: "buy",
    type: orderType,
    quantity,
    price,
    stopLoss: options?.stopLoss,
    takeProfit: options?.takeProfit,
    status: "filled",
    filledPrice: price,
    createdAt: new Date().toISOString(),
    filledAt: new Date().toISOString(),
  };
  state.orders.push(order);

  saveState(state);
  return { success: true, message: `${name} を ${quantity}株 購入しました`, state };
}

export function executeSell(
  ticker: string,
  name: string,
  market: Market,
  quantity: number,
  price: number,
  orderType: OrderType,
  options?: { memo?: string }
): { success: boolean; message: string; state: TradeState } {
  const state = loadState();
  const currency: Currency = market === "JP" ? "JPY" : "USD";

  const position = state.positions.find((p) => p.ticker === ticker);
  if (!position || position.quantity < quantity) {
    return {
      success: false,
      message: "保有数量が不足しています",
      state,
    };
  }

  const pnl = (price - position.averageCost) * quantity;
  const pnlPercent =
    ((price - position.averageCost) / position.averageCost) * 100;

  // Add cash
  const totalProceeds = price * quantity;
  if (currency === "JPY") {
    state.cashJPY += totalProceeds;
  } else {
    state.cashUSD += totalProceeds;
  }

  // Update position
  position.quantity -= quantity;
  if (position.quantity === 0) {
    state.positions = state.positions.filter((p) => p.ticker !== ticker);
  } else {
    position.currentPrice = price;
    position.unrealizedPnL =
      (price - position.averageCost) * position.quantity;
    position.unrealizedPnLPercent = pnlPercent;
  }

  // Add trade history
  const trade: TradeHistory = {
    id: Date.now().toString(),
    ticker,
    name,
    market,
    side: "sell",
    quantity,
    entryPrice: position.averageCost,
    exitPrice: price,
    pnl: Number(pnl.toFixed(2)),
    pnlPercent: Number(pnlPercent.toFixed(2)),
    entryDate: position.quantity === 0 ? new Date().toISOString() : new Date().toISOString(),
    exitDate: new Date().toISOString(),
    memo: options?.memo,
  };
  state.history.push(trade);

  // Add order record
  const order: Order = {
    id: (Date.now() + 1).toString(),
    ticker,
    market,
    side: "sell",
    type: orderType,
    quantity,
    price,
    status: "filled",
    filledPrice: price,
    createdAt: new Date().toISOString(),
    filledAt: new Date().toISOString(),
  };
  state.orders.push(order);

  saveState(state);
  return {
    success: true,
    message: `${name} を ${quantity}株 売却しました（損益: ${pnl >= 0 ? "+" : ""}${Math.round(pnl).toLocaleString()}${currency === "JPY" ? "円" : "ドル"}）`,
    state,
  };
}

export function updatePositionPrices(
  priceMap: Record<string, number>
): TradeState {
  const state = loadState();
  for (const pos of state.positions) {
    const price = priceMap[pos.ticker];
    if (price !== undefined) {
      pos.currentPrice = price;
      pos.unrealizedPnL = (price - pos.averageCost) * pos.quantity;
      pos.unrealizedPnLPercent =
        ((price - pos.averageCost) / pos.averageCost) * 100;
    }
  }
  saveState(state);
  return state;
}

export function checkStopLossTakeProfit(
  priceMap: Record<string, number>
): { ticker: string; name: string; reason: "sl" | "tp"; price: number; pnl: number }[] {
  const state = loadState();
  const triggered: { ticker: string; name: string; reason: "sl" | "tp"; price: number; pnl: number }[] = [];

  for (const pos of [...state.positions]) {
    const currentPrice = priceMap[pos.ticker];
    if (currentPrice === undefined) continue;

    let reason: "sl" | "tp" | null = null;
    if (pos.stopLoss && currentPrice <= pos.stopLoss) {
      reason = "sl";
    } else if (pos.takeProfit && currentPrice >= pos.takeProfit) {
      reason = "tp";
    }

    if (reason) {
      const pnl = (currentPrice - pos.averageCost) * pos.quantity;
      triggered.push({ ticker: pos.ticker, name: pos.name, reason, price: currentPrice, pnl });

      // Auto-execute sell
      executeSell(pos.ticker, pos.name, pos.market, pos.quantity, currentPrice, "market", {
        memo: reason === "sl" ? "ストップロス自動決済" : "テイクプロフィット自動決済",
      });
    }
  }

  return triggered;
}

export function getPortfolio(): Portfolio {
  const state = loadState();
  const positionValueJPY = state.positions
    .filter((p) => p.market === "JP")
    .reduce((sum, p) => sum + p.currentPrice * p.quantity, 0);
  const positionValueUSD = state.positions
    .filter((p) => p.market === "US")
    .reduce((sum, p) => sum + p.currentPrice * p.quantity, 0);

  const totalValue =
    state.cashJPY + positionValueJPY + (state.cashUSD + positionValueUSD) * 150;
  const initialValue = 1000000 + 10000 * 150;
  const totalPnL = totalValue - initialValue;
  const totalPnLPercent = (totalPnL / initialValue) * 100;

  return {
    cashJPY: state.cashJPY,
    cashUSD: state.cashUSD,
    positions: state.positions,
    totalValue,
    totalPnL,
    totalPnLPercent,
  };
}

export function getTradeStats(): TradeStats {
  const state = loadState();
  const trades = state.history;

  if (trades.length === 0) {
    return {
      totalTrades: 0,
      winRate: 0,
      averageWin: 0,
      averageLoss: 0,
      profitFactor: 0,
      maxDrawdown: 0,
      totalPnL: 0,
    };
  }

  const wins = trades.filter((t) => t.pnl > 0);
  const losses = trades.filter((t) => t.pnl < 0);
  const totalPnL = trades.reduce((sum, t) => sum + t.pnl, 0);
  const totalWins = wins.reduce((sum, t) => sum + t.pnl, 0);
  const totalLosses = Math.abs(losses.reduce((sum, t) => sum + t.pnl, 0));

  return {
    totalTrades: trades.length,
    winRate: trades.length > 0 ? (wins.length / trades.length) * 100 : 0,
    averageWin: wins.length > 0 ? totalWins / wins.length : 0,
    averageLoss: losses.length > 0 ? totalLosses / losses.length : 0,
    profitFactor: totalLosses > 0 ? totalWins / totalLosses : totalWins > 0 ? Infinity : 0,
    maxDrawdown: 0,
    totalPnL,
  };
}
