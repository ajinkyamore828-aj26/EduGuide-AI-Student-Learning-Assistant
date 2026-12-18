import { useState } from "react";
import { ArrowRight, Check, GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PlanStep } from "./types";

export interface AgentPlanProps {
  title?: string;
  steps: PlanStep[];
  runLabel?: string;
  onRun?: (enabledStepIds: string[]) => void;
  className?: string;
}

export function AgentPlan({
  title = "Study Plan Sequence",
  steps,
  runLabel = "Apply to My Study Planner",
  onRun,
  className,
}: AgentPlanProps) {
  const [disabled, setDisabled] = useState<Set<string>>(new Set());
  const enabledCount = steps.length - disabled.size;

  function toggle(id: string) {
    setDisabled((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className={cn("w-full rounded-xl border border-border bg-background/70 shadow-xs", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
        <h4 className="text-xs font-semibold text-foreground">{title}</h4>
        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
          {enabledCount}/{steps.length} modules
        </span>
      </div>

      <ol className="space-y-0.5 px-2 py-1.5">
        {steps.map((step, index) => {
          const off = disabled.has(step.id);
          return (
            <li key={step.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={!off}
                onClick={() => toggle(step.id)}
                className={cn(
                  "group flex w-full items-start gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-muted/60 cursor-pointer",
                  off && "opacity-45",
                )}
              >
                <GripVertical className="mt-0.5 size-3 shrink-0 text-muted-foreground/40 group-hover:text-muted-foreground" />
                <span
                  aria-hidden
                  className={cn(
                    "mt-0.5 grid size-4 shrink-0 place-items-center rounded-[5px] border transition-colors",
                    off
                      ? "border-border bg-card"
                      : "border-primary bg-primary text-primary-foreground",
                  )}
                >
                  <Check className={cn("size-2.5 transition-transform", off ? "scale-0" : "scale-100")} strokeWidth={3} />
                </span>
                <span className="min-w-0">
                  <span
                    className={cn(
                      "block text-xs font-medium text-foreground",
                      off && "line-through decoration-muted-foreground",
                    )}
                  >
                    <span className="mr-1.5 font-mono text-[10.5px] tabular-nums text-primary">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {step.title}
                  </span>
                  {step.detail && (
                    <span className="mt-0.5 block text-[11.5px] leading-relaxed text-muted-foreground">
                      {step.detail}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {onRun && (
        <div className="border-t border-border px-3 py-2.5">
          <button
            type="button"
            disabled={enabledCount === 0}
            onClick={() => onRun(steps.filter((step) => !disabled.has(step.id)).map((step) => step.id))}
            className="group flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary py-2 text-xs font-medium text-primary-foreground transition-all active:scale-[0.98] disabled:opacity-35 cursor-pointer"
          >
            {runLabel}
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default AgentPlan;
