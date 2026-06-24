"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";
import { quizQuestions, quizCategories } from "@/lib/data/quiz-questions";

export default function QuizSessionPage() {
  const params = useParams();
  const router = useRouter();
  const categoryId = params.category as string;

  const category = quizCategories.find((c) => c.id === categoryId);
  const questions = quizQuestions[categoryId] || [];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [startTime] = useState(Date.now());
  const [results, setResults] = useState<
    { questionId: string; correct: boolean; selectedId: string }[]
  >([]);

  if (!category || questions.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 text-center">
        <p className="text-muted-foreground">クイズが見つかりません</p>
        <Link href="/quiz" className="text-primary text-sm hover:underline">
          クイズ一覧に戻る
        </Link>
      </div>
    );
  }

  const question = questions[currentIndex];
  const isCorrect = selectedId === question.correctChoiceId;

  const handleSelect = (choiceId: string) => {
    if (answered) return;
    setSelectedId(choiceId);
    setAnswered(true);
    const correct = choiceId === question.correctChoiceId;
    if (correct) setCorrectCount((c) => c + 1);
    setResults((r) => [
      ...r,
      { questionId: question.id, correct, selectedId: choiceId },
    ]);
  };

  const handleNext = () => {
    if (currentIndex + 1 >= questions.length) {
      setFinished(true);
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedId(null);
      setAnswered(false);
    }
  };

  if (finished) {
    const elapsed = Math.round((Date.now() - startTime) / 1000);
    const score = Math.round((correctCount / questions.length) * 100);
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold">結果: {category.name}</h1>

        <Card className="p-6 mb-6 text-center">
          <div className="text-4xl font-bold mb-2">
            {score}
            <span className="text-lg text-muted-foreground">点</span>
          </div>
          <p className="text-muted-foreground text-sm">
            {questions.length}問中 {correctCount}問正解 / {elapsed}秒
          </p>
        </Card>

        <div className="space-y-3 mb-6">
          {results.map((r, i) => {
            const q = questions[i];
            return (
              <Card
                key={r.questionId}
                className={cn(
                  "p-4",
                  r.correct ? "border-gain/30" : "border-loss/30"
                )}
              >
                <div className="flex items-start gap-2">
                  {r.correct ? (
                    <CheckCircle2 className="h-4 w-4 text-gain mt-0.5 shrink-0" />
                  ) : (
                    <XCircle className="h-4 w-4 text-loss mt-0.5 shrink-0" />
                  )}
                  <div>
                    <p className="text-sm font-medium mb-1">
                      Q{i + 1}. {q.question}
                    </p>
                    {!r.correct && (
                      <p className="text-xs text-muted-foreground">
                        正解:{" "}
                        {q.choices.find((c) => c.id === q.correctChoiceId)?.text}
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="flex gap-3">
          <Button onClick={() => router.push("/quiz")}>他のクイズを選ぶ</Button>
          <Button
            variant="outline"
            onClick={() => {
              setCurrentIndex(0);
              setSelectedId(null);
              setAnswered(false);
              setCorrectCount(0);
              setFinished(false);
              setResults([]);
            }}
          >
            もう一度挑戦
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/quiz"
        className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> クイズ一覧
      </Link>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-lg font-bold">{category.name}</h1>
        <span className="text-sm text-muted-foreground">
          {currentIndex + 1} / {questions.length}
        </span>
      </div>

      {/* Progress bar */}
      <div className="mb-6 h-1.5 w-full rounded-full bg-muted">
        <div
          className="h-1.5 rounded-full bg-primary transition-all"
          style={{
            width: `${((currentIndex + 1) / questions.length) * 100}%`,
          }}
        />
      </div>

      <Card className="p-6 mb-4">
        <p className="font-medium mb-6">{question.question}</p>

        <div className="space-y-2">
          {question.choices.map((choice) => {
            let style = "border-border hover:border-primary/50";
            if (answered) {
              if (choice.id === question.correctChoiceId) {
                style = "border-gain bg-gain/5";
              } else if (
                choice.id === selectedId &&
                choice.id !== question.correctChoiceId
              ) {
                style = "border-loss bg-loss/5";
              }
            } else if (choice.id === selectedId) {
              style = "border-primary";
            }

            return (
              <button
                key={choice.id}
                onClick={() => handleSelect(choice.id)}
                disabled={answered}
                className={cn(
                  "w-full text-left rounded-lg border p-3 text-sm transition-colors",
                  style,
                  !answered && "cursor-pointer"
                )}
              >
                {choice.text}
              </button>
            );
          })}
        </div>
      </Card>

      {answered && (
        <Card className={cn("p-4 mb-4", isCorrect ? "border-gain/30" : "border-loss/30")}>
          <div className="flex items-center gap-2 mb-2">
            {isCorrect ? (
              <Badge variant="gain">正解</Badge>
            ) : (
              <Badge variant="loss">不正解</Badge>
            )}
          </div>
          <p className="text-sm text-foreground/90">{question.explanation}</p>
          {question.relatedTermSlug && (
            <Link
              href={`/learn/glossary/${question.relatedTermSlug}`}
              className="mt-2 inline-block text-xs text-primary hover:underline"
            >
              関連用語を見る →
            </Link>
          )}
        </Card>
      )}

      {answered && (
        <Button onClick={handleNext} className="w-full">
          {currentIndex + 1 >= questions.length ? "結果を見る" : "次の問題"}
        </Button>
      )}
    </div>
  );
}
