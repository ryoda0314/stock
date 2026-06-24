/** SVG illustrations for glossary terms */

const colors = {
  bull: "var(--color-chart-bull, #22c55e)",
  bear: "var(--color-chart-bear, #ef4444)",
  line1: "var(--color-chart-line1, #3b82f6)",
  line2: "var(--color-chart-line2, #f97316)",
  muted: "var(--color-muted-foreground, #6b7280)",
  text: "currentColor",
  bg: "var(--color-muted, #f3f4f6)",
};

function Label({ x, y, children, anchor = "middle", size = 11 }: {
  x: number; y: number; children: string; anchor?: "start" | "middle" | "end"; size?: number;
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} fill={colors.text} fontSize={size} fontFamily="inherit">
      {children}
    </text>
  );
}

function Candle({ x, high, low, open, close, width = 32 }: {
  x: number; high: number; low: number; open: number; close: number; width?: number;
}) {
  const isBull = close < open; // SVG y is inverted: smaller y = higher price
  const color = isBull ? colors.bull : colors.bear;
  const bodyTop = Math.min(open, close);
  const bodyBottom = Math.max(open, close);
  const bodyHeight = Math.max(bodyBottom - bodyTop, 2);

  return (
    <g>
      {/* Upper wick */}
      <line x1={x} y1={high} x2={x} y2={bodyTop} stroke={color} strokeWidth={2} />
      {/* Body */}
      <rect
        x={x - width / 2} y={bodyTop} width={width} height={bodyHeight}
        fill={isBull ? color : color} stroke={color} strokeWidth={1.5}
        rx={2}
      />
      {/* Lower wick */}
      <line x1={x} y1={bodyBottom} x2={x} y2={low} stroke={color} strokeWidth={2} />
    </g>
  );
}

/** ローソク足 - Anatomy of a candlestick */
export function CandlestickAnatomy() {
  return (
    <svg viewBox="0 0 480 260" className="w-full max-w-md mx-auto" role="img" aria-label="ローソク足の構造">
      {/* Bull candle */}
      <Candle x={130} high={30} low={210} open={160} close={70} width={44} />
      {/* Labels for bull */}
      <Label x={130} y={250}>陽線（上昇）</Label>

      {/* Annotation lines - bull */}
      <line x1={155} y1={30} x2={210} y2={30} stroke={colors.muted} strokeWidth={1} strokeDasharray="3,2" />
      <Label x={218} y={34} anchor="start">高値</Label>

      <line x1={155} y1={70} x2={210} y2={70} stroke={colors.muted} strokeWidth={1} strokeDasharray="3,2" />
      <Label x={218} y={74} anchor="start">終値</Label>

      <line x1={155} y1={160} x2={210} y2={160} stroke={colors.muted} strokeWidth={1} strokeDasharray="3,2" />
      <Label x={218} y={164} anchor="start">始値</Label>

      <line x1={155} y1={210} x2={210} y2={210} stroke={colors.muted} strokeWidth={1} strokeDasharray="3,2" />
      <Label x={218} y={214} anchor="start">安値</Label>

      {/* Bracket for 実体 */}
      <path d="M 96 72 L 88 72 L 88 158 L 96 158" fill="none" stroke={colors.muted} strokeWidth={1.2} />
      <Label x={78} y={120} anchor="end" size={10}>実体</Label>

      {/* Bracket for 上ヒゲ */}
      <path d="M 96 32 L 88 32 L 88 68 L 96 68" fill="none" stroke={colors.muted} strokeWidth={1.2} />
      <Label x={78} y={54} anchor="end" size={10}>上ヒゲ</Label>

      {/* Bracket for 下ヒゲ */}
      <path d="M 96 162 L 88 162 L 88 208 L 96 208" fill="none" stroke={colors.muted} strokeWidth={1.2} />
      <Label x={78} y={190} anchor="end" size={10}>下ヒゲ</Label>

      {/* Bear candle */}
      <Candle x={370} high={30} low={210} open={70} close={160} width={44} />
      <Label x={370} y={250}>陰線（下落）</Label>

      {/* Annotation lines - bear */}
      <line x1={395} y1={70} x2={440} y2={70} stroke={colors.muted} strokeWidth={1} strokeDasharray="3,2" />
      <Label x={448} y={74} anchor="start" size={10}>始値</Label>

      <line x1={395} y1={160} x2={440} y2={160} stroke={colors.muted} strokeWidth={1} strokeDasharray="3,2" />
      <Label x={448} y={164} anchor="start" size={10}>終値</Label>
    </svg>
  );
}

