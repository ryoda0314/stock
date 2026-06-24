import Link from "next/link";
import {
  BarChart3,
  TrendingUp,
  CandlestickChart,
  ShoppingCart,
  Shield,
  Award,
  Landmark,
  Shapes,
  Globe,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { quizCategories } from "@/lib/data/quiz-questions";

const iconMap: Record<string, React.ReactNode> = {
  BarChart3: <BarChart3 className="h-5 w-5" />,
  TrendingUp: <TrendingUp className="h-5 w-5" />,
  CandlestickChart: <CandlestickChart className="h-5 w-5" />,
  ShoppingCart: <ShoppingCart className="h-5 w-5" />,
  Shield: <Shield className="h-5 w-5" />,
  Award: <Award className="h-5 w-5" />,
  Landmark: <Landmark className="h-5 w-5" />,
  Shapes: <Shapes className="h-5 w-5" />,
  Globe: <Globe className="h-5 w-5" />,
};

const difficultyLabel = {
  beginner: "初級",
  intermediate: "中級",
  advanced: "上級",
};

export const metadata = {
  title: "クイズ - 株式学習ナビ",
};

export default function QuizPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold">クイズ</h1>
      <p className="mb-8 text-sm text-muted-foreground">
        カテゴリを選んで知識をテストしよう
      </p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {quizCategories.map((cat) => (
          <Link key={cat.id} href={`/quiz/${cat.id}`}>
            <Card className="h-full transition-colors hover:border-primary/50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    {iconMap[cat.icon] || <Award className="h-5 w-5" />}
                  </div>
                  <Badge variant="outline">{difficultyLabel[cat.difficulty]}</Badge>
                </div>
                <CardTitle className="text-base">{cat.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground mb-2">
                  {cat.description}
                </p>
                <p className="text-xs text-muted-foreground">
                  {cat.questionCount}問
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
