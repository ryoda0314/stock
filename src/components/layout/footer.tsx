import { TrendingUp } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="flex flex-col items-center gap-4 md:flex-row md:justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <TrendingUp className="h-4 w-4" />
            <span>株式学習ナビ</span>
          </div>
          <p className="text-xs text-muted-foreground">
            ※ 当サイトは学習目的です。実際の投資判断は自己責任で行ってください。
          </p>
        </div>
      </div>
    </footer>
  );
}