/** 陽線パターン */
export function BullishPatterns() {
  return (
    <svg viewBox="0 0 420 220" className="w-full max-w-sm mx-auto" role="img" aria-label="陽線のパターン">
      {/* 大陽線 */}
      <Candle x={70} high={30} low={190} open={170} close={50} width={36} />
      <Label x={70} y={210}>大陽線</Label>

      {/* 小陽線 */}
      <Candle x={210} high={60} low={170} open={130} close={100} width={36} />
      <Label x={210} y={210}>小陽線</Label>

      {/* 下ヒゲ陽線 */}
      <Candle x={350} high={50} low={190} open={100} close={70} width={36} />
      <Label x={350} y={210}>下ヒゲ陽線</Label>
    </svg>
  );
}

/** 陰線パターン */
export function BearishPatterns() {
  return (
    <svg viewBox="0 0 420 220" className="w-full max-w-sm mx-auto" role="img" aria-label="陰線のパターン">
      {/* 大陰線 */}
      <Candle x={70} high={30} low={190} open={50} close={170} width={36} />
      <Label x={70} y={210}>大陰線</Label>

      {/* 小陰線 */}
      <Candle x={210} high={60} low={170} open={100} close={130} width={36} />
      <Label x={210} y={210}>小陰線</Label>

      {/* 上ヒゲ陰線 */}
      <Candle x={350} high={30} low={170} open={80} close={130} width={36} />
      <Label x={350} y={210}>上ヒゲ陰線</Label>
    </svg>
  );
}

/** 十字線 */
export function DojiPattern() {
  return (
    <svg viewBox="0 0 360 220" className="w-full max-w-xs mx-auto" role="img" aria-label="十字線パターン">
      {/* Standard doji */}
      <line x1={80} y1={30} x2={80} y2={190} stroke={colors.muted} strokeWidth={2} />
      <rect x={60} y={108} width={40} height={4} fill={colors.text} rx={1} />
      <Label x={80} y={210}>十字線</Label>

      {/* Dragonfly doji */}
      <line x1={180} y1={70} x2={180} y2={190} stroke={colors.muted} strokeWidth={2} />
      <rect x={160} y={68} width={40} height={4} fill={colors.text} rx={1} />
      <Label x={180} y={210}>トンボ</Label>

      {/* Gravestone doji */}
      <line x1={280} y1={30} x2={280} y2={150} stroke={colors.muted} strokeWidth={2} />
      <rect x={260} y={148} width={40} height={4} fill={colors.text} rx={1} />
      <Label x={280} y={210}>トウバ</Label>
    </svg>
  );
}

