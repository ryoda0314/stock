"use client";

import { useState, useEffect } from "react";
import { Check } from "lucide-react";
import { isCompleted } from "@/lib/store/progress-store";

export function CompletionCheck({ type, slug }: { type: "glossary" | "article"; slug: string }) {
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    setCompleted(isCompleted(type, slug));
  }, [type, slug]);

  if (!completed) return null;

  return <Check className="h-3.5 w-3.5 text-green-500 shrink-0" />;
}
