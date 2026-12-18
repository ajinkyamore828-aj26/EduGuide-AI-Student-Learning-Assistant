import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, ChevronRight, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ChecklistStep {
  id: string;
  title: string;
  detail: string;
  duration: string;
  isCompleted: boolean;
}

interface OnboardingChecklistProps {
  steps: ChecklistStep[];
  title?: string;
  onToggleStep?: (id: string) => void;
  className?: string;
}

export function OnboardingChecklist({
  steps,
  title = "Weekly Learning Roadmap",
  onToggleStep,
  className,
}: OnboardingChecklistProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const completedCount = steps.filter((s) => s.isCompleted).length;
  const totalSteps = Math.max(steps.length, 1);

  return (
    <motion.div
      layout
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={cn(
        "w-full bg-card text-card-foreground border border-border rounded-2xl shadow-xs overflow-hidden",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-center justify-between gap-3 cursor-pointer select-none text-left hover:bg-muted/30 transition-colors"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <motion.div
            animate={{ rotate: isExpanded ? 0 : 180 }}
            className="size-7 rounded-md flex items-center justify-center text-muted-foreground shrink-0"
          >
            <ChevronUp className="size-4" />
          </motion.div>
          <span className="font-semibold text-foreground text-sm truncate">{title}</span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex gap-1" aria-hidden>
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "h-3.5 w-1 rounded-full transition-colors duration-300",
                  i < Math.round((completedCount / totalSteps) * 12) ? "bg-primary" : "bg-muted",
                )}
              />
            ))}
          </div>
          <span className="font-mono text-xs font-semibold tabular-nums text-muted-foreground min-w-9 text-right">
            {completedCount}/{steps.length}
          </span>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="border-t border-border bg-background/50"
          >
            <div className="p-2 space-y-1">
              {steps.map((step, index) => (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => onToggleStep?.(step.id)}
                  className="w-full group flex items-center justify-between gap-3 py-2.5 px-3 hover:bg-muted/60 rounded-xl cursor-pointer transition-colors text-left"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {step.isCompleted ? (
                      <div className="mt-0.5 size-5 rounded-full bg-primary flex items-center justify-center shrink-0">
                        <Check className="size-3 text-primary-foreground" strokeWidth={3} />
                      </div>
                    ) : (
                      <div className="mt-0.5 size-5 rounded-full border-2 border-border flex items-center justify-center font-mono text-[10px] font-bold text-muted-foreground shrink-0">
                        {index + 1}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p
                        className={cn(
                          "text-xs font-semibold truncate",
                          step.isCompleted ? "text-muted-foreground line-through" : "text-foreground",
                        )}
                      >
                        {step.title}
                      </p>
                      <p className="text-[11.5px] text-muted-foreground line-clamp-1">{step.detail}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-[10.5px] rounded-md border border-border bg-card px-2 py-0.5 text-muted-foreground">
                      {step.duration}
                    </span>
                    {!step.isCompleted && <ChevronRight className="size-3.5 text-muted-foreground" />}
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default OnboardingChecklist;