/** ゴールデンクロス */
export function GoldenCrossIllustration() {
  const shortMA = "M 20,150 C 60,148 100,140 140,130 C 180,120 200,95 230,70 C 260,50 300,35 340,30";
  const longMA = "M 20,100 C 60,102 100,108 140,112 C 180,110 200,100 230,85 C 260,68 300,55 340,45";

  return (
    <svg viewBox="0 0 360 200" className="w-full max-w-sm mx-auto" role="img" aria-label="ゴールデンクロス">
      {/* Grid */}
      <line x1={20} y1={170} x2={340} y2={170} stroke={colors.muted} strokeWidth={0.5} opacity={0.3} />
      <line x1={20} y1={130} x2={340} y2={130} stroke={colors.muted} strokeWidth={0.5} opacity={0.3} />
      <line x1={20} y1={90} x2={340} y2={90} stroke={colors.muted} strokeWidth={0.5} opacity={0.3} />
      <line x1={20} y1={50} x2={340} y2={50} stroke={colors.muted} strokeWidth={0.5} opacity={0.3} />

      {/* Long MA */}
      <path d={longMA} fill="none" stroke={colors.line2} strokeWidth={2.5} opacity={0.8} />
      {/* Short MA */}
      <path d={shortMA} fill="none" stroke={colors.line1} strokeWidth={2.5} />

      {/* Cross point indicator */}
      <circle cx={170} cy={118} r={6} fill="none" stroke={colors.bull} strokeWidth={2} />
      <circle cx={170} cy={118} r={2.5} fill={colors.bull} />

      {/* Arrow up */}
      <path d="M 170 98 L 170 80 L 164 88 M 170 80 L 176 88" fill="none" stroke={colors.bull} strokeWidth={1.5} />
      <Label x={170} y={75} size={10}>買いシグナル</Label>

      {/* Legend */}
      <line x1={40} y1={190} x2={65} y2={190} stroke={colors.line1} strokeWidth={2.5} />
      <Label x={72} y={194} anchor="start" size={10}>短期MA</Label>
      <line x1={150} y1={190} x2={175} y2={190} stroke={colors.line2} strokeWidth={2.5} opacity={0.8} />
      <Label x={182} y={194} anchor="start" size={10}>長期MA</Label>
    </svg>
  );
}

/** デッドクロス */
export function DeadCrossIllustration() {
  const shortMA = "M 20,40 C 60,45 100,55 140,70 C 180,85 200,110 230,130 C 260,148 300,158 340,160";
  const longMA = "M 20,90 C 60,88 100,90 140,93 C 180,100 200,108 230,120 C 260,134 300,145 340,150";

  return (
    <svg viewBox="0 0 360 200" className="w-full max-w-sm mx-auto" role="img" aria-label="デッドクロス">
      {/* Grid */}
      <line x1={20} y1={170} x2={340} y2={170} stroke={colors.muted} strokeWidth={0.5} opacity={0.3} />
      <line x1={20} y1={130} x2={340} y2={130} stroke={colors.muted} strokeWidth={0.5} opacity={0.3} />
      <line x1={20} y1={90} x2={340} y2={90} stroke={colors.muted} strokeWidth={0.5} opacity={0.3} />
      <line x1={20} y1={50} x2={340} y2={50} stroke={colors.muted} strokeWidth={0.5} opacity={0.3} />

      {/* Long MA */}
      <path d={longMA} fill="none" stroke={colors.line2} strokeWidth={2.5} opacity={0.8} />
      {/* Short MA */}
      <path d={shortMA} fill="none" stroke={colors.line1} strokeWidth={2.5} />

      {/* Cross point */}
      <circle cx={185} cy={103} r={6} fill="none" stroke={colors.bear} strokeWidth={2} />
      <circle cx={185} cy={103} r={2.5} fill={colors.bear} />

      {/* Arrow down */}
      <path d="M 185 118 L 185 136 L 179 128 M 185 136 L 191 128" fill="none" stroke={colors.bear} strokeWidth={1.5} />
      <Label x={185} y={150} size={10}>売りシグナル</Label>

      {/* Legend */}
      <line x1={40} y1={190} x2={65} y2={190} stroke={colors.line1} strokeWidth={2.5} />
      <Label x={72} y={194} anchor="start" size={10}>短期MA</Label>
      <line x1={150} y1={190} x2={175} y2={190} stroke={colors.line2} strokeWidth={2.5} opacity={0.8} />
      <Label x={182} y={194} anchor="start" size={10}>長期MA</Label>
    </svg>
  );
}

