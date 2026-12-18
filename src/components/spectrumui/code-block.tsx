import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Copy, FileCode2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CodeBlockProps {
  code: string;
  filename?: string;
  language?: string;
  collapsedLines?: number;
  className?: string;
}

export function CodeBlock({
  code,
  filename,
  language = "java",
  collapsedLines = 10,
  className,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const lines = code.replace(/\n$/, "").split("\n");
  const collapsible = lines.length > collapsedLines;
  const visible = expanded || !collapsible ? lines : lines.slice(0, collapsedLines);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  }

  return (
    <figure className={cn("w-full overflow-hidden rounded-xl border border-border bg-muted/40", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-border bg-card px-3 py-1.5">
        <span className="flex min-w-0 items-center gap-1.5">
          <FileCode2 className="size-3.5 shrink-0 text-primary" />
          <span className="truncate font-mono text-[11px] text-muted-foreground">
            {filename ?? language}
          </span>
        </span>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Code copied" : "Copy code"}
          className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
        >
          {copied ? <Check className="size-3.5 text-primary" /> : <Copy className="size-3.5" />}
        </button>
      </div>

      <div className="overflow-x-auto py-2.5" tabIndex={0} aria-label={filename ?? "Code"}>
        {visible.map((line, index) => (
          <div key={index} className="flex whitespace-nowrap px-3 font-mono text-xs leading-relaxed">
            <span aria-hidden className="mr-3 w-5 select-none text-right tabular-nums text-muted-foreground/50">
              {index + 1}
            </span>
            <span className="text-foreground">{line || " "}</span>
          </div>
        ))}
      </div>

      {collapsible && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
          className="flex w-full items-center justify-center gap-1 border-t border-border bg-card/60 py-1.5 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
        >
          {expanded ? "Collapse snippet" : `Show ${lines.length - collapsedLines} more lines`}
          <ChevronDown className={cn("size-3 transition-transform", expanded && "rotate-180")} />
        </button>
      )}
    </figure>
  );
}

export default CodeBlock;
