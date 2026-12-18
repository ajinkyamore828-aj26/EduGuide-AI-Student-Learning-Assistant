export type MessageRole = "user" | "assistant" | "system";

export type MessageState = "streaming" | "complete" | "error";

export interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
}

export interface Citation {
  id: string;
  index: number;
  url: string;
  title: string;
  snippet?: string;
}

export interface ReasoningStep {
  id: string;
  content: string;
}

export interface Reasoning {
  steps: ReasoningStep[];
  status: "thinking" | "complete";
  durationMs?: number;
}

export interface PlanStep {
  id: string;
  title: string;
  detail?: string;
}

export interface SuggestedPrompt {
  id: string;
  label: string;
  prompt?: string;
}

export interface ModelOption {
  id: string;
  name: string;
  description?: string;
  badge?: string;
  disabled?: boolean;
}