/** 移動平均線 */
export function MovingAverageIllustration() {
  // Candlestick-like price movement
  const candles = [
    { x: 30, h: 40, l: 80, o: 70, c: 50 },
    { x: 55, h: 35, l: 75, o: 45, c: 65 },
    { x: 80, h: 30, l: 68, o: 60, c: 38 },
    { x: 105, h: 25, l: 62, o: 32, c: 55 },
    { x: 130, h: 38, l: 78, o: 68, c: 45 },
    { x: 155, h: 32, l: 72, o: 42, c: 62 },
    { x: 180, h: 48, l: 88, o: 78, c: 55 },
    { x: 205, h: 42, l: 90, o: 50, c: 82 },
    { x: 230, h: 55, l: 100, o: 90, c: 60 },
    { x: 255, h: 45, l: 88, o: 55, c: 78 },
    { x: 280, h: 58, l: 95, o: 85, c: 65 },
    { x: 305, h: 50, l: 92, o: 60, c: 82 },
    { x: 330, h: 62, l: 100, o: 92, c: 70 },
  ];

  const shortMA = "M 30,60 C 55,52 80,48 105,50 C 130,55 155,56 180,64 C 205,68 230,74 255,72 C 280,76 305,78 330,82";
  const longMA = "M 30,56 C 55,56 80,56 105,57 C 130,58 155,60 180,62 C 205,65 230,68 255,72 C 280,75 305,78 330,80";

  return (
    <svg viewBox="0 0 360 160" className="w-full max-w-sm mx-auto" role="img" aria-label="移動平均線">
      {/* Candles */}
      {candles.map((c, i) => (
        <Candle key={i} x={c.x} high={c.h} low={c.l} open={c.o} close={c.c} width={16} />
      ))}
      {/* Short MA */}
      <path d={shortMA} fill="none" stroke={colors.line1} strokeWidth={2} />
      {/* Long MA */}
      <path d={longMA} fill="none" stroke={colors.line2} strokeWidth={2} opacity={0.8} />

      {/* Legend */}
      <line x1={40} y1={145} x2={65} y2={145} stroke={colors.line1} strokeWidth={2} />
      <Label x={72} y={149} anchor="start" size={10}>短期（25日）</Label>
      <line x1={190} y1={145} x2={215} y2={145} stroke={colors.line2} strokeWidth={2} opacity={0.8} />
      <Label x={222} y={149} anchor="start" size={10}>長期（75日）</Label>
    </svg>
  );
}

/** サポート・レジスタンス */
export function SupportResistanceIllustration() {
  const pricePath = "M 30,100 L 60,55 L 90,85 L 120,50 L 150,80 L 180,48 L 210,90 L 240,55 L 270,95 L 300,60 L 330,100";

  return (
    <svg viewBox="0 0 360 180" className="w-full max-w-sm mx-auto" role="img" aria-label="サポート・レジスタンスライン">
      {/* Resistance zone */}
      <rect x={20} y={42} width={320} height={12} fill={colors.bear} opacity={0.1} rx={2} />
      <line x1={20} y1={48} x2={340} y2={48} stroke={colors.bear} strokeWidth={1.5} strokeDasharray="6,3" />
      <Label x={345} y={52} anchor="start" size={10}>レジスタンス</Label>

      {/* Support zone */}
      <rect x={20} y={94} width={320} height={12} fill={colors.bull} opacity={0.1} rx={2} />
      <line x1={20} y1={100} x2={340} y2={100} stroke={colors.bull} strokeWidth={1.5} strokeDasharray="6,3" />
      <Label x={345} y={104} anchor="start" size={10}>サポート</Label>

      {/* Price line */}
      <path d={pricePath} fill="none" stroke={colors.text} strokeWidth={2} opacity={0.7} />

      {/* Bounce arrows at support */}
      <circle cx={90} cy={85} r={3} fill={colors.bull} opacity={0.6} />
      <circle cx={210} cy={90} r={3} fill={colors.bull} opacity={0.6} />
      <circle cx={270} cy={95} r={3} fill={colors.bull} opacity={0.6} />

      {/* Rejection arrows at resistance */}
      <circle cx={120} cy={50} r={3} fill={colors.bear} opacity={0.6} />
      <circle cx={180} cy={48} r={3} fill={colors.bear} opacity={0.6} />
      <circle cx={240} cy={55} r={3} fill={colors.bear} opacity={0.6} />

      {/* Price label */}
      <Label x={180} y={145}>株価の動き</Label>
      <Label x={180} y={160} size={10}>サポートで反発、レジスタンスで反落</Label>
    </svg>
  );
}

