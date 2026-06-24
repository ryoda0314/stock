import type { OHLCVData } from "@/lib/types/stock";
import type { IndicatorData, BollingerData } from "@/lib/types/chart";

export function calculateSMA(data: OHLCVData[], period: number): IndicatorData[] {
  const result: IndicatorData[] = [];
  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) {
      sum += data[j].close;
    }
    result.push({ time: data[i].time, value: Number((sum / period).toFixed(2)) });
  }
  return result;
}

export function calculateEMA(data: OHLCVData[], period: number): IndicatorData[] {
  const result: IndicatorData[] = [];
  const multiplier = 2 / (period + 1);

  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += data[i].close;
  }
  let ema = sum / period;
  result.push({ time: data[period - 1].time, value: Number(ema.toFixed(2)) });

  for (let i = period; i < data.length; i++) {
    ema = (data[i].close - ema) * multiplier + ema;
    result.push({ time: data[i].time, value: Number(ema.toFixed(2)) });
  }
  return result;
}

export function calculateRSI(data: OHLCVData[], period: number = 14): IndicatorData[] {
  const result: IndicatorData[] = [];
  const gains: number[] = [];
  const losses: number[] = [];

  for (let i = 1; i < data.length; i++) {
    const diff = data[i].close - data[i - 1].close;
    gains.push(diff > 0 ? diff : 0);
    losses.push(diff < 0 ? -diff : 0);
  }

  let avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
  let avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;

  const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  result.push({
    time: data[period].time,
    value: Number((100 - 100 / (1 + rs)).toFixed(2)),
  });

  for (let i = period; i < gains.length; i++) {
    avgGain = (avgGain * (period - 1) + gains[i]) / period;
    avgLoss = (avgLoss * (period - 1) + losses[i]) / period;
    const rsi = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
    result.push({
      time: data[i + 1].time,
      value: Number(rsi.toFixed(2)),
    });
  }
  return result;
}

export function calculateMACD(
  data: OHLCVData[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): IndicatorData[] {
  const fastEMA = calculateEMA(data, fastPeriod);
  const slowEMA = calculateEMA(data, slowPeriod);

  const macdLine: IndicatorData[] = [];
  const slowStart = slowPeriod - fastPeriod;

  for (let i = 0; i < slowEMA.length; i++) {
    const fastVal = fastEMA[i + slowStart];
    if (!fastVal) continue;
    macdLine.push({
      time: slowEMA[i].time,
      value: Number((fastVal.value - slowEMA[i].value).toFixed(4)),
    });
  }

  const signalMultiplier = 2 / (signalPeriod + 1);
  let signalEma =
    macdLine.slice(0, signalPeriod).reduce((a, b) => a + b.value, 0) /
    signalPeriod;

  const result: IndicatorData[] = [];
  for (let i = signalPeriod - 1; i < macdLine.length; i++) {
    if (i === signalPeriod - 1) {
      result.push({
        time: macdLine[i].time,
        value: macdLine[i].value,
        signal: Number(signalEma.toFixed(4)),
        histogram: Number((macdLine[i].value - signalEma).toFixed(4)),
      });
    } else {
      signalEma =
        (macdLine[i].value - signalEma) * signalMultiplier + signalEma;
      result.push({
        time: macdLine[i].time,
        value: macdLine[i].value,
        signal: Number(signalEma.toFixed(4)),
        histogram: Number((macdLine[i].value - signalEma).toFixed(4)),
      });
    }
  }
  return result;
}

export function calculateBollingerBands(
  data: OHLCVData[],
  period: number = 20,
  stdDevMultiplier: number = 2
): BollingerData[] {
  const result: BollingerData[] = [];

  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) {
      sum += data[j].close;
    }
    const mean = sum / period;

    let variance = 0;
    for (let j = i - period + 1; j <= i; j++) {
      variance += (data[j].close - mean) ** 2;
    }
    const stdDev = Math.sqrt(variance / period);

    result.push({
      time: data[i].time,
      upper: Number((mean + stdDevMultiplier * stdDev).toFixed(2)),
      middle: Number(mean.toFixed(2)),
      lower: Number((mean - stdDevMultiplier * stdDev).toFixed(2)),
    });
  }
  return result;
}
