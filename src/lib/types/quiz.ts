import type { ContentCategory, DifficultyLevel } from "./glossary";

export type QuestionType = "multiple-choice" | "true-false";

export interface QuizChoice {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  category: ContentCategory;
  difficulty: DifficultyLevel;
  questionType: QuestionType;
  question: string;
  choices: QuizChoice[];
  correctChoiceId: string;
  explanation: string;
  relatedTermSlug?: string;
}

export interface QuizCategory {
  id: string;
  name: string;
  description: string;
  category: ContentCategory;
  difficulty: DifficultyLevel;
  questionCount: number;
  icon: string;
}

export interface QuizSession {
  categoryId: string;
  questions: QuizQuestion[];
  currentIndex: number;
  answers: Record<string, string>;
  startedAt: string;
  completedAt?: string;
}

export interface QuizResult {
  categoryId: string;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  timeSpentSeconds: number;
  questionResults: {
    questionId: string;
    selectedChoiceId: string;
    isCorrect: boolean;
  }[];
}