/** RSI */
export function RSIIllustration() {
  const rsiPath = "M 30,90 C 50,80 70,40 90,25 C 110,18 130,35 150,60 C 170,80 190,110 210,130 C 230,145 250,150 270,135 C 290,115 310,80 330,70";

  return (
    <svg viewBox="0 0 360 200" className="w-full max-w-sm mx-auto" role="img" aria-label="RSI指標">
      {/* Overbought zone */}
      <rect x={20} y={20} width={320} height={30} fill={colors.bear} opacity={0.08} />
      <line x1={20} y1={50} x2={340} y2={50} stroke={colors.bear} strokeWidth={1} strokeDasharray="4,3" />
      <Label x={348} y={37} anchor="start" size={9}>70（買われすぎ）</Label>

      {/* Oversold zone */}
      <rect x={20} y={120} width={320} height={30} fill={colors.bull} opacity={0.08} />
      <line x1={20} y1={120} x2={340} y2={120} stroke={colors.bull} strokeWidth={1} strokeDasharray="4,3" />
      <Label x={348} y={137} anchor="start" size={9}>30（売られすぎ）</Label>

      {/* Center line */}
      <line x1={20} y1={85} x2={340} y2={85} stroke={colors.muted} strokeWidth={0.5} opacity={0.3} />
      <Label x={348} y={89} anchor="start" size={9}>50</Label>

      {/* RSI line */}
      <path d={rsiPath} fill="none" stroke="var(--color-primary, #8b5cf6)" strokeWidth={2.5} />

      {/* Y axis labels */}
      <Label x={14} y={24} anchor="end" size={9}>100</Label>
      <Label x={14} y={154} anchor="end" size={9}>0</Label>

      {/* Signal annotations */}
      <circle cx={90} cy={25} r={4} fill="none" stroke={colors.bear} strokeWidth={1.5} />
      <Label x={90} y={15} size={9}>売り検討</Label>

      <circle cx={230} cy={145} r={4} fill="none" stroke={colors.bull} strokeWidth={1.5} />
      <Label x={230} y={165} size={9}>買い検討</Label>

      <Label x={180} y={190}>RSI</Label>
    </svg>
  );
}

