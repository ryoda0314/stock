/** SVG illustrations for day trading learning page */

const colors = {
  bull: "var(--color-chart-bull, #22c55e)",
  bear: "var(--color-chart-bear, #ef4444)",
  line1: "var(--color-chart-line1, #3b82f6)",
  line2: "var(--color-chart-line2, #f97316)",
  muted: "var(--color-muted-foreground, #6b7280)",
  text: "currentColor",
  bg: "var(--color-muted, #f3f4f6)",
  primary: "var(--color-primary, #3b82f6)",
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

/** 取引スタイル比較 */
export function TradingStyleComparison() {
  const styles = [
    { label: "スキャルピング", duration: "数秒〜数分", width: 30, x: 50, color: colors.bear },
    { label: "デイトレード", duration: "数分〜数時間", width: 80, x: 50, color: colors.primary },
    { label: "スイングトレード", duration: "数日〜数週間", width: 160, x: 50, color: colors.line2 },
    { label: "中長期投資", duration: "数ヶ月〜数年", width: 280, x: 50, color: colors.bull },
  ];

  return (
    <svg viewBox="0 0 420 200" className="w-full max-w-lg mx-auto" role="img" aria-label="取引スタイル比較">
      <Label x={210} y={18} size={12}>保有期間の比較</Label>
      {styles.map((s, i) => {
        const y = 35 + i * 42;
        return (
          <g key={i}>
            <rect x={s.x} y={y} width={s.width} height={24} fill={s.color} opacity={0.25} rx={4} />
            <rect x={s.x} y={y} width={s.width} height={24} fill="none" stroke={s.color} strokeWidth={1.5} rx={4} />
            <Label x={s.x + s.width + 8} y={y + 12} anchor="start" size={10}>{s.duration}</Label>
            <Label x={42} y={y + 16} anchor="end" size={10}>{s.label}</Label>
          </g>
        );
      })}
      {/* Highlight day trading */}
      <path d="M 38 72 L 28 72 L 28 100 L 38 100" fill="none" stroke={colors.primary} strokeWidth={2} />
      <Label x={16} y={90} anchor="end" size={14}>*</Label>
    </svg>
  );
}

/** 東証の取引時間タイムライン */
export function TradingSessionTimeline() {
  const totalWidth = 360;
  const startX = 30;

  // Time scale: 8:00 - 16:00 (8 hours = 480 min)
  const minuteToX = (hour: number, min: number = 0) =>
    startX + ((hour - 8) * 60 + min) / 480 * totalWidth;

  return (
    <svg viewBox="0 0 420 220" className="w-full max-w-lg mx-auto" role="img" aria-label="東証の取引時間">
      {/* Timeline axis */}
      <line x1={startX} y1={100} x2={startX + totalWidth} y2={100} stroke={colors.muted} strokeWidth={1} />

      {/* Pre-market zone */}
      <rect x={minuteToX(8)} y={70} width={minuteToX(9) - minuteToX(8)} height={60}
        fill={colors.muted} opacity={0.15} rx={4} />
      <Label x={(minuteToX(8) + minuteToX(9)) / 2} y={62} size={9}>プレマーケット</Label>

      {/* Morning session 9:00 - 11:30 */}
      <rect x={minuteToX(9)} y={70} width={minuteToX(11, 30) - minuteToX(9)} height={60}
        fill={colors.primary} opacity={0.15} rx={4} />
      <rect x={minuteToX(9)} y={70} width={minuteToX(11, 30) - minuteToX(9)} height={60}
        fill="none" stroke={colors.primary} strokeWidth={1.5} rx={4} />
      <Label x={(minuteToX(9) + minuteToX(11, 30)) / 2} y={95} size={12}>前場</Label>
      <Label x={(minuteToX(9) + minuteToX(11, 30)) / 2} y={110} size={10}>9:00 - 11:30</Label>

      {/* Lunch break 11:30 - 12:30 */}
      <rect x={minuteToX(11, 30)} y={70} width={minuteToX(12, 30) - minuteToX(11, 30)} height={60}
        fill={colors.muted} opacity={0.1} rx={0} />
      <Label x={(minuteToX(11, 30) + minuteToX(12, 30)) / 2} y={95} size={9}>昼休み</Label>

      {/* Afternoon session 12:30 - 15:30 */}
      <rect x={minuteToX(12, 30)} y={70} width={minuteToX(15, 30) - minuteToX(12, 30)} height={60}
        fill={colors.line2} opacity={0.15} rx={4} />
      <rect x={minuteToX(12, 30)} y={70} width={minuteToX(15, 30) - minuteToX(12, 30)} height={60}
        fill="none" stroke={colors.line2} strokeWidth={1.5} rx={4} />
      <Label x={(minuteToX(12, 30) + minuteToX(15, 30)) / 2} y={95} size={12}>後場</Label>
      <Label x={(minuteToX(12, 30) + minuteToX(15, 30)) / 2} y={110} size={10}>12:30 - 15:30</Label>

      {/* Key time markers */}
      {[
        { h: 9, m: 0, label: "寄り付き", desc: "最も値動き活発", y: 45, color: colors.bear },
        { h: 11, m: 30, label: "前引け", desc: "", y: 150, color: colors.muted },
        { h: 12, m: 30, label: "後場寄り", desc: "", y: 150, color: colors.muted },
        { h: 14, m: 30, label: "大引け前", desc: "手仕舞い注文増加", y: 45, color: colors.line2 },
        { h: 15, m: 30, label: "大引け", desc: "", y: 150, color: colors.muted },
      ].map((marker, i) => {
        const x = minuteToX(marker.h, marker.m);
        return (
          <g key={i}>
            <line x1={x} y1={70} x2={x} y2={130} stroke={marker.color} strokeWidth={1} strokeDasharray="3,2" />
            <circle cx={x} cy={100} r={3} fill={marker.color} />
            <Label x={x} y={marker.y} size={9}>{marker.label}</Label>
            {marker.desc && <Label x={x} y={marker.y + 12} size={8}>{marker.desc}</Label>}
          </g>
        );
      })}

      {/* Volume curve hint */}
      <path d="M 108,170 C 120,155 140,165 155,170 C 170,172 185,172 200,172 C 215,172 240,168 270,160 C 300,155 320,158 345,170"
        fill="none" stroke={colors.muted} strokeWidth={1.5} strokeDasharray="4,2" opacity={0.6} />
      <Label x={210} y={190} size={9}>出来高イメージ（寄り付きと大引け前が多い）</Label>

      {/* 2024 update note */}
      <Label x={210} y={212} size={8}>※ 2024年11月より取引時間が15:30まで延長</Label>
    </svg>
  );
}

/** 板情報（オーダーブック）のイメージ */
export function OrderBookIllustration() {
  const asks = [
    { price: "1,005", qty: "200", bar: 40 },
    { price: "1,004", qty: "500", bar: 100 },
    { price: "1,003", qty: "1,200", bar: 180 },
    { price: "1,002", qty: "800", bar: 130 },
    { price: "1,001", qty: "3,500", bar: 260 },
  ];
  const bids = [
    { price: "1,000", qty: "2,800", bar: 220 },
    { price: "999", qty: "600", bar: 100 },
    { price: "998", qty: "1,500", bar: 190 },
    { price: "997", qty: "400", bar: 70 },
    { price: "996", qty: "300", bar: 50 },
  ];

  const rowH = 22;
  const startY = 30;

  return (
    <svg viewBox="0 0 420 310" className="w-full max-w-md mx-auto" role="img" aria-label="板情報">
      <Label x={210} y={18} size={12}>板情報（オーダーブック）</Label>

      {/* Headers */}
      <Label x={80} y={startY} size={10}>売数量</Label>
      <Label x={210} y={startY} size={10}>価格</Label>
      <Label x={340} y={startY} size={10}>買数量</Label>

      {/* Divider */}
      <line x1={30} y1={startY + 6} x2={390} y2={startY + 6} stroke={colors.muted} strokeWidth={0.5} />

      {/* Ask side (sell orders) */}
      {asks.map((ask, i) => {
        const y = startY + 20 + i * rowH;
        return (
          <g key={`ask-${i}`}>
            <rect x={160 - ask.bar} y={y - 8} width={ask.bar} height={16}
              fill={colors.bear} opacity={0.15} rx={2} />
            <Label x={80} y={y + 4} size={10}>{ask.qty}</Label>
            <Label x={210} y={y + 4} size={10}>{ask.price}</Label>
          </g>
        );
      })}

      {/* Spread indicator */}
      <line x1={140} y1={startY + 20 + 4.5 * rowH} x2={280} y2={startY + 20 + 4.5 * rowH}
        stroke={colors.primary} strokeWidth={1.5} opacity={0.6} />
      <Label x={210} y={startY + 20 + 4.5 * rowH + 12} size={9}>スプレッド 1円</Label>

      {/* Bid side (buy orders) */}
      {bids.map((bid, i) => {
        const y = startY + 20 + (i + 5) * rowH + 10;
        return (
          <g key={`bid-${i}`}>
            <rect x={260} y={y - 8} width={bid.bar} height={16}
              fill={colors.bull} opacity={0.15} rx={2} />
            <Label x={210} y={y + 4} size={10}>{bid.price}</Label>
            <Label x={340} y={y + 4} size={10}>{bid.qty}</Label>
          </g>
        );
      })}

      {/* Annotations */}
      <path d="M 395 52 L 395 140" fill="none" stroke={colors.bear} strokeWidth={1} />
      <Label x={400} y={96} anchor="start" size={9}>売り</Label>
      <path d="M 395 168 L 395 268" fill="none" stroke={colors.bull} strokeWidth={1} />
      <Label x={400} y={218} anchor="start" size={9}>買い</Label>

      {/* Thick wall annotation */}
      <line x1={20} y1={startY + 20 + 4 * rowH - 4} x2={20} y2={startY + 20 + 4 * rowH + 8}
        stroke={colors.bear} strokeWidth={3} />
      <Label x={10} y={startY + 20 + 4 * rowH + 22} anchor="start" size={8}>厚い売り板</Label>
      <Label x={10} y={startY + 20 + 4 * rowH + 32} anchor="start" size={8}>= 上値が重い</Label>
    </svg>
  );
}

/** 分足チャートイメージ（5分足） */
export function MinuteCandleChart() {
  // Simulated 5-minute candle data
  const candles = [
    { o: 100, h: 92, l: 108, c: 95 },
    { o: 95, h: 88, l: 98, c: 90 },
    { o: 90, h: 85, l: 96, c: 93 },
    { o: 93, h: 90, l: 102, c: 98 },
    { o: 98, h: 92, l: 105, c: 102 },
    { o: 102, h: 95, l: 108, c: 96 },
    { o: 96, h: 88, l: 100, c: 90 },
    { o: 90, h: 82, l: 95, c: 85 },
    { o: 85, h: 80, l: 92, c: 88 },
    { o: 88, h: 78, l: 92, c: 80 },
    { o: 80, h: 75, l: 88, c: 82 },
    { o: 82, h: 72, l: 85, c: 75 },
    { o: 75, h: 70, l: 82, c: 78 },
    { o: 78, h: 68, l: 82, c: 72 },
    { o: 72, h: 68, l: 80, c: 76 },
    { o: 76, h: 65, l: 80, c: 68 },
  ];

  const candleWidth = 14;
  const gap = 6;
  const startX = 35;

  // Volume bars
  const volumes = [120, 180, 90, 150, 200, 160, 250, 300, 140, 110, 170, 220, 130, 100, 90, 80];
  const maxVol = Math.max(...volumes);

  return (
    <svg viewBox="0 0 400 240" className="w-full max-w-lg mx-auto" role="img" aria-label="5分足チャート">
      <Label x={200} y={16} size={12}>5分足チャート例</Label>

      {/* Price area */}
      {candles.map((c, i) => {
        const x = startX + i * (candleWidth + gap);
        const isBull = c.c < c.o; // lower y = higher price
        const color = isBull ? colors.bull : colors.bear;
        const bodyTop = Math.min(c.o, c.c);
        const bodyBottom = Math.max(c.o, c.c);

        return (
          <g key={i}>
            <line x1={x + candleWidth / 2} y1={c.h + 20} x2={x + candleWidth / 2} y2={c.l + 20}
              stroke={color} strokeWidth={1.5} />
            <rect x={x} y={bodyTop + 20} width={candleWidth} height={Math.max(bodyBottom - bodyTop, 2)}
              fill={color} rx={1} />
          </g>
        );
      })}

      {/* Volume area */}
      <line x1={startX - 5} y1={165} x2={startX + candles.length * (candleWidth + gap)} y2={165}
        stroke={colors.muted} strokeWidth={0.5} opacity={0.3} />
      {volumes.map((v, i) => {
        const x = startX + i * (candleWidth + gap);
        const h = (v / maxVol) * 45;
        const isBull = candles[i].c < candles[i].o;
        return (
          <rect key={i} x={x} y={210 - h} width={candleWidth} height={h}
            fill={isBull ? colors.bull : colors.bear} opacity={0.3} rx={1} />
        );
      })}

      {/* Labels */}
      <Label x={startX} y={228} anchor="start" size={8}>9:00</Label>
      <Label x={startX + 8 * (candleWidth + gap)} y={228} anchor="middle" size={8}>9:40</Label>
      <Label x={startX + 15 * (candleWidth + gap)} y={228} anchor="end" size={8}>10:15</Label>

      {/* Annotation: high volume = important */}
      <line x1={startX + 7 * (candleWidth + gap) + candleWidth / 2} y1={162}
        x2={startX + 7 * (candleWidth + gap) + candleWidth / 2} y2={155}
        stroke={colors.primary} strokeWidth={1} />
      <Label x={startX + 7 * (candleWidth + gap) + candleWidth / 2} y={152} size={8}>大陰線+大出来高</Label>
      <Label x={startX + 7 * (candleWidth + gap) + candleWidth / 2} y={143} size={8}>= 強い売りサイン</Label>
    </svg>
  );
}

/** ブレイクアウト戦略 */
export function BreakoutStrategy() {
  return (
    <svg viewBox="0 0 400 200" className="w-full max-w-lg mx-auto" role="img" aria-label="ブレイクアウト戦略">
      {/* Resistance line */}
      <line x1={30} y1={60} x2={280} y2={60} stroke={colors.bear} strokeWidth={1.5} strokeDasharray="6,3" />
      <Label x={290} y={64} anchor="start" size={9}>レジスタンス</Label>

      {/* Price consolidation */}
      <path d="M 40,120 L 60,80 L 80,100 L 100,70 L 120,95 L 140,65 L 160,90 L 180,63 L 200,85 L 220,62"
        fill="none" stroke={colors.text} strokeWidth={2} opacity={0.6} />

      {/* Breakout */}
      <path d="M 220,62 L 240,50 L 260,35 L 280,25 L 300,20 L 320,15"
        fill="none" stroke={colors.bull} strokeWidth={2.5} />

      {/* Entry point */}
      <circle cx={230} cy={55} r={5} fill="none" stroke={colors.primary} strokeWidth={2} />
      <Label x={230} y={47} size={9}>エントリー</Label>

      {/* Volume spike hint */}
      <rect x={220} y={155} width={14} height={30} fill={colors.bull} opacity={0.4} rx={2} />
      <rect x={200} y={170} width={14} height={15} fill={colors.muted} opacity={0.3} rx={2} />
      <rect x={180} y={168} width={14} height={17} fill={colors.muted} opacity={0.3} rx={2} />
      <rect x={240} y={160} width={14} height={25} fill={colors.bull} opacity={0.4} rx={2} />
      <rect x={260} y={165} width={14} height={20} fill={colors.bull} opacity={0.3} rx={2} />
      <Label x={230} y={198} size={8}>出来高急増でブレイク確認</Label>

      {/* Stop loss */}
      <line x1={220} y1={80} x2={320} y2={80} stroke={colors.bear} strokeWidth={1} strokeDasharray="3,2" />
      <Label x={325} y={84} anchor="start" size={8}>損切りライン</Label>
    </svg>
  );
}

/** 押し目買い・戻り売り */
export function PullbackStrategy() {
  return (
    <svg viewBox="0 0 400 200" className="w-full max-w-lg mx-auto" role="img" aria-label="押し目買い">
      {/* Uptrend with pullbacks */}
      <path d="M 30,160 L 70,100 L 100,130 L 150,70 L 180,100 L 230,40 L 260,65 L 310,20"
        fill="none" stroke={colors.text} strokeWidth={2} opacity={0.6} />

      {/* Trend line */}
      <line x1={30} y1={168} x2={310} y2={35} stroke={colors.primary} strokeWidth={1.5} strokeDasharray="6,3" opacity={0.5} />

      {/* Pullback zones (buy points) */}
      {[
        { cx: 100, cy: 130 },
        { cx: 180, cy: 100 },
        { cx: 260, cy: 65 },
      ].map((p, i) => (
        <g key={i}>
          <circle cx={p.cx} cy={p.cy} r={12} fill={colors.bull} opacity={0.1} />
          <circle cx={p.cx} cy={p.cy} r={5} fill="none" stroke={colors.bull} strokeWidth={2} />
          <path d={`M ${p.cx} ${p.cy - 8} L ${p.cx} ${p.cy - 18} L ${p.cx - 4} ${p.cy - 13} M ${p.cx} ${p.cy - 18} L ${p.cx + 4} ${p.cy - 13}`}
            fill="none" stroke={colors.bull} strokeWidth={1.5} />
        </g>
      ))}

      <Label x={100} y={155} size={9}>押し目 1</Label>
      <Label x={180} y={118} size={9}>押し目 2</Label>
      <Label x={260} y={83} size={9}>押し目 3</Label>

      <Label x={200} y={190} size={10}>上昇トレンド中の一時的な下落で買う</Label>
    </svg>
  );
}

/** デイトレのリスク管理ルール */
export function DayTradeRiskRules() {
  const rules = [
    { label: "1日の最大損失額", value: "資金の2%", icon: "!" },
    { label: "1トレードの損失上限", value: "資金の0.5%", icon: "!" },
    { label: "連敗時の対応", value: "3連敗でその日は終了", icon: "X" },
    { label: "利益確定ルール", value: "リスク:リワード 1:2以上", icon: "+" },
  ];

  return (
    <svg viewBox="0 0 420 200" className="w-full max-w-lg mx-auto" role="img" aria-label="デイトレのリスク管理">
      <Label x={210} y={18} size={12}>デイトレのリスク管理4原則</Label>

      {rules.map((rule, i) => {
        const y = 32 + i * 42;
        return (
          <g key={i}>
            <rect x={30} y={y} width={360} height={34} fill={colors.bg} opacity={0.5} rx={6} />
            <circle cx={55} cy={y + 17} r={10} fill={colors.primary} opacity={0.15} />
            <Label x={55} y={y + 21} size={12}>{rule.icon}</Label>
            <Label x={75} y={y + 14} anchor="start" size={10}>{rule.label}</Label>
            <Label x={75} y={y + 28} anchor="start" size={11}>{rule.value}</Label>
          </g>
        );
      })}
    </svg>
  );
}

/** デイトレのメンタル */
export function DayTradeMentalChecklist() {
  const items = [
    { text: "感情でトレードしない", sub: "ルール通りに機械的に実行", color: colors.primary },
    { text: "リベンジトレードを避ける", sub: "負けた直後にすぐ取り返そうとしない", color: colors.bear },
    { text: "FOMO（取り残される恐怖）に注意", sub: "乗り遅れた銘柄を追いかけない", color: colors.line2 },
    { text: "トレード日記をつける", sub: "全トレードの理由と結果を記録", color: colors.bull },
  ];

  return (
    <svg viewBox="0 0 420 210" className="w-full max-w-lg mx-auto" role="img" aria-label="メンタル管理チェックリスト">
      {items.map((item, i) => {
        const y = 10 + i * 50;
        return (
          <g key={i}>
            <rect x={30} y={y} width={360} height={42} fill="none" stroke={item.color} strokeWidth={1.5}
              rx={8} opacity={0.6} />
            <rect x={30} y={y} width={4} height={42} fill={item.color} opacity={0.8} rx={2} />
            <Label x={48} y={y + 18} anchor="start" size={11}>{item.text}</Label>
            <Label x={48} y={y + 33} anchor="start" size={9}>{item.sub}</Label>
          </g>
        );
      })}
    </svg>
  );
}

/** VWAP（出来高加重平均価格）イメージ */
export function VWAPIllustration() {
  const pricePath = "M 30,100 L 50,85 L 70,92 L 90,78 L 110,88 L 130,72 L 150,82 L 170,65 L 190,75 L 210,60 L 230,70 L 250,55 L 270,62 L 290,50 L 310,58 L 330,45 L 350,52";
  const vwapPath = "M 30,95 C 70,90 110,85 150,80 C 190,75 230,68 270,62 C 310,58 340,54 350,53";

  return (
    <svg viewBox="0 0 400 180" className="w-full max-w-lg mx-auto" role="img" aria-label="VWAP">
      {/* Price */}
      <path d={pricePath} fill="none" stroke={colors.text} strokeWidth={1.5} opacity={0.5} />

      {/* VWAP line */}
      <path d={vwapPath} fill="none" stroke={colors.primary} strokeWidth={2.5} />

      {/* Above VWAP = buyers in control */}
      <Label x={120} y={62} size={9}>VWAP上 = 買い優勢</Label>

      {/* Below VWAP annotation */}
      <circle cx={110} cy={88} r={3} fill={colors.bear} />
      <Label x={110} y={108} size={8}>VWAP下に落ちたら注意</Label>

      {/* Legend */}
      <line x1={40} y1={155} x2={65} y2={155} stroke={colors.text} strokeWidth={1.5} opacity={0.5} />
      <Label x={72} y={159} anchor="start" size={10}>株価</Label>
      <line x1={150} y1={155} x2={175} y2={155} stroke={colors.primary} strokeWidth={2.5} />
      <Label x={182} y={159} anchor="start" size={10}>VWAP</Label>

      <Label x={200} y={175} size={9}>VWAPはデイトレーダーが最も重視する指標の一つ</Label>
    </svg>
  );
}
