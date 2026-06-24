"use client";

import { useState, useEffect } from "react";
import { Check } from "lucide-react";
import { getCompletedSlugs } from "@/lib/store/progress-store";

interface RoadmapProgressProps {
  items: { slug: string; type: "article" | "glossary" }[];
}

export function RoadmapItemCheck({ slug, type }: { slug: string; type: "article" | "glossary" }) {
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const slugs = getCompletedSlugs(type);
    setCompleted(slugs.includes(slug));
  }, [slug, type]);

  if (!completed) return null;

  return <Check className="h-3.5 w-3.5 text-green-500 shrink-0" />;
}

export function RoadmapLevelProgress({ items }: RoadmapProgressProps) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const glossarySlugs = getCompletedSlugs("glossary");
    const articleSlugs = getCompletedSlugs("article");
    let c = 0;
    for (const item of items) {
      const slugs = item.type === "article" ? articleSlugs : glossarySlugs;
      if (slugs.includes(item.slug)) c++;
    }
    setCount(c);
  }, [items]);

  if (count === 0) return null;

  return (
    <span className="text-xs text-muted-foreground ml-2">
      {count}/{items.length} 完了
    </span>
  );
}
