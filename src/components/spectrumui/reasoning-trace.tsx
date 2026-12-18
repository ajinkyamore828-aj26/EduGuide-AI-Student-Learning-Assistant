import { useEffect, useRef, useState } from "react";
import { BrainCircuit, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReasoningStep } from "./types";

export interface ReasoningTraceProps {
  steps: ReasoningStep[];
  status: "thinking" | "complete";
  durationMs?: number;
  defaultOpen?: boolean;
  className?: string;
}

function useThinkingClock(active: boolean) {
  const [ds, setDs] = useState(0);
  const wasActive = useRef(active);

  useEffect(() => {
    if (active && !wasActive.current) setDs(0);
    wasActive.current = active;
    if (!active) return;
    const t = setInterval(() => setDs((d) => d + 1), 100);
    return () => clearInterval(t);
  }, [active]);

  return ds / 10;
}

export function ReasoningTrace({
  steps,
  status,
  durationMs,
  defaultOpen = false,
  className,
}: ReasoningTraceProps) {
  const [open, setOpen] = useState(defaultOpen);
  const thinking = status === "thinking";
  const elapsed = useThinkingClock(thinking);

  const seconds = thinking
    ? elapsed.toFixed(1)
    : ((durationMs ?? 420) / 1000).toFixed(2);

  return (
    <div className={cn("w-full text-xs", className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="group flex items-center gap-2 rounded-lg py-1 text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
      >
        <BrainCircuit aria-hidden className="size-3.5 text-primary" />
        <span className="font-medium">
          {thinking ? "Analyzing pedagogical path..." : `Pedagogical reasoning (${seconds}s)`}
        </span>
        <ChevronDown
          aria-hidden
          className={cn(
            "size-3.5 text-muted-foreground transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      <div
        className="grid transition-[grid-template-rows] duration-200 ease-out"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <div className="ml-1.5 mt-1 border-l border-border pb-1 pl-3.5 pt-1">
            <ol className="space-y-2">
              {steps.map((step, i) => (
                <li key={step.id} className="flex gap-2.5 leading-relaxed text-muted-foreground">
                  <span className="font-mono text-[11px] tabular-nums text-primary/80">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{step.content}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReasoningTrace;
