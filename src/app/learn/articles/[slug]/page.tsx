import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  BookOpen,
  TrendingUp,
  BarChart3,
  ShieldAlert,
  Lightbulb,
  ListChecks,
  CandlestickChart,
  Activity,
  Calculator,
  Brain,
  Landmark,
  FileText,
  Shapes,
  Globe,
  Coins,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { MarkdownContent } from "@/components/ui/markdown-content";
import { articles } from "@/lib/data/articles";
import { glossaryTerms } from "@/lib/data/glossary-terms";
import { CompletionButton } from "@/components/learn/completion-button";
import { getArticleSectionIllustrations } from "@/components/learn/article-illustrations";

const difficultyLabel = {
  beginner: "初級",
  intermediate: "中級",
  advanced: "上級",
};

const difficultyColor = {
  beginner: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20",
  intermediate: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
  advanced: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20",
};

const categoryLabel: Record<string, string> = {
  "market-basics": "市場の基本",
  technical: "テクニカル",
  fundamental: "ファンダメンタル",
  "risk-management": "リスク管理",
  "japan-market": "日本市場",
  "chart-patterns": "チャートパターン",
  economics: "経済指標",
};

/** Pick an icon for a section based on keywords in the heading */
function getSectionIcon(heading: string): LucideIcon {
  const lower = heading.toLowerCase();
  if (/ローソク足|candlestick/.test(lower)) return CandlestickChart;
  if (/移動平均|トレンド/.test(lower)) return TrendingUp;
  if (/rsi|macd|指標|ボリンジャー|一目/.test(lower)) return Activity;
  if (/リスク|損切|ストップ/.test(lower)) return ShieldAlert;
  if (/ポジション|資金|2%/.test(lower)) return Calculator;
  if (/リワード/.test(lower)) return BarChart3;
  if (/メンタル|感情/.test(lower)) return Brain;
  if (/per|pbr|roe|ファンダ|決算|業績/.test(lower)) return FileText;
  if (/パターン|三尊|ダブル|三角|フラッグ/.test(lower)) return Shapes;
  if (/nisa|税金|口座|確定申告/.test(lower)) return Landmark;
  if (/gdp|金利|為替|経済|景気|cpi/.test(lower)) return Globe;
  if (/配当|利回り/.test(lower)) return Coins;
  if (/まとめ|注意|コツ/.test(lower)) return Lightbulb;
  if (/戦略|手法|手順|始め方|活用/.test(lower)) return ListChecks;
  return BookOpen;
}

interface Section {
  id: string;
  heading: string;
  content: string;
}

/** Split markdown content by ## headings into sections */
function parseArticleSections(content: string): { intro: string; sections: Section[] } {
  const lines = content.split("\n");
  let intro = "";
  const sections: Section[] = [];
  let currentHeading = "";
  let currentLines: string[] = [];
  let sectionIndex = 0;

  for (const line of lines) {
    if (line.startsWith("## ")) {
      // Flush previous section
      if (currentHeading) {
        sections.push({
          id: `section-${sectionIndex}`,
          heading: currentHeading,
          content: currentLines.join("\n").trim(),
        });
        sectionIndex++;
      } else if (currentLines.length > 0) {
        intro = currentLines.join("\n").trim();
      }
      currentHeading = line.slice(3).trim();
      currentLines = [];
    } else {
      currentLines.push(line);
    }
  }
  // Flush last section
  if (currentHeading) {
    sections.push({
      id: `section-${sectionIndex}`,
      heading: currentHeading,
      content: currentLines.join("\n").trim(),
    });
  } else if (currentLines.length > 0) {
    intro = currentLines.join("\n").trim();
  }

  return { intro, sections };
}

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = articles.find((a) => a.slug === slug);
  if (!article) return notFound();

  const relatedTerms = article.relatedTermSlugs
    .map((s) => glossaryTerms.find((t) => t.slug === s))
    .filter(Boolean);

  const relatedArticles = article.relatedArticleSlugs
    .map((s) => articles.find((a) => a.slug === s))
    .filter(Boolean);

  const { intro, sections } = parseArticleSections(article.content);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {/* Back link */}
      <Link
        href="/learn/articles"
        className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> 記事一覧に戻る
      </Link>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <Badge
            variant="outline"
            className={difficultyColor[article.difficulty]}
          >
            {difficultyLabel[article.difficulty]}
          </Badge>
          {categoryLabel[article.category] && (
            <Badge variant="outline">{categoryLabel[article.category]}</Badge>
          )}
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {article.readingTimeMinutes}分
          </span>
        </div>
        <h1 className="text-2xl font-bold">{article.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          {article.summary}
        </p>
      </div>

      {/* Table of Contents */}
      {sections.length > 1 && (
        <Card className="mb-8">
          <CardContent className="py-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold mb-3">
              <ListChecks className="h-4 w-4 text-primary" />
              目次
            </h2>
            <div className="grid gap-1 sm:grid-cols-2">
              {sections.map((s, i) => {
                const Icon = getSectionIcon(s.heading);
                return (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted text-xs">
                      <Icon className="h-3 w-3" />
                    </span>
                    {s.heading}
                  </a>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Intro (if any content before the first ## heading) */}
      {intro && (
        <div className="mb-6">
          <MarkdownContent content={intro} />
        </div>
      )}

      {/* Sections */}
      <div className="space-y-4">
        {sections.map((section) => {
          const Icon = getSectionIcon(section.heading);
          const illustrations = getArticleSectionIllustrations(
            slug,
            section.heading
          );

          return (
            <Card key={section.id} id={section.id}>
              <CardContent className="pt-5 pb-6">
                {/* Section heading */}
                <div className="flex items-center gap-3 mb-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h2 className="text-base font-bold">{section.heading}</h2>
                </div>

                {/* Section content */}
                <div className="text-sm leading-relaxed text-foreground/90">
                  <MarkdownContent content={section.content} />
                </div>

                {/* Illustrations */}
                {illustrations && illustrations.length > 0 && (
                  <div className="mt-5 space-y-4">
                    {illustrations.map((ill, i) => (
                      <div
                        key={i}
                        className="rounded-lg border border-border bg-muted/30 p-4"
                      >
                        <p className="text-xs font-medium text-muted-foreground mb-3">
                          {ill.label}
                        </p>
                        {ill.node}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Related terms */}
      {relatedTerms.length > 0 && (
        <Card className="mt-8">
          <CardContent className="py-5">
            <h3 className="mb-3 text-sm font-semibold">関連用語</h3>
            <div className="flex flex-wrap gap-2">
              {relatedTerms.map(
                (t) =>
                  t && (
                    <Link key={t.slug} href={`/learn/glossary/${t.slug}`}>
                      <Badge
                        variant="outline"
                        className="hover:bg-accent cursor-pointer"
                      >
                        {t.term}
                      </Badge>
                    </Link>
                  )
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Related articles */}
      {relatedArticles.length > 0 && (
        <Card className="mt-4">
          <CardContent className="py-5">
            <h3 className="mb-3 text-sm font-semibold">関連記事</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {relatedArticles.map(
                (a) =>
                  a && (
                    <Link
                      key={a.slug}
                      href={`/learn/articles/${a.slug}`}
                      className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
                    >
                      <BookOpen className="h-3.5 w-3.5 shrink-0" />
                      {a.title}
                    </Link>
                  )
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <CompletionButton type="article" slug={slug} />
    </div>
  );
}
