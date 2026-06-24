export type IndicatorType = "SMA" | "EMA" | "RSI" | "MACD" | "BOLLINGER";

export interface IndicatorData {
  time: string;
  value: number;
  signal?: number;
  histogram?: number;
}

export interface BollingerData {
  time: string;
  upper: number;
  middle: number;
  lower: number;
}

export interface ChartAnnotation {
  id: string;
  type: "pattern" | "indicator" | "event";
  title: string;
  description: string;
  position: {
    time: string;
    price: number;
  };
  relatedTermSlug?: string;
  style: "info" | "bullish" | "bearish" | "neutral";
}
