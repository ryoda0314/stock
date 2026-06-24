"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Search, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { glossaryTerms } from "@/lib/data/glossary-terms";
import { isCompleted } from "@/lib/store/progress-store";
import type { ContentCategory } from "@/lib/types/glossary";

const categories: { value: ContentCategory | "all"; label: string }[] = [
  { value: "all", label: "すべて" },
  { value: "fundamental", label: "ファンダメンタル" },
  { value: "technical", label: "テクニカル" },
  { value: "candlestick", label: "ローソク足" },
  { value: "chart-patterns", label: "チャートパターン" },
  { value: "order-types", label: "注文方法" },
  { value: "risk-management", label: "リスク管理" },
  { value: "market-basics", label: "市場の基本" },
  { value: "japan-market", label: "日本市場" },
  { value: "economics", label: "経済指標" },
];

const difficultyLabel = {
  beginner: "初級",
  intermediate: "中級",
  advanced: "上級",
};

export default function GlossaryPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<ContentCategory | "all">("all");
  const [completedSlugs, setCompletedSlugs] = useState<Set<string>>(new Set());

  useEffect(() => {
    const slugs = new Set<string>();
    for (const term of glossaryTerms) {
      if (isCompleted("glossary", term.slug)) slugs.add(term.slug);
    }
    setCompletedSlugs(slugs);
  }, []);

  const filtered = useMemo(() => {
    return glossaryTerms.filter((term) => {
      const matchesCategory = category === "all" || term.category === category;
      const matchesSearch =
        !search ||
        term.term.toLowerCase().includes(search.toLowerCase()) ||
        term.termEn.toLowerCase().includes(search.toLowerCase()) ||
        (term.abbreviation &&
          term.abbreviation.toLowerCase().includes(search.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [search, category]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">用語集</h1>

      <div className="mb-4 relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="用語を検索..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      <Tabs
        defaultValue="all"
        onValueChange={(v) => setCategory(v as ContentCategory | "all")}
      >
        <TabsList className="mb-4 flex-wrap h-auto gap-1">
          {categories.map((cat) => (
            <TabsTrigger key={cat.value} value={cat.value}>
              {cat.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map((cat) => (
          <TabsContent key={cat.value} value={cat.value}>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((term) => (
                <Link key={term.slug} href={`/learn/glossary/${term.slug}`}>
                  <Card className="h-full p-4 transition-colors hover:border-primary/50">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-sm flex items-center gap-1.5">
                        {completedSlugs.has(term.slug) && <Check className="h-3.5 w-3.5 text-green-500 shrink-0" />}
                        {term.term}
                      </h3>
                      <Badge variant="outline" className="text-xs shrink-0 ml-2">
                        {difficultyLabel[term.difficulty]}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {term.shortDescription}
                    </p>
                  </Card>
                </Link>
              ))}
              {filtered.length === 0 && (
                <p className="col-span-full text-center text-muted-foreground py-8">
                  該当する用語が見つかりません
                </p>
              )}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
