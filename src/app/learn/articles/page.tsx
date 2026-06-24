import Link from "next/link";
import { Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { articles } from "@/lib/data/articles";
import { CompletionCheck } from "@/components/learn/completion-check";

const difficultyLabel = {
  beginner: "初級",
  intermediate: "中級",
  advanced: "上級",
};

export const metadata = {
  title: "記事一覧 - 株式学習ナビ",
};

export default function ArticlesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">記事一覧</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <Link key={article.slug} href={`/learn/articles/${article.slug}`}>
            <Card className="h-full p-5 transition-colors hover:border-primary/50">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="outline" className="text-xs">
                  {difficultyLabel[article.difficulty]}
                </Badge>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {article.readingTimeMinutes}分
                </span>
              </div>
              <h3 className="font-semibold text-sm mb-2 flex items-center gap-1.5">
                <CompletionCheck type="article" slug={article.slug} />
                {article.title}
              </h3>
              <p className="text-xs text-muted-foreground line-clamp-2">
                {article.summary}
              </p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
