"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Zap,
  BarChart3,
  ShieldAlert,
  Brain,
  TrendingUp,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Target,
  AlertTriangle,
  ListChecks,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  TradingStyleComparison,
  TradingSessionTimeline,
  OrderBookIllustration,
  MinuteCandleChart,
  BreakoutStrategy,
  PullbackStrategy,
  DayTradeRiskRules,
  DayTradeMentalChecklist,
  VWAPIllustration,
} from "@/components/learn/day-trading-illustrations";

interface SectionProps {
  id: string;
  title: string;
  icon: React.ReactNode;
  badge?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function Section({ id, title, icon, badge, children, defaultOpen = false }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <Card id={id}>
      <button
        className="flex w-full items-center gap-3 p-5 text-left"
        onClick={() => setOpen(!open)}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {icon}
        </span>
        <span className="flex-1">
          <span className="text-base font-semibold">{title}</span>
          {badge && (
            <Badge variant="outline" className="ml-2 text-xs">{badge}</Badge>
          )}
        </span>
        {open ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        )}
      </button>
      {open && (
        <CardContent className="pt-0 pb-6">
          <div className="space-y-4 text-sm leading-relaxed text-foreground/90">
            {children}
          </div>
        </CardContent>
      )}
    </Card>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  return <h3 className="font-semibold text-base mt-4 mb-2">{children}</h3>;
}

function Point({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-2">
      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
      <span>{children}</span>
    </div>
  );
}

function WarningBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-2 rounded-lg bg-loss/5 border border-loss/20 p-3">
      <AlertTriangle className="h-4 w-4 shrink-0 text-loss mt-0.5" />
      <span className="text-sm">{children}</span>
    </div>
  );
}

function TipBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-2 rounded-lg bg-primary/5 border border-primary/20 p-3">
      <Target className="h-4 w-4 shrink-0 text-primary mt-0.5" />
      <span className="text-sm">{children}</span>
    </div>
  );
}

const sections = [
  { id: "what-is", title: "デイトレードとは" },
  { id: "preparation", title: "必要な準備" },
  { id: "sessions", title: "市場の時間帯" },
  { id: "orderbook", title: "板読みの基本" },
  { id: "minute-chart", title: "分足チャートの読み方" },
  { id: "vwap", title: "VWAP（出来高加重平均価格）" },
  { id: "strategies", title: "デイトレの主要手法" },
  { id: "risk", title: "リスク管理" },
  { id: "mental", title: "メンタル管理" },
  { id: "first-steps", title: "実践の始め方" },
];

