import { useState } from "react";
import { MessageSquare, Pin, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ConversationEntry {
  id: string;
  title: string;
  group: string;
  pinned?: boolean;
}

export interface ConversationListProps {
  conversations: ConversationEntry[];
  activeId?: string;
  onSelect?: (id: string) => void;
  onNewSession?: () => void;
  onTogglePin?: (id: string) => void;
  className?: string;
}

export function ConversationList({
  conversations,
  activeId,
  onSelect,
  onNewSession,
  onTogglePin,
  className,
}: ConversationListProps) {
  const [pins, setPins] = useState<Set<string>>(
    new Set(conversations.filter((c) => c.pinned).map((c) => c.id)),
  );

  function togglePin(id: string) {
    setPins((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    onTogglePin?.(id);
  }

  const groups: string[] = [];
  for (const conversation of conversations) {
    if (!groups.includes(conversation.group)) groups.push(conversation.group);
  }

  return (
    <nav
      aria-label="Study Conversations"
      className={cn("w-full rounded-2xl border border-border bg-card p-3 shadow-xs", className)}
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <span className="text-xs font-semibold text-foreground">Learning Sessions</span>
        {onNewSession && (
          <button
            type="button"
            onClick={onNewSession}
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
          >
            <Plus className="size-3" />
            New
          </button>
        )}
      </div>

      {groups.map((group) => (
        <div key={group} className="[&:not(:first-child)]:mt-3">
          <p className="px-2 pb-1 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            {group}
          </p>
          <ul className="space-y-0.5">
            {conversations
              .filter((conversation) => conversation.group === group)
              .map((conversation) => {
                const isActive = conversation.id === activeId;
                const pinned = pins.has(conversation.id);
                return (
                  <li key={conversation.id} className="group/item relative">
                    <button
                      type="button"
                      aria-current={isActive ? "true" : undefined}
                      onClick={() => onSelect?.(conversation.id)}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer",
                        isActive ? "bg-accent text-accent-foreground" : "hover:bg-muted/70 text-muted-foreground",
                      )}
                    >
                      <MessageSquare
                        className={cn(
                          "size-3.5 shrink-0",
                          isActive ? "text-primary" : "text-muted-foreground/70",
                        )}
                      />
                      <span
                        className={cn(
                          "min-w-0 flex-1 truncate pr-6 text-xs",
                          isActive ? "font-semibold text-foreground" : "font-medium",
                        )}
                      >
                        {conversation.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={pinned ? `Unpin ${conversation.title}` : `Pin ${conversation.title}`}
                      aria-pressed={pinned}
                      onClick={() => togglePin(conversation.id)}
                      className={cn(
                        "absolute right-1.5 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-md transition-opacity cursor-pointer",
                        pinned
                          ? "text-primary opacity-100"
                          : "text-muted-foreground opacity-0 group-hover/item:opacity-100 hover:text-foreground",
                      )}
                    >
                      <Pin className={cn("size-3", pinned && "fill-current")} />
                    </button>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export default ConversationList;
