import { BookOpenCheck, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Insight {
  id: string;
  label: string;
  value: string;
  change?: number;
  spark?: number[];
  note?: string;
}

export interface InsightCardsProps {
  insights: Insight[];
  className?: string;
}

export function InsightCards({ insights, className }: InsightCardsProps) {
  return (
    <div className={cn("grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {insights.map((insight) => {
        const positive = (insight.change ?? 0) >= 0;
        return (
          <div
            key={insight.id}
            className="rounded-2xl border border-border bg-card p-4 shadow-xs transition-colors hover:border-primary/40"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-muted-foreground">{insight.label}</p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums tracking-tight text-foreground">
                  {insight.value}
                </p>
              </div>
              {insight.spark && insight.spark.length > 0 && (
                <span aria-hidden className="flex h-8 items-end gap-[2.5px]">
                  {insight.spark.map((point, index) => (
                    <span
                      key={index}
                      className={cn(
                        "w-[3.5px] rounded-sm",
                        index === insight.spark!.length - 1 ? "bg-primary" : "bg-border",
                      )}
                      style={{ height: `${Math.max(14, Math.min(100, point))}%` }}
                    />
                  ))}
                </span>
              )}
            </div>

            {insight.change !== undefined && (
              <p
                className={cn(
                  "mt-2 flex items-center gap-1 font-mono text-[11px] tabular-nums",
                  positive ? "text-teal-700 dark:text-teal-400" : "text-amber-700 dark:text-amber-400",
                )}
              >
                {positive ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
                {positive ? "+" : ""}
                {insight.change}%
              </p>
            )}

            {insight.note && (
              <p className="mt-2.5 flex items-start gap-1.5 border-t border-border/70 pt-2.5 text-[11.5px] leading-relaxed text-muted-foreground">
                <BookOpenCheck className="mt-0.5 size-3.5 shrink-0 text-primary" />
                <span>{insight.note}</span>
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default InsightCards;
