import { CornerDownLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Citation, SuggestedPrompt } from "./types";

export interface StreamingTextProps {
  text: string;
  streaming?: boolean;
  citations?: Citation[];
  followUps?: SuggestedPrompt[];
  onFollowUp?: (prompt: SuggestedPrompt) => void;
  className?: string;
}

export function StreamingText({
  text,
  streaming = false,
  citations = [],
  followUps = [],
  onFollowUp,
  className,
}: StreamingTextProps) {
  const paragraphs = text.split("\n\n");

  return (
    <div className={cn("w-full text-sm", className)}>
      <div className="space-y-2.5">
        {paragraphs.map((para, pIdx) => {
          const parts = para.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[\d+\])/g).filter(Boolean);
          return (
            <p key={pIdx} className="leading-relaxed text-foreground/90 whitespace-pre-line">
              {parts.map((part, index) => {
                if (part.startsWith("**") && part.endsWith("**")) {
                  return (
                    <strong key={index} className="font-semibold text-foreground">
                      {part.slice(2, -2)}
                    </strong>
                  );
                }
                if (part.startsWith("*") && part.endsWith("*")) {
                  return (
                    <em key={index} className="italic text-foreground">
                      {part.slice(1, -1)}
                    </em>
                  );
                }
                if (part.startsWith("`") && part.endsWith("`")) {
                  return (
                    <code
                      key={index}
                      className="rounded bg-muted px-1 py-0.5 font-mono text-[12px] text-foreground"
                    >
                      {part.slice(1, -1)}
                    </code>
                  );
                }
                if (/^\[\d+\]$/.test(part)) {
                  return (
                    <sup
                      key={index}
                      className="ml-0.5 inline-flex size-3.5 items-center justify-center rounded bg-accent font-mono text-[9px] font-semibold text-accent-foreground"
                    >
                      {part.slice(1, -1)}
                    </sup>
                  );
                }
                return <span key={index}>{part}</span>;
              })}
            </p>
          );
        })}
      </div>

      {!streaming && citations.length > 0 && (
        <div className="mt-3.5 border-t border-border/70 pt-3">
          <p className="mb-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Grounded Educational Sources
          </p>
          <ul className="space-y-1.5">
            {citations.map((citation) => (
              <li key={citation.id} className="flex items-baseline gap-2 text-xs leading-relaxed">
                <span className="grid size-4 shrink-0 place-items-center rounded bg-accent font-mono text-[9px] font-semibold text-accent-foreground">
                  {citation.index}
                </span>
                <a
                  href={citation.url}
                  target="_blank"
                  rel="noreferrer"
                  className="min-w-0 hover:underline"
                >
                  <span className="font-medium text-foreground">{citation.title}</span>
                  <span className="ml-1.5 font-mono text-[10.5px] text-muted-foreground">
                    {new URL(citation.url).hostname}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!streaming && followUps.length > 0 && (
        <div className="mt-4">
          <p className="mb-1 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Suggested Follow-ups
          </p>
          <ul>
            {followUps.map((prompt) => (
              <li key={prompt.id}>
                <button
                  type="button"
                  onClick={() => onFollowUp?.(prompt)}
                  className="group flex w-full items-center gap-2 border-b border-border/60 py-2 text-left text-xs text-muted-foreground transition-colors last:border-b-0 hover:text-foreground cursor-pointer"
                >
                  <CornerDownLeft className="size-3.5 text-muted-foreground/70 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary" />
                  <span>{prompt.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default StreamingText;
