import { useRef, useState } from "react";
import { ArrowUp, Check, ChevronDown, Paperclip, Square, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Attachment, ModelOption } from "./types";

export interface PromptComposerProps {
  placeholder?: string;
  models?: ModelOption[];
  defaultModelId?: string;
  onModelChange?: (modelId: string) => void;
  attachments?: Attachment[];
  onRemoveAttachment?: (id: string) => void;
  onAttach?: () => void;
  onSend?: (text: string, modelId?: string) => void;
  onStop?: () => void;
  isGenerating?: boolean;
  maxLength?: number;
  className?: string;
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function PromptComposer({
  placeholder = "Ask an academic concept, request a study schedule, or test scope guardrails...",
  models = [],
  defaultModelId,
  onModelChange,
  attachments = [],
  onRemoveAttachment,
  onAttach,
  onSend,
  onStop,
  isGenerating = false,
  maxLength = 2000,
  className,
}: PromptComposerProps) {
  const [value, setValue] = useState("");
  const [modelId, setModelId] = useState(defaultModelId ?? models[0]?.id);
  const [pickerOpen, setPickerOpen] = useState(false);
  const textarea = useRef<HTMLTextAreaElement>(null);

  const activeModel = models.find((model) => model.id === modelId);
  const canSend = value.trim().length > 0 && !isGenerating;

  function submit() {
    if (!canSend) return;
    onSend?.(value.trim(), modelId);
    setValue("");
    if (textarea.current) textarea.current.style.height = "auto";
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className={cn(
        "w-full rounded-2xl border border-border bg-card shadow-xs transition-colors duration-150 focus-within:border-primary/50",
        className,
      )}
    >
      {attachments.length > 0 && (
        <ul className="flex flex-wrap gap-1.5 px-3 pt-3">
          {attachments.map((attachment) => (
            <li
              key={attachment.id}
              className="flex items-center gap-1.5 rounded-lg border border-border bg-muted/60 py-1 pl-2 pr-1"
            >
              <Paperclip className="size-3 text-muted-foreground" />
              <span className="max-w-[160px] truncate text-xs font-medium text-foreground">
                {attachment.name}
              </span>
              <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                {formatSize(attachment.size)}
              </span>
              <button
                type="button"
                aria-label={`Remove ${attachment.name}`}
                onClick={() => onRemoveAttachment?.(attachment.id)}
                className="grid size-4 place-items-center rounded text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
              >
                <X className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="px-3.5 pt-3">
        <textarea
          ref={textarea}
          value={value}
          rows={2}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-label="Prompt"
          onChange={(event) => {
            setValue(event.target.value);
            event.target.style.height = "auto";
            event.target.style.height = `${Math.min(event.target.scrollHeight, 132)}px`;
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              submit();
            }
          }}
          className="max-h-[132px] w-full resize-none bg-transparent text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>

      <div className="flex items-center justify-between gap-2 px-2.5 pb-2.5 pt-1.5">
        <div className="flex min-w-0 items-center gap-1">
          {onAttach && (
            <button
              type="button"
              aria-label="Attach syllabus notes"
              onClick={onAttach}
              className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <Paperclip className="size-4" />
            </button>
          )}

          {models.length > 0 && (
            <div className="relative min-w-0">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={pickerOpen}
                onClick={() => setPickerOpen((open) => !open)}
                className="flex min-w-0 items-center gap-1 rounded-lg px-2.5 py-1.5 font-mono text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <span className="truncate">{activeModel?.name ?? "Tutor Mode"}</span>
                <ChevronDown
                  className={cn(
                    "size-3.5 shrink-0 transition-transform duration-200",
                    pickerOpen && "rotate-180",
                  )}
                />
              </button>

              {pickerOpen && (
                <ul
                  role="listbox"
                  aria-label="Pedagogical Mode"
                  className="absolute bottom-full left-0 z-20 mb-1.5 w-64 rounded-xl border border-border bg-card p-1 shadow-lg"
                >
                  {models.map((model) => {
                    const selected = model.id === modelId;
                    return (
                      <li key={model.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={selected}
                          disabled={model.disabled}
                          onClick={() => {
                            setModelId(model.id);
                            onModelChange?.(model.id);
                            setPickerOpen(false);
                          }}
                          className={cn(
                            "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer",
                            model.disabled ? "cursor-not-allowed opacity-40" : "hover:bg-muted",
                          )}
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-medium text-foreground">
                              {model.name}
                            </span>
                            {model.description && (
                              <span className="block truncate text-[11px] text-muted-foreground">
                                {model.description}
                              </span>
                            )}
                          </span>
                          {model.badge && !selected && (
                            <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                              {model.badge}
                            </span>
                          )}
                          {selected && <Check className="size-3.5 shrink-0 text-primary" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={cn(
              "font-mono text-[11px] tabular-nums",
              value.length > maxLength * 0.9 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground",
            )}
          >
            {value.length}/{maxLength}
          </span>

          <button
            type={isGenerating ? "button" : "submit"}
            onClick={isGenerating ? onStop : undefined}
            aria-label={isGenerating ? "Stop generating" : "Send prompt"}
            disabled={!isGenerating && !canSend}
            className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground transition-all duration-150 active:scale-[0.94] disabled:opacity-35 cursor-pointer"
          >
            {isGenerating ? <Square className="size-3 fill-current" /> : <ArrowUp className="size-4" />}
          </button>
        </div>
      </div>
    </form>
  );
}

export default PromptComposer;
