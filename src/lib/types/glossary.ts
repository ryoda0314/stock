export type DifficultyLevel = "beginner" | "intermediate" | "advanced";

export type ContentCategory =
  | "fundamental"
  | "technical"
  | "candlestick"
  | "chart-patterns"
  | "market-basics"
  | "order-types"
  | "risk-management"
  | "japan-market"
  | "economics";

export interface GlossaryTerm {
  slug: string;
  term: string;
  termEn: string;
  abbreviation?: string;
  category: ContentCategory;
  difficulty: DifficultyLevel;
  shortDescription: string;
  fullDescription: string;
  formula?: string;
  example?: string;
  relatedTerms: string[];
}

export interface Article {
  slug: string;
  title: string;
  summary: string;
  category: ContentCategory;
  difficulty: DifficultyLevel;
  content: string;
  readingTimeMinutes: number;
  relatedTermSlugs: string[];
  relatedArticleSlugs: string[];
}
