"use client";

import { useState, useEffect } from "react";
import { Check } from "lucide-react";
import { isCompleted, toggleCompletion } from "@/lib/store/progress-store";

interface CompletionButtonProps {
  type: "glossary" | "article";
  slug: string;
}

export function CompletionButton({ type, slug }: CompletionButtonProps) {
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    setCompleted(isCompleted(type, slug));
  }, [type, slug]);

  const handleClick = () => {
    const newState = toggleCompletion(type, slug);
    setCompleted(newState);
  };

  return (
    <button
      onClick={handleClick}
      className={`mt-8 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
        completed
          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
          : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
      }`}
    >
      <Check className={`h-4 w-4 ${completed ? "" : "opacity-40"}`} />
      {completed ? "学習完了" : "完了にする"}
    </button>
  );
}
