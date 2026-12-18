import { useState } from "react";
import { Brain, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MemoryItem {
  id: string;
  fact: string;
}

export interface MemoryChipsProps {
  memories: MemoryItem[];
  title?: string;
  onRemove?: (id: string) => void;
  onAdd?: (fact: string) => void;
  className?: string;
}

export function MemoryChips({
  memories,
  title = "Student Context Memory",
  onRemove,
  onAdd,
  className,
}: MemoryChipsProps) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");

  function submitAdd() {
    const trimmed = draft.trim();
    if (!trimmed) {
      setAdding(false);
      return;
    }
    onAdd?.(trimmed);
    setDraft("");
    setAdding(false);
  }

  return (
    <div className={cn("w-full rounded-2xl border border-border bg-card p-4 shadow-xs", className)}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <Brain className="size-4 text-primary" />
          <h3 className="text-xs font-semibold text-foreground">{title}</h3>
        </span>
        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
          {memories.length} active
        </span>
      </div>

      <ul className="flex flex-wrap gap-1.5">
        {memories.map((memory) => (
          <li key={memory.id}>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 py-1 pl-2.5 pr-1.5 text-xs text-foreground">
              <span>{memory.fact}</span>
              <button
                type="button"
                aria-label={`Forget: ${memory.fact}`}
                onClick={() => onRemove?.(memory.id)}
                className="grid size-4 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-foreground cursor-pointer"
              >
                <X className="size-2.5" />
              </button>
            </span>
          </li>
        ))}

        {onAdd && !adding && (
          <li>
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="inline-flex items-center gap-1 rounded-full border border-dashed border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-foreground cursor-pointer"
            >
              <Plus className="size-3" />
              Add context
            </button>
          </li>
        )}
      </ul>

      {adding && (
        <div className="mt-2.5 flex items-center gap-1.5">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                submitAdd();
              } else if (e.key === "Escape") {
                setAdding(false);
                setDraft("");
              }
            }}
            placeholder="e.g. Exam in 14 days, 2 hrs/day"
            autoFocus
            className="flex-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-primary"
          />
          <button
            type="button"
            onClick={submitAdd}
            className="rounded-lg bg-primary px-2.5 py-1.5 text-xs font-medium text-primary-foreground cursor-pointer"
          >
            Save
          </button>
        </div>
      )}

      {memories.length === 0 && !adding && (
        <p className="mt-2 text-xs text-muted-foreground">
          No active memories. Share your subject, academic year, or daily study hours to personalize responses.
        </p>
      )}
    </div>
  );
}

export default MemoryChips;
