import Link from "next/link";
import { BookOpen, GraduationCap, FileText, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RoadmapItemCheck, RoadmapLevelProgress } from "@/components/learn/roadmap-progress";

const roadmap = [
  {
    level: "初級",
    color: "text-green-500",
    items: [
      { title: "株式投資の基本", slug: "stock-basics", type: "article" as const },
      { title: "ローソク足の読み方", slug: "candlestick", type: "glossary" as const },
      { title: "PER・PBR・配当利回り", slug: "per", type: "glossary" as const },
      { title: "成行注文・指値注文", slug: "market-order", type: "glossary" as const },
      { title: "損切りの基本", slug: "stop-loss", type: "glossary" as const },
      { title: "新NISA完全ガイド", slug: "nisa-guide", type: "article" as const },
      { title: "株式投資と税金", slug: "tax-guide", type: "article" as const },
    ],
  },
  {
    level: "中級",
    color: "text-blue-500",
    items: [
      { title: "テクニカル分析入門", slug: "technical-analysis-intro", type: "article" as const },
      { title: "移動平均線・ゴールデンクロス", slug: "moving-average", type: "glossary" as const },
      { title: "RSI・MACD", slug: "rsi", type: "glossary" as const },
      { title: "チャートパターン入門", slug: "chart-patterns-intro", type: "article" as const },
      { title: "決算書の読み方", slug: "reading-financial-statements", type: "article" as const },
      { title: "リスク管理の基本", slug: "risk-management-basics", type: "article" as const },
      { title: "経済指標と株価の関係", slug: "economic-indicators", type: "article" as const },
      { title: "スイングトレード戦略", slug: "swing-trade-strategy", type: "article" as const },
    ],
  },
  {
    level: "上級",
    color: "text-purple-500",
    items: [
      { title: "ファンダメンタルズ分析ガイド", slug: "fundamental-analysis-guide", type: "article" as const },
      { title: "一目均衡表の使い方", slug: "ichimoku-guide", type: "article" as const },
      { title: "ポジションサイジング", slug: "position-sizing", type: "glossary" as const },
      { title: "ボリンジャーバンド", slug: "bollinger-bands", type: "glossary" as const },
      { title: "投資のメンタル管理", slug: "mental-management", type: "article" as const },
    ],
  },
];

export const metadata = {
  title: "学ぶ - 株式学習ナビ",
  description: "株式投資を体系的に学ぶ学習ロードマップ",
};

export default function LearnPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold">学習ロードマップ</h1>
      <p className="mb-8 text-sm text-muted-foreground">
        レベル別に必要な知識をまとめています
      </p>

      <div className="mb-8 flex flex-wrap gap-4">
        <Link href="/learn/glossary">
          <Card className="hover:border-primary/50 transition-colors p-4 flex items-center gap-3">
            <BookOpen className="h-5 w-5 text-primary" />
            <span className="font-medium">用語集を見る</span>
          </Card>
        </Link>
        <Link href="/learn/articles">
          <Card className="hover:border-primary/50 transition-colors p-4 flex items-center gap-3">
            <FileText className="h-5 w-5 text-primary" />
            <span className="font-medium">記事一覧を見る</span>
          </Card>
        </Link>
        <Link href="/learn/day-trading">
          <Card className="hover:border-primary/50 transition-colors p-4 flex items-center gap-3 border-primary/30">
            <Zap className="h-5 w-5 text-primary" />
            <span className="font-medium">デイトレード学習</span>
            <Badge className="text-xs">New</Badge>
          </Card>
        </Link>
      </div>

      <div className="space-y-8">
        {roadmap.map((section) => (
          <div key={section.level}>
            <div className="flex items-center gap-2 mb-4">
              <GraduationCap className={`h-5 w-5 ${section.color}`} />
              <h2 className="text-xl font-bold">{section.level}</h2>
              <RoadmapLevelProgress items={section.items.map((i) => ({ slug: i.slug, type: i.type === "article" ? "article" : "glossary" }))} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {section.items.map((item) => (
                <Link
                  key={item.slug}
                  href={
                    item.type === "article"
                      ? `/learn/articles/${item.slug}`
                      : `/learn/glossary/${item.slug}`
                  }
                >
                  <Card className="h-full p-4 transition-colors hover:border-primary/50">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {item.type === "article" ? "記事" : "用語"}
                      </Badge>
                      <span className="font-medium text-sm flex-1">{item.title}</span>
                      <RoadmapItemCheck slug={item.slug} type={item.type === "article" ? "article" : "glossary"} />
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
