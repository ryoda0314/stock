import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TexFormula } from "@/components/ui/tex-formula";
import { MarkdownContent } from "@/components/ui/markdown-content";
import { getGlossaryIllustration } from "@/components/learn/glossary-illustrations";
import { CompletionButton } from "@/components/learn/completion-button";
import { glossaryTerms } from "@/lib/data/glossary-terms";

const difficultyLabel = {
  beginner: "初級",
  intermediate: "中級",
  advanced: "上級",
};

const categoryLabel: Record<string, string> = {
  fundamental: "ファンダメンタル",
  technical: "テクニカル",
  candlestick: "ローソク足",
  "chart-patterns": "チャートパターン",
  "market-basics": "市場の基本",
  "order-types": "注文方法",
  "risk-management": "リスク管理",
  "japan-market": "日本市場",
  economics: "経済指標",
};

export function generateStaticParams() {
  return glossaryTerms.map((t) => ({ slug: t.slug }));
}

export default async function GlossaryTermPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const term = glossaryTerms.find((t) => t.slug === slug);
  if (!term) return notFound();

  const relatedTermObjects = term.relatedTerms
    .map((slug) => glossaryTerms.find((t) => t.slug === slug))
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/learn/glossary"
        className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> 用語集に戻る
      </Link>

      <div className="mb-4 flex items-center gap-2">
        <Badge variant="outline">{categoryLabel[term.category]}</Badge>
        <Badge variant="outline">{difficultyLabel[term.difficulty]}</Badge>
      </div>

      <h1 className="mb-1 text-2xl font-bold">{term.term}</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        {term.termEn}
        {term.abbreviation && ` (${term.abbreviation})`}
      </p>

      <MarkdownContent content={term.fullDescription} className="mb-8" />

      {getGlossaryIllustration(slug) && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-sm">図解</CardTitle>
          </CardHeader>
          <CardContent>
            {getGlossaryIllustration(slug)}
          </CardContent>
        </Card>
      )}

      {term.formula && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-sm">計算式</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-center py-2">
              <TexFormula tex={term.formula} />
            </div>
          </CardContent>
        </Card>
      )}

      {term.example && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-sm">具体例</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-foreground/90">{term.example}</p>
          </CardContent>
        </Card>
      )}

      {relatedTermObjects.length > 0 && (
        <div>
          <h2 className="mb-3 text-lg font-semibold">関連用語</h2>
          <div className="flex flex-wrap gap-2">
            {relatedTermObjects.map(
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
        </div>
      )}

      <CompletionButton type="glossary" slug={slug} />
    </div>
  );
}