/** MACD */
export function MACDIllustration() {
  // MACD starts below signal (bearish), crosses above at x≈170 (buy),
  // peaks above signal, then crosses back below around x≈255 (sell)
  const macdLine = "M 30,100 C 60,100 90,96 120,86 C 145,74 165,65 185,62 C 210,68 240,82 270,95 C 300,104 325,106 345,102";
  const signalLine = "M 30,97 C 60,92 90,82 120,70 C 150,62 180,64 210,74 C 240,84 270,93 300,98 C 320,100 335,100 345,98";

  // Histogram bars — consistent with curves: negative left of x≈170, positive right
  const histBars = [
    { x: 40, h: -2 }, { x: 55, h: -5 }, { x: 70, h: -9 }, { x: 85, h: -12 },
    { x: 100, h: -14 }, { x: 115, h: -13 }, { x: 130, h: -10 }, { x: 145, h: -6 },
    { x: 160, h: -2 }, { x: 175, h: 2 }, { x: 190, h: 4 }, { x: 205, h: 4 },
    { x: 220, h: 3 }, { x: 235, h: 1 }, { x: 250, h: -1 }, { x: 265, h: -4 },
    { x: 280, h: -6 }, { x: 295, h: -6 }, { x: 310, h: -5 }, { x: 325, h: -3 },
  ];

  return (
    <svg viewBox="0 0 360 180" className="w-full max-w-sm mx-auto" role="img" aria-label="MACD指標">
      {/* Zero line */}
      <line x1={20} y1={100} x2={345} y2={100} stroke={colors.muted} strokeWidth={0.8} opacity={0.4} />

      {/* Histogram */}
      {histBars.map((bar, i) => (
        <rect
          key={i}
          x={bar.x - 5}
          y={bar.h < 0 ? 100 : 100 - bar.h * 3}
          width={10}
          height={Math.abs(bar.h) * 3}
          fill={bar.h >= 0 ? colors.bull : colors.bear}
          opacity={0.3}
          rx={1}
        />
      ))}

      {/* MACD line */}
      <path d={macdLine} fill="none" stroke={colors.line1} strokeWidth={2} />
      {/* Signal line */}
      <path d={signalLine} fill="none" stroke={colors.line2} strokeWidth={2} opacity={0.8} />

      {/* Buy signal: MACD crosses above signal from below at x≈170 */}
      <circle cx={170} cy={65} r={5} fill="none" stroke={colors.bull} strokeWidth={1.5} />
      <Label x={170} y={55} size={9}>買い</Label>

      {/* Legend */}
      <line x1={30} y1={170} x2={55} y2={170} stroke={colors.line1} strokeWidth={2} />
      <Label x={62} y={174} anchor="start" size={10}>MACD</Label>
      <line x1={130} y1={170} x2={155} y2={170} stroke={colors.line2} strokeWidth={2} opacity={0.8} />
      <Label x={162} y={174} anchor="start" size={10}>シグナル</Label>
      <rect x={240} y={166} width={12} height={8} fill={colors.bull} opacity={0.3} rx={1} />
      <Label x={258} y={174} anchor="start" size={10}>ヒストグラム</Label>
    </svg>
  );
}

/** ボリンジャーバンド */
export function BollingerBandsIllustration() {
  const middle = "M 20,85 C 60,80 100,78 140,82 C 180,86 220,92 260,88 C 300,84 330,80 350,82";
  const upper = "M 20,55 C 60,45 100,40 140,50 C 180,58 220,55 260,48 C 300,44 330,42 350,48";
  const lower = "M 20,115 C 60,115 100,116 140,114 C 180,114 220,129 260,128 C 300,124 330,118 350,116";
  const price = "M 20,82 C 40,70 60,55 80,60 C 100,65 120,78 140,90 C 160,100 180,112 200,108 C 220,95 240,75 260,65 C 280,58 300,55 320,62 C 340,72 350,78 355,80";

  return (
    <svg viewBox="0 0 380 180" className="w-full max-w-sm mx-auto" role="img" aria-label="ボリンジャーバンド">
      {/* Band fill */}
      <path d={`${upper} L 350,116 C 330,118 300,124 260,128 C 220,129 180,114 140,114 C 100,116 60,115 20,115 Z`}
        fill="var(--color-primary, #8b5cf6)" opacity={0.06} />

      {/* Upper band */}
      <path d={upper} fill="none" stroke="var(--color-primary, #8b5cf6)" strokeWidth={1.5} opacity={0.5} />
      <Label x={360} y={52} anchor="start" size={9}>+2σ</Label>

      {/* Middle (SMA) */}
      <path d={middle} fill="none" stroke="var(--color-primary, #8b5cf6)" strokeWidth={1.5} strokeDasharray="4,3" opacity={0.5} />
      <Label x={360} y={86} anchor="start" size={9}>SMA</Label>

      {/* Lower band */}
      <path d={lower} fill="none" stroke="var(--color-primary, #8b5cf6)" strokeWidth={1.5} opacity={0.5} />
      <Label x={360} y={120} anchor="start" size={9}>-2σ</Label>

      {/* Price */}
      <path d={price} fill="none" stroke={colors.text} strokeWidth={2} opacity={0.7} />

      {/* Touch points */}
      <circle cx={60} cy={55} r={4} fill="none" stroke={colors.bear} strokeWidth={1.5} />
      <circle cx={190} cy={112} r={4} fill="none" stroke={colors.bull} strokeWidth={1.5} />

      <Label x={190} y={165} size={10}>約95%の確率で±2σの範囲内に収まる</Label>
    </svg>
  );
}

