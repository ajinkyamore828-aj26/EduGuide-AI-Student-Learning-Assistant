import { useState } from "react";
import { Check, Compass, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SuggestionBannerProps {
  suggestion: string;
  detail?: string;
  applyLabel?: string;
  onApply?: () => void;
  onDismiss?: () => void;
  className?: string;
}

export function SuggestionBanner({
  suggestion,
  detail,
  applyLabel = "Apply",
  onApply,
  onDismiss,
  className,
}: SuggestionBannerProps) {
  const [state, setState] = useState<"open" | "applied" | "dismissed">("open");

  if (state === "dismissed") return null;

  if (state === "applied") {
    return (
      <div
        role="status"
        className={cn(
          "inline-flex items-center gap-2 rounded-full border border-primary/20 bg-accent px-3 py-1.5 text-xs font-medium text-accent-foreground",
          className,
        )}
      >
        <Check className="size-3.5" strokeWidth={2.5} />
        <span>Applied — {suggestion}</span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex w-full items-start gap-2.5 rounded-xl border border-border bg-card py-2.5 pl-3 pr-2.5 shadow-xs",
        className,
      )}
    >
      <Compass className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />

      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-foreground">{suggestion}</p>
        {detail && <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">{detail}</p>}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          aria-label="Dismiss suggestion"
          onClick={() => {
            setState("dismissed");
            onDismiss?.();
          }}
          className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
        >
          <X className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setState("applied");
            onApply?.();
          }}
          className="rounded-lg bg-primary px-2.5 py-1.5 text-xs font-medium text-primary-foreground transition-transform active:scale-[0.97] cursor-pointer"
        >
          {applyLabel}
        </button>
      </div>
    </div>
  );
}

export default SuggestionBanner;
