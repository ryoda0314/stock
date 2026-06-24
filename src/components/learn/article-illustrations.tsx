/**
 * Maps article sections to glossary illustrations for visual enrichment.
 * Key: article slug → section heading (partial match) → illustration component(s)
 */
import {
  CandlestickAnatomy,
  MovingAverageIllustration,
  GoldenCrossIllustration,
  DeadCrossIllustration,
  RSIIllustration,
  MACDIllustration,
  BollingerBandsIllustration,
  StopLossIllustration,
  PositionSizingIllustration,
  RiskRewardIllustration,
  SupportResistanceIllustration,
  BullishPatterns,
  BearishPatterns,
} from "./glossary-illustrations";

type IllustrationEntry = {
  /** Partial match against the section heading */
  match: string;
  illustrations: { label: string; node: React.ReactNode }[];
};

const articleIllustrations: Record<string, IllustrationEntry[]> = {
  "technical-analysis-intro": [
    {
      match: "ローソク足",
      illustrations: [
        { label: "ローソク足の構造", node: <CandlestickAnatomy /> },
      ],
    },
    {
      match: "移動平均線",
      illustrations: [
        { label: "移動平均線", node: <MovingAverageIllustration /> },
        { label: "ゴールデンクロス", node: <GoldenCrossIllustration /> },
        { label: "デッドクロス", node: <DeadCrossIllustration /> },
      ],
    },
    {
      match: "RSI",
      illustrations: [{ label: "RSI", node: <RSIIllustration /> }],
    },
    {
      match: "MACD",
      illustrations: [{ label: "MACD", node: <MACDIllustration /> }],
    },
  ],
  "risk-management-basics": [
    {
      match: "損切り",
      illustrations: [
        { label: "ストップロス", node: <StopLossIllustration /> },
      ],
    },
    {
      match: "ポジションサイジング",
      illustrations: [
        { label: "ポジションサイジング", node: <PositionSizingIllustration /> },
      ],
    },
    {
      match: "リスクリワード",
      illustrations: [
        { label: "リスクリワード比", node: <RiskRewardIllustration /> },
      ],
    },
  ],
  "swing-trade-strategy": [
    {
      match: "基本戦略",
      illustrations: [
        { label: "移動平均線", node: <MovingAverageIllustration /> },
        { label: "サポート＆レジスタンス", node: <SupportResistanceIllustration /> },
      ],
    },
  ],
  "chart-patterns-intro": [
    {
      match: "反転パターン",
      illustrations: [
        { label: "強気パターン", node: <BullishPatterns /> },
        { label: "弱気パターン", node: <BearishPatterns /> },
      ],
    },
    {
      match: "ブレイクアウト",
      illustrations: [
        { label: "サポート＆レジスタンス", node: <SupportResistanceIllustration /> },
      ],
    },
  ],
  "ichimoku-guide": [
    {
      match: "5つの線",
      illustrations: [
        { label: "ボリンジャーバンド（参考）", node: <BollingerBandsIllustration /> },
      ],
    },
  ],
};

export function getArticleSectionIllustrations(
  articleSlug: string,
  sectionHeading: string
): { label: string; node: React.ReactNode }[] | null {
  const entries = articleIllustrations[articleSlug];
  if (!entries) return null;

  for (const entry of entries) {
    if (sectionHeading.includes(entry.match)) {
      return entry.illustrations;
    }
  }
  return null;
}