/** リスクリワード比 */
export function RiskRewardIllustration() {
  return (
    <svg viewBox="0 0 360 200" className="w-full max-w-sm mx-auto" role="img" aria-label="リスクリワード比">
      {/* Entry line */}
      <line x1={40} y1={120} x2={320} y2={120} stroke={colors.muted} strokeWidth={1} strokeDasharray="4,3" />
      <Label x={325} y={124} anchor="start" size={10}>エントリー 1,000円</Label>

      {/* Take profit */}
      <rect x={40} y={40} width={180} height={80} fill={colors.bull} opacity={0.08} rx={4} />
      <line x1={40} y1={40} x2={320} y2={40} stroke={colors.bull} strokeWidth={1.5} strokeDasharray="4,3" />
      <Label x={325} y={44} anchor="start" size={10}>利確 1,100円</Label>

      {/* Stop loss */}
      <rect x={40} y={120} width={180} height={40} fill={colors.bear} opacity={0.08} rx={4} />
      <line x1={40} y1={160} x2={320} y2={160} stroke={colors.bear} strokeWidth={1.5} strokeDasharray="4,3" />
      <Label x={325} y={164} anchor="start" size={10}>損切り 950円</Label>

      {/* Reward bracket */}
      <path d="M 230 42 L 238 42 L 238 118 L 230 118" fill="none" stroke={colors.bull} strokeWidth={1.5} />
      <Label x={245} y={76} anchor="start" size={11}>+100円</Label>
      <Label x={245} y={90} anchor="start" size={10}>（リワード）</Label>

      {/* Risk bracket */}
      <path d="M 230 122 L 238 122 L 238 158 L 230 158" fill="none" stroke={colors.bear} strokeWidth={1.5} />
      <Label x={245} y={143} anchor="start" size={11}>-50円</Label>
      <Label x={245} y={155} anchor="start" size={10}>（リスク）</Label>

      {/* Price path */}
      <path d="M 50,120 L 80,130 L 100,155 L 120,140 L 140,120 L 160,90 L 180,60 L 200,45 L 215,42"
        fill="none" stroke={colors.text} strokeWidth={2} opacity={0.6} />
      <circle cx={50} cy={120} r={4} fill={colors.line1} />

      {/* Result label */}
      <Label x={130} y={190}>リスクリワード比 1:2</Label>
    </svg>
  );
}

/** ポジションサイジング */
export function PositionSizingIllustration() {
  const totalWidth = 280;
  const riskPercent = 0.02;
  const riskWidth = totalWidth * riskPercent;

  return (
    <svg viewBox="0 0 360 160" className="w-full max-w-sm mx-auto" role="img" aria-label="ポジションサイジング（2%ルール）">
      {/* Total capital bar */}
      <rect x={40} y={30} width={totalWidth} height={40} fill={colors.bg} stroke={colors.muted} strokeWidth={1} rx={6} />
      <Label x={180} y={55}>総資金 100万円</Label>

      {/* Risk portion */}
      <rect x={40} y={30} width={riskWidth * 15} height={40} fill={colors.bear} opacity={0.3} rx={6} />

      {/* Arrow pointing to risk portion */}
      <line x1={40 + riskWidth * 7.5} y1={78} x2={40 + riskWidth * 7.5} y2={95} stroke={colors.bear} strokeWidth={1.5} />
      <polygon points={`${40 + riskWidth * 7.5 - 4},92 ${40 + riskWidth * 7.5 + 4},92 ${40 + riskWidth * 7.5},99`} fill={colors.bear} />

      {/* Risk amount box */}
      <rect x={20} y={100} width={120} height={36} fill={colors.bear} opacity={0.1} stroke={colors.bear} strokeWidth={1} rx={4} />
      <Label x={80} y={118} size={10}>1回の最大損失</Label>
      <Label x={80} y={132} size={12}>2万円（2%）</Label>

      {/* Calculation */}
      <Label x={240} y={115} size={10}>損切り幅100円の場合</Label>
      <Label x={240} y={132} size={12}>→ 200株まで</Label>

      {/* 10 consecutive loss illustration */}
      <Label x={180} y={155} size={9}>10連敗しても約18%の損失で済む</Label>
    </svg>
  );
}

