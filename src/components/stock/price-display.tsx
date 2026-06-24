import { cn } from "@/lib/utils/cn";
import { formatPrice, formatChange, formatPercent } from "@/lib/utils/format";
import type { Currency } from "@/lib/types/stock";

interface PriceDisplayProps {
  price: number;
  change: number;
  changePercent: number;
  currency: Currency;
  size?: "sm" | "md" | "lg";
}

export function PriceDisplay({
  price,
  change,
  changePercent,
  currency,
  size = "md",
}: PriceDisplayProps) {
  const isPositive = change >= 0;

  return (
    <div className="flex flex-col">
      <span
        className={cn(
          "font-semibold",
          size === "sm" && "text-sm",
          size === "md" && "text-lg",
          size === "lg" && "text-2xl"
        )}
      >
        {formatPrice(price, currency)}
      </span>
      <span
        className={cn(
          "text-sm font-medium",
          isPositive ? "text-gain" : "text-loss"
        )}
      >
        {formatChange(change, currency)} ({formatPercent(changePercent)})
      </span>
    </div>
  );
}