export default function DayTradingPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {/* Header */}
      <Link
        href="/learn"
        className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        学習ロードマップに戻る
      </Link>

      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Zap className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">デイトレード学習ガイド</h1>
            <p className="text-sm text-muted-foreground">
              1日で完結する短期売買の基礎から実践まで
            </p>
          </div>
        </div>

        <WarningBox>
          デイトレードは高リスクな取引手法です。十分な知識と練習なしに実資金で始めることは推奨しません。
          まずは模擬トレードで経験を積みましょう。
        </WarningBox>
      </div>

      {/* Table of contents */}
      <Card className="mb-8">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <ListChecks className="h-4 w-4" />
            目次
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-1 sm:grid-cols-2">
            {sections.map((s, i) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted text-xs font-medium">
                  {i + 1}
                </span>
                {s.title}
              </a>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Sections */}
      <div className="space-y-4">
        {/* 1. デイトレードとは */}
        <Section
          id="what-is"
          title="デイトレードとは"
          icon={<BookOpen className="h-4 w-4" />}
          badge="基礎"
          defaultOpen={true}
        >
          <p>
            デイトレードとは、<strong>1日のうちに売買を完結させる取引手法</strong>です。
            翌日にポジションを持ち越さないため、夜間のニュースや海外市場の影響を受けにくいのが特徴です。
          </p>

          <TradingStyleComparison />

          <Heading>デイトレードの特徴</Heading>
          <div className="space-y-1.5">
            <Point>1日の中で売買を完結（ポジションの持ち越しなし）</Point>
            <Point>小さな値幅を何度も狙う（1回あたり数円〜数十円）</Point>
            <Point>テクニカル分析が中心（ファンダメンタルズより値動き重視）</Point>
            <Point>取引回数が多いため、売買手数料が重要</Point>
          </div>

          <Heading>スキャルピングとの違い</Heading>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="py-2 pr-4 text-left font-medium"></th>
                  <th className="py-2 px-4 text-left font-medium">スキャルピング</th>
                  <th className="py-2 px-4 text-left font-medium">デイトレード</th>
                </tr>
              </thead>
              <tbody className="text-foreground/80">
                <tr className="border-b border-border/50">
                  <td className="py-2 pr-4 font-medium">保有時間</td>
                  <td className="py-2 px-4">数秒〜数分</td>
                  <td className="py-2 px-4">数分〜数時間</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="py-2 pr-4 font-medium">1回の利幅</td>
                  <td className="py-2 px-4">数円</td>
                  <td className="py-2 px-4">数十円〜数百円</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="py-2 pr-4 font-medium">取引回数</td>
                  <td className="py-2 px-4">数十回/日</td>
                  <td className="py-2 px-4">数回〜十数回/日</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="py-2 pr-4 font-medium">主な時間足</td>
                  <td className="py-2 px-4">ティック・1分足</td>
                  <td className="py-2 px-4">5分足・15分足</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">難易度</td>
                  <td className="py-2 px-4">非常に高い</td>
                  <td className="py-2 px-4">高い</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Section>

        {/* 2. 必要な準備 */}
        <Section
          id="preparation"
          title="必要な準備"
          icon={<ListChecks className="h-4 w-4" />}
          badge="基礎"
        >
          <Heading>資金</Heading>
          <div className="space-y-1.5">
            <Point>
              最低でも<strong>50万円〜100万円</strong>程度の余裕資金が推奨されます。
              信用取引を利用すれば少額でも可能ですが、レバレッジのリスクを理解した上で使いましょう。
            </Point>
            <Point>生活資金とは完全に分けること。失っても生活に支障のない金額で始めること。</Point>
          </div>

          <Heading>証券口座の選び方</Heading>
          <div className="space-y-1.5">
            <Point><strong>売買手数料が安い</strong>こと（1日定額制がおすすめ）</Point>
            <Point><strong>約定スピードが速い</strong>こと（注文が滑りにくい）</Point>
            <Point><strong>ツールが充実</strong>していること（板情報、チャート、スピード注文）</Point>
            <Point>信用取引口座の開設（デイトレには信用取引が事実上必須）</Point>
          </div>

          <Heading>必要なツール・環境</Heading>
          <div className="space-y-1.5">
            <Point><strong>安定したネット回線</strong> — 回線が途切れると大損失につながる</Point>
            <Point><strong>リアルタイム板情報</strong> — 注文の流れを読むために必須</Point>
            <Point><strong>複数時間足チャート</strong> — 5分足＋日足を同時に見る</Point>
            <Point><strong>ニュースフィード</strong> — 適時開示、材料ニュースの即時確認</Point>
          </div>

          <WarningBox>
            スマートフォンだけでのデイトレードは推奨されません。板の確認やスピード注文が遅れ、不利な約定につながります。
          </WarningBox>
        </Section>

        {/* 3. 市場の時間帯 */}
        <Section
          id="sessions"
          title="市場の時間帯を知る"
          icon={<Clock className="h-4 w-4" />}
          badge="重要"
        >
          <p>
            デイトレードでは<strong>いつ取引するか</strong>が利益に直結します。
            時間帯ごとの特徴を理解し、自分に合った時間帯に集中しましょう。
          </p>

          <TradingSessionTimeline />

          <Heading>時間帯別の特徴</Heading>

          <div className="space-y-3">
            <div className="rounded-lg border border-border p-3">
              <div className="font-medium text-sm mb-1">9:00〜9:30（寄り付き直後）</div>
              <div className="text-xs text-muted-foreground space-y-1">
                <Point>最も出来高が多く、値動きが激しい時間帯</Point>
                <Point>前日の海外市場やニュースの影響で大きくギャップアップ/ダウンすることも</Point>
                <Point>初心者はこの時間帯を避けた方が安全</Point>
              </div>
            </div>

            <div className="rounded-lg border border-border p-3">
              <div className="font-medium text-sm mb-1">9:30〜11:00（前場の中盤）</div>
              <div className="text-xs text-muted-foreground space-y-1">
                <Point>寄り付きの混乱が収まり、トレンドが見えやすくなる</Point>
                <Point>デイトレ初心者に最も適した時間帯</Point>
              </div>
            </div>

            <div className="rounded-lg border border-border p-3">
              <div className="font-medium text-sm mb-1">11:00〜12:30（昼休み前後）</div>
              <div className="text-xs text-muted-foreground space-y-1">
                <Point>出来高が減り、値動きが小さくなりがち</Point>
                <Point>無理にトレードせず、後場の戦略を練る時間に使う</Point>
              </div>
            </div>

            <div className="rounded-lg border border-border p-3">
              <div className="font-medium text-sm mb-1">14:30〜15:30（大引け前）</div>
              <div className="text-xs text-muted-foreground space-y-1">
                <Point>手仕舞い注文が増え、再び出来高が増加</Point>
                <Point>デイトレーダーは必ずこの時間までにポジションを閉じる</Point>
              </div>
            </div>
          </div>

          <TipBox>
            最初は9:30〜11:00の時間帯だけに集中してトレードすることをおすすめします。
            無理に1日中画面に張り付く必要はありません。
          </TipBox>
        </Section>

        {/* 4. 板読み */}
        <Section
          id="orderbook"
          title="板読みの基本"
          icon={<BarChart3 className="h-4 w-4" />}
          badge="必修"
        >
          <p>
            板情報（オーダーブック）は、現在出ている買い注文と売り注文を価格ごとに並べたものです。
            デイトレードでは<strong>板を読む力</strong>がチャート分析以上に重要とされています。
          </p>

          <OrderBookIllustration />

          <Heading>板から読み取れること</Heading>
          <div className="space-y-1.5">
            <Point>
              <strong>厚い板（大きな注文数量）</strong> — その価格帯に大きな需要/供給がある。
              壁として意識され、突破されにくい。
            </Point>
            <Point>
              <strong>薄い板</strong> — 注文が少なく、一度に大きな注文が入ると価格が飛びやすい。
            </Point>
            <Point>
              <strong>スプレッド</strong> — 最良売り気配と最良買い気配の差。
              小さいほど流動性が高く取引しやすい。
            </Point>
          </div>

          <Heading>板読みのコツ</Heading>
          <div className="space-y-1.5">
            <Point>売り板が厚い価格帯はレジスタンス（上値抵抗線）になりやすい</Point>
            <Point>買い板が厚い価格帯はサポート（下値支持線）になりやすい</Point>
            <Point>板が突然消える（注文が取り消される）動きに注意 — 見せ板の可能性</Point>
            <Point>歩み値（約定履歴）も併せて確認し、実際に取引が成立しているか見る</Point>
          </div>

          <WarningBox>
            板情報は常に変化します。大きな注文が見えても、それが実際に約定するとは限りません。
            見せ板（意図的な大量注文の出し入れ）は違法行為ですが、実際には存在します。
          </WarningBox>
        </Section>

        {/* 5. 分足チャート */}
        <Section
          id="minute-chart"
          title="分足チャートの読み方"
          icon={<BarChart3 className="h-4 w-4" />}
          badge="必修"
        >
          <p>
            デイトレードでは日足ではなく<strong>分足（1分足・5分足・15分足）</strong>を使います。
            短い時間足でトレンドや転換点を素早く読み取る力が求められます。
          </p>

          <MinuteCandleChart />

          <Heading>時間足の使い分け</Heading>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="py-2 pr-4 text-left font-medium">時間足</th>
                  <th className="py-2 px-4 text-left font-medium">用途</th>
                  <th className="py-2 px-4 text-left font-medium">特徴</th>
                </tr>
              </thead>
              <tbody className="text-foreground/80">
                <tr className="border-b border-border/50">
                  <td className="py-2 pr-4 font-medium">1分足</td>
                  <td className="py-2 px-4">エントリータイミング</td>
                  <td className="py-2 px-4">ノイズが多い、スキャルピング向き</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="py-2 pr-4 font-medium">5分足</td>
                  <td className="py-2 px-4">メインの分析用</td>
                  <td className="py-2 px-4">デイトレで最も使われる時間足</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="py-2 pr-4 font-medium">15分足</td>
                  <td className="py-2 px-4">トレンド確認用</td>
                  <td className="py-2 px-4">ノイズが少なく方向感を掴みやすい</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">日足</td>
                  <td className="py-2 px-4">全体の方向性確認</td>
                  <td className="py-2 px-4">サポート/レジスタンスの確認に使う</td>
                </tr>
              </tbody>
            </table>
          </div>

          <Heading>分足チャートで見るべきポイント</Heading>
          <div className="space-y-1.5">
            <Point><strong>大きなローソク足 + 大出来高</strong> = 強い方向性のサイン</Point>
            <Point><strong>十字線 + 出来高減少</strong> = 方向感の迷い、転換の可能性</Point>
            <Point><strong>上ヒゲの長い足</strong> = 上値で売られた（売り圧力が強い）</Point>
            <Point><strong>下ヒゲの長い足</strong> = 下値で買われた（買い圧力が強い）</Point>
          </div>

          <TipBox>
            複数の時間足を併用する「マルチタイムフレーム分析」が有効です。
            15分足で大きな方向を確認し、5分足でエントリータイミングを計るのが基本です。
          </TipBox>
        </Section>

        {/* 6. VWAP */}
        <Section
          id="vwap"
          title="VWAP（出来高加重平均価格）"
          icon={<TrendingUp className="h-4 w-4" />}
          badge="重要"
        >
          <p>
            <strong>VWAP（Volume Weighted Average Price）</strong>は、出来高で加重した平均価格です。
            機関投資家が売買の基準として使うため、デイトレーダーにとって極めて重要な指標です。
          </p>

          <VWAPIllustration />

          <Heading>VWAPの読み方</Heading>
          <div className="space-y-1.5">
            <Point><strong>株価がVWAPより上</strong> — 買い手が優勢。押し目買いのチャンス。</Point>
            <Point><strong>株価がVWAPより下</strong> — 売り手が優勢。戻り売りのチャンス。</Point>
            <Point><strong>VWAPで反発</strong> — サポート/レジスタンスとして機能している。</Point>
            <Point><strong>VWAPを突き抜ける</strong> — トレンド転換の可能性。</Point>
          </div>

          <Heading>VWAPの活用法</Heading>
          <div className="space-y-1.5">
            <Point>VWAPはその日限りの指標（日をまたぐとリセットされる）</Point>
            <Point>VWAP付近での反発を狙ったエントリーが基本戦略</Point>
            <Point>VWAPから大きく乖離した価格での新規エントリーは避ける</Point>
          </div>

          <TipBox>
            VWAPは「機関投資家がその日に平均いくらで取引しているか」を表します。
            個人投資家もこの基準を意識することで、より有利なタイミングでエントリーできます。
          </TipBox>
        </Section>

        {/* 7. 主要手法 */}
        <Section
          id="strategies"
          title="デイトレの主要手法"
          icon={<Target className="h-4 w-4" />}
          badge="実践"
        >
          <p>
            デイトレードにはいくつかの代表的な手法があります。
            最初は1つの手法を徹底的に練習し、慣れてから手法を増やしていきましょう。
          </p>

          <Heading>1. ブレイクアウト</Heading>
          <p>
            レンジ（一定の値幅での横ばい）を上抜けまたは下抜けした瞬間を狙う手法です。
            出来高の増加を伴うブレイクは信頼性が高くなります。
          </p>
          <BreakoutStrategy />
          <div className="space-y-1.5">
            <Point>レジスタンスラインの上抜けで買い、サポートラインの下抜けで売り</Point>
            <Point>出来高の急増を確認してからエントリー（ダマシを避ける）</Point>
            <Point>損切りはブレイクポイントの少し下/上に設定</Point>
          </div>

          <Heading>2. 押し目買い・戻り売り</Heading>
          <p>
            トレンド方向への一時的な反動（押し目・戻り）を狙ってエントリーする手法です。
            トレンドフォローの基本で、勝率が比較的高い手法です。
          </p>
          <PullbackStrategy />
          <div className="space-y-1.5">
            <Point>上昇トレンド中の一時的な下落で買い（押し目買い）</Point>
            <Point>下降トレンド中の一時的な上昇で売り（戻り売り）</Point>
            <Point>移動平均線やVWAPまでの戻りを目安にする</Point>
          </div>

          <Heading>3. モメンタムトレード</Heading>
          <p>
            強い値動き（モメンタム）が出ている銘柄に飛び乗る手法です。
            決算発表やニュースで急騰/急落している銘柄が対象です。
          </p>
          <div className="space-y-1.5">
            <Point>出来高ランキング上位の銘柄をチェック</Point>
            <Point>値上がり率/値下がり率ランキングで材料株を探す</Point>
            <Point>遅すぎるエントリーは厳禁（高値掴みのリスク大）</Point>
          </div>

          <Heading>4. レンジトレード</Heading>
          <p>
            一定のレンジ内で上下する銘柄のサポート付近で買い、レジスタンス付近で売る手法です。
          </p>
          <div className="space-y-1.5">
            <Point>明確なレンジが形成されている銘柄を選ぶ</Point>
            <Point>レンジの上限・下限にタッチしたら逆張りエントリー</Point>
            <Point>レンジをブレイクしたらすぐに損切り</Point>
          </div>

          <WarningBox>
            最初から複数の手法を使おうとせず、1つの手法に絞って繰り返し練習しましょう。
            「ブレイクアウト」か「押し目買い」から始めるのがおすすめです。
          </WarningBox>
        </Section>

        {/* 8. リスク管理 */}
        <Section
          id="risk"
          title="リスク管理"
          icon={<ShieldAlert className="h-4 w-4" />}
          badge="最重要"
        >
          <p>
            デイトレードで最も重要なのは<strong>リスク管理</strong>です。
            どんなに優れた手法でも、リスク管理なしでは資金を失います。
            「いかに負けを小さくするか」がプロと素人の最大の違いです。
          </p>

          <DayTradeRiskRules />

          <Heading>具体的なルール設定</Heading>

          <div className="rounded-lg border border-border p-4 space-y-3">
            <div>
              <div className="font-medium text-sm">1日の最大損失額（デイリーストップ）</div>
              <div className="text-xs text-muted-foreground mt-1">
                例：資金100万円なら1日の損失上限を2万円に設定。
                2万円負けたらその日は一切トレードしない。
              </div>
            </div>
            <div>
              <div className="font-medium text-sm">1トレードの損失上限</div>
              <div className="text-xs text-muted-foreground mt-1">
                例：1トレードあたり最大5,000円の損失まで。
                これにより1日4回負けても上限内に収まる。
              </div>
            </div>
            <div>
              <div className="font-medium text-sm">損切りの徹底</div>
              <div className="text-xs text-muted-foreground mt-1">
                エントリー前に必ず損切りラインを決める。
                「もう少し待てば戻るかも」は最も危険な考え方。
              </div>
            </div>
          </div>

          <Heading>リスク:リワード比</Heading>
          <div className="space-y-1.5">
            <Point>最低でも<strong>1:2</strong>（リスク1に対してリワード2）を目指す</Point>
            <Point>勝率50%でもリスクリワード1:2なら利益が残る計算</Point>
            <Point>エントリー前に「どこで利確するか」「どこで損切りするか」を必ず決める</Point>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="py-2 pr-4 text-left font-medium">勝率</th>
                  <th className="py-2 px-4 text-left font-medium">RR 1:1</th>
                  <th className="py-2 px-4 text-left font-medium">RR 1:2</th>
                  <th className="py-2 px-4 text-left font-medium">RR 1:3</th>
                </tr>
              </thead>
              <tbody className="text-foreground/80">
                <tr className="border-b border-border/50">
                  <td className="py-2 pr-4 font-medium">40%</td>
                  <td className="py-2 px-4 text-loss">-20%</td>
                  <td className="py-2 px-4 text-gain">+20%</td>
                  <td className="py-2 px-4 text-gain">+60%</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="py-2 pr-4 font-medium">50%</td>
                  <td className="py-2 px-4">±0%</td>
                  <td className="py-2 px-4 text-gain">+50%</td>
                  <td className="py-2 px-4 text-gain">+100%</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">60%</td>
                  <td className="py-2 px-4 text-gain">+20%</td>
                  <td className="py-2 px-4 text-gain">+80%</td>
                  <td className="py-2 px-4 text-gain">+140%</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            ※ 10トレード・1トレード1万円リスクの場合の損益率
          </p>

          <WarningBox>
            「損切りできない」のはデイトレーダーにとって致命的です。
            エントリー時に逆指値注文（ストップロス注文）を必ず同時に入れる習慣をつけましょう。
          </WarningBox>
        </Section>

        {/* 9. メンタル管理 */}
        <Section
          id="mental"
          title="メンタル管理"
          icon={<Brain className="h-4 w-4" />}
          badge="重要"
        >
          <p>
            デイトレードは技術だけでなく<strong>メンタルの勝負</strong>です。
            多くのトレーダーが技術は十分なのに、メンタル面の弱さで負けています。
          </p>

          <DayTradeMentalChecklist />

          <Heading>よくある心理的な罠</Heading>

          <div className="space-y-3">
            <div className="rounded-lg border border-loss/30 p-3">
              <div className="font-medium text-sm text-loss mb-1">リベンジトレード</div>
              <div className="text-xs text-muted-foreground">
                損失を出した直後に「取り返したい」という衝動で無計画なトレードをすること。
                冷静さを失った状態でのトレードは高確率でさらなる損失を生みます。
              </div>
            </div>

            <div className="rounded-lg border border-loss/30 p-3">
              <div className="font-medium text-sm text-loss mb-1">FOMO（取り残される恐怖）</div>
              <div className="text-xs text-muted-foreground">
                急騰している銘柄を見て「乗り遅れたくない」と飛び乗ること。
                すでに大きく動いた後のエントリーは高値掴みのリスクが高い。
              </div>
            </div>

            <div className="rounded-lg border border-loss/30 p-3">
              <div className="font-medium text-sm text-loss mb-1">損切りの先延ばし</div>
              <div className="text-xs text-muted-foreground">
                「もう少し待てば戻るかも」と損切りラインを動かしてしまうこと。
                小さな損失が大きな損失に膨らむ最大の原因。
              </div>
            </div>

            <div className="rounded-lg border border-loss/30 p-3">
              <div className="font-medium text-sm text-loss mb-1">利益の早すぎる確定</div>
              <div className="text-xs text-muted-foreground">
                含み益が出ると「失いたくない」という恐怖からすぐに利確してしまうこと。
                損切りは遅く利確は早い、これが負けパターンの典型。
              </div>
            </div>
          </div>

          <Heading>メンタルを保つ習慣</Heading>
          <div className="space-y-1.5">
            <Point><strong>トレード日記をつける</strong> — 全トレードの根拠・結果・反省を記録</Point>
            <Point><strong>トレード前のルーティン</strong> — 朝の相場チェック、その日の戦略立案を習慣化</Point>
            <Point><strong>休む日を決める</strong> — 連敗した日、体調が悪い日はトレードしない</Point>
            <Point><strong>結果より過程を重視</strong> — ルール通りにトレードできたかで自己評価する</Point>
          </div>

          <TipBox>
            プロのトレーダーでも勝率は50〜60%程度です。負けること自体は普通のことです。
            大事なのは「1回の負けを小さくする」ことと「負けから学ぶ」ことです。
          </TipBox>
        </Section>

        {/* 10. 実践の始め方 */}
        <Section
          id="first-steps"
          title="実践の始め方"
          icon={<Zap className="h-4 w-4" />}
          badge="ステップ"
        >
          <p>
            いきなり実資金でデイトレードを始めるのは危険です。
            以下のステップで段階的に進めましょう。
          </p>

          <div className="space-y-4">
            {[
              {
                step: 1,
                title: "知識を身につける（1〜2ヶ月）",
                items: [
                  "この学習ガイドの内容を理解する",
                  "ローソク足・板読み・テクニカル指標の基礎を覚える",
                  "デイトレードの書籍を2〜3冊読む",
                ],
              },
              {
                step: 2,
                title: "模擬トレードで練習（2〜3ヶ月）",
                items: [
                  "本アプリの模擬トレード機能で練習する",
                  "毎日トレード日記をつける",
                  "自分のルール（手法・損切り・利確）を作る",
                ],
              },
              {
                step: 3,
                title: "少額で実践（3〜6ヶ月）",
                items: [
                  "最小ロットでリアルトレードを開始",
                  "模擬と実資金の心理的な違いを体感する",
                  "ルール通りにトレードできるか確認",
                ],
              },
              {
                step: 4,
                title: "徐々にロットを上げる",
                items: [
                  "3ヶ月以上プラス収支を維持できたらロットを増やす",
                  "増やすペースは25〜50%ずつ",
                  "ロットを上げた直後は心理面に特に注意",
                ],
              },
            ].map((s) => (
              <div key={s.step} className="flex gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
                  {s.step}
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm mb-1">{s.title}</div>
                  <div className="space-y-1">
                    {s.items.map((item, i) => (
                      <div key={i} className="flex gap-2 text-xs text-muted-foreground">
                        <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-muted-foreground" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <WarningBox>
            統計的に、デイトレードで継続的に利益を上げられるのは全体の10%以下と言われています。
            「簡単に儲かる」という情報は疑い、地道な学習と練習を重ねてください。
          </WarningBox>

          <div className="mt-6 flex gap-3">
            <Link
              href="/trade"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <TrendingUp className="h-4 w-4" />
              模擬トレードで練習する
            </Link>
            <Link
              href="/learn"
              className="inline-flex items-center gap-2 rounded-lg bg-muted px-4 py-2 text-sm font-medium text-foreground hover:bg-accent transition-colors"
            >
              <BookOpen className="h-4 w-4" />
              基礎から学ぶ
            </Link>
          </div>
        </Section>
      </div>
    </div>
  );
}