/** 損切り */
export function StopLossIllustration() {
  return (
    <svg viewBox="0 0 360 180" className="w-full max-w-sm mx-auto" role="img" aria-label="損切りの例">
      {/* Entry */}
      <line x1={40} y1={60} x2={320} y2={60} stroke={colors.muted} strokeWidth={1} strokeDasharray="4,3" />
      <Label x={325} y={64} anchor="start" size={10}>購入 1,000円</Label>

      {/* Stop loss levels */}
      <rect x={40} y={60} width={200} height={30} fill={colors.bear} opacity={0.06} rx={3} />
      <line x1={40} y1={90} x2={320} y2={90} stroke={colors.bear} strokeWidth={1} strokeDasharray="4,3" opacity={0.6} />
      <Label x={325} y={94} anchor="start" size={10}>-5%  950円</Label>

      <rect x={40} y={90} width={200} height={30} fill={colors.bear} opacity={0.1} rx={3} />
      <line x1={40} y1={120} x2={320} y2={120} stroke={colors.bear} strokeWidth={1.2} strokeDasharray="4,3" />
      <Label x={325} y={124} anchor="start" size={10}>-10%  900円</Label>

      {/* Bad scenario without stop loss */}
      <path d="M 50,60 L 80,65 L 110,80 L 140,100 L 160,120 L 180,145 L 200,155 L 220,160"
        fill="none" stroke={colors.bear} strokeWidth={2} opacity={0.5} strokeDasharray="4,2" />
      <Label x={228} y={164} anchor="start" size={9}>損切りしない場合</Label>

      {/* Good scenario with stop loss */}
      <path d="M 50,60 L 80,65 L 110,80 L 130,90"
        fill="none" stroke={colors.text} strokeWidth={2} opacity={0.7} />
      <circle cx={130} cy={90} r={5} fill="none" stroke={colors.bear} strokeWidth={2} />
      <text x={138} y={86} fill={colors.bear} fontSize={14} fontFamily="inherit">&#x2716;</text>
      <Label x={155} y={86} anchor="start" size={9}>ここで損切り</Label>
      <Label x={155} y={99} anchor="start" size={9}>（-5%で撤退）</Label>

      <Label x={180} y={175} size={9}>損小利大 ＝ 投資の基本原則</Label>
    </svg>
  );
}

/** Slug to illustration mapping */
export function getGlossaryIllustration(slug: string): React.ReactNode | null {
  switch (slug) {
    case "candlestick":
      return <CandlestickAnatomy />;
    case "yousen":
      return <BullishPatterns />;
    case "insen":
      return <BearishPatterns />;
    case "juujisen":
      return <DojiPattern />;
    case "golden-cross":
      return <GoldenCrossIllustration />;
    case "dead-cross":
      return <DeadCrossIllustration />;
    case "moving-average":
      return <MovingAverageIllustration />;
    case "support-resistance":
      return <SupportResistanceIllustration />;
    case "rsi":
      return <RSIIllustration />;
    case "macd":
      return <MACDIllustration />;
    case "bollinger-bands":
      return <BollingerBandsIllustration />;
    case "risk-reward":
      return <RiskRewardIllustration />;
    case "position-sizing":
      return <PositionSizingIllustration />;
    case "stop-loss":
      return <StopLossIllustration />;
    default:
      return null;
  }
}
