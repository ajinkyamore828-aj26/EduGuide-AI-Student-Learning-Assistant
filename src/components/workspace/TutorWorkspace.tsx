import { useRef, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  KeyRound,
  Paperclip,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { ConversationList, type ConversationEntry } from "@/components/spectrumui/conversation-list";
import { MemoryChips, type MemoryItem } from "@/components/spectrumui/memory-chips";
import { PromptComposer } from "@/components/spectrumui/prompt-composer";
import { ReasoningTrace } from "@/components/spectrumui/reasoning-trace";
import { StreamingText } from "@/components/spectrumui/streaming-text";
import { CodeBlock } from "@/components/spectrumui/code-block";
import { AgentPlan } from "@/components/spectrumui/agent-plan";
import { SuggestionBanner } from "@/components/spectrumui/suggestion-banner";
import type { Attachment, ModelOption, PlanStep } from "@/components/spectrumui/types";
import { CITATION_MAP, type KnowledgeFAQ } from "@/data/knowledgeBase";
import { generateLocalEduResponse, type EduEngineResponse, type TutorMode } from "@/lib/eduEngine";

export interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  response?: EduEngineResponse;
}

interface SessionThread {
  entry: ConversationEntry;
  turns: ChatTurn[];
}

const MODE_OPTIONS: ModelOption[] = [
  {
    id: "concept-tutor",
    name: "Concept Tutor",
    description: "Plain-English explanations + grounded citations",
    badge: "Default",
  },
  {
    id: "exam-prep",
    name: "Exam Planner",
    description: "Clarifies constraints before building schedules",
    badge: "Planner",
  },
  {
    id: "active-recall",
    name: "Active Recall Quiz",
    description: "Practice questions before revealing solutions",
    badge: "Drill",
  },
];

const QUICK_PROMPTS = [
  "What can EduGuide help me with?",
  "Explain photosynthesis in simple words.",
  "Help me prepare for my computer science exam.",
  "Create a 7-day Python study plan for me. I have 2 hours per day and want to improve OOP.",
  "Tell me today's cricket news.",
];

const INITIAL_THREADS: SessionThread[] = [
  {
    entry: {
      id: "sess-java-dsa",
      title: "Java OOP & Placement Roadmap",
      group: "Active Courses",
      pinned: true,
    },
    turns: [
      {
        id: "t-1",
        role: "user",
        timestamp: "10:14 AM",
        content: "What can EduGuide help me with?",
      },
      {
        id: "t-2",
        role: "assistant",
        timestamp: "10:14 AM",
        content: "",
        response: {
          content:
            "Hello **Ajinkya**! I am **EduGuide**, your AI-powered academic learning assistant built for **UN SDG 4 (Quality Education)** [1].\n\nI can help you break down difficult Computer Science & STEM concepts in clear English, organize revision around your exam schedule, generate personalized study plans, and test your understanding with active recall drills.\n\nYour active **Student Context Memory** shows you are focusing on **Final Year B.Tech CSE — Java & Full Stack** with **2 hrs/day**.",
          guardrail: "in-scope",
          durationMs: 340,
          reasoning: [
            { id: "r1", content: "Loaded student profile context: Final Year B.Tech CSE, Java & Full Stack." },
            { id: "r2", content: "Verified academic scope and SDG 4 Quality Education charter." },
          ],
          citations: [CITATION_MAP.unSdg4, CITATION_MAP.openstaxCs],
          followUps: [
            { id: "f1", label: "Explain Java OOP polymorphism with a clean example" },
            { id: "f2", label: "Give me a 4-week study plan for Java with DSA for 2 hours daily." },
          ],
        },
      },
      {
        id: "t-3",
        role: "user",
        timestamp: "10:16 AM",
        content: "Explain Java OOP polymorphism with a clean example",
      },
      {
        id: "t-4",
        role: "assistant",
        timestamp: "10:16 AM",
        content: "",
        response: generateLocalEduResponse(
          "Explain Java OOP polymorphism with a clean example",
          [{ id: "mem-1", fact: "4th Year B.Tech CSE · Java & Full Stack" }],
          "concept-tutor",
        ),
      },
    ],
  },
  {
    entry: {
      id: "sess-dbms-sql",
      title: "DBMS Normalization & SQL Joins",
      group: "Active Courses",
    },
    turns: [
      {
        id: "t-5",
        role: "user",
        timestamp: "Yesterday",
        content: "Explain DBMS normalization 1NF to 3NF with SQL example",
      },
      {
        id: "t-6",
        role: "assistant",
        timestamp: "Yesterday",
        content: "",
        response: generateLocalEduResponse("Explain DBMS normalization 1NF to 3NF with SQL", [], "concept-tutor"),
      },
    ],
  },
  {
    entry: {
      id: "sess-science",
      title: "Photosynthesis & Core Science",
      group: "Foundation STEM",
    },
    turns: [
      {
        id: "t-7",
        role: "user",
        timestamp: "Yesterday",
        content: "Explain photosynthesis in simple words.",
      },
      {
        id: "t-8",
        role: "assistant",
        timestamp: "Yesterday",
        content: "",
        response: generateLocalEduResponse("Explain photosynthesis in simple words.", [], "concept-tutor"),
      },
    ],
  },
];

interface TutorWorkspaceProps {
  memories: MemoryItem[];
  customFaqs: KnowledgeFAQ[];
  onAddMemory: (fact: string) => void;
  onRemoveMemory: (id: string) => void;
  onApplyPlanToPlanner: (title: string, steps: PlanStep[], hoursLabel?: string) => void;
}

export function TutorWorkspace({
  memories,
  customFaqs,
  onAddMemory,
  onRemoveMemory,
  onApplyPlanToPlanner,
}: TutorWorkspaceProps) {
  const [threads, setThreads] = useState<SessionThread[]>(INITIAL_THREADS);
  const [activeId, setActiveId] = useState<string>(INITIAL_THREADS[0].entry.id);
  const [tutorMode, setTutorMode] = useState<TutorMode>("concept-tutor");
  const [isGenerating, setIsGenerating] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [attachmentText, setAttachmentText] = useState<string>("");
  const [apiKeyDrawerOpen, setApiKeyDrawerOpen] = useState(false);
  const [geminiKey, setGeminiKey] = useState("");
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const streamEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const cancelledRef = useRef(false);

  const activeThread = threads.find((t) => t.entry.id === activeId) ?? threads[0];

  function createNewSession() {
    const newId = `sess-${Date.now()}`;
    const nextThread: SessionThread = {
      entry: {
        id: newId,
        title: `Study Session ${threads.length + 1}`,
        group: "Active Courses",
      },
      turns: [
        {
          id: `welcome-${newId}`,
          role: "assistant",
          timestamp: "Just now",
          content: "",
          response: generateLocalEduResponse("What can EduGuide help me with?", memories, tutorMode, customFaqs),
        },
      ],
    };
    setThreads((prev) => [nextThread, ...prev]);
    setActiveId(newId);
  }

  function handleStopGenerating() {
    cancelledRef.current = true;
    clearTimeout(replyTimerRef.current);
    setIsGenerating(false);
  }

  async function handleSendPrompt(rawText: string, selectedModeId?: string) {
    const prompt = rawText.trim();
    if (!prompt) return;

    cancelledRef.current = false;
    const effectiveMode = (selectedModeId as TutorMode) || tutorMode;
    const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: "user",
      content: prompt,
      timestamp: nowLabel,
    };

    const targetThreadId = activeThread.entry.id;

    setThreads((prev) =>
      prev.map((t) =>
        t.entry.id === targetThreadId
          ? {
              ...t,
              entry:
                t.turns.length <= 1
                  ? { ...t.entry, title: prompt.slice(0, 38) + (prompt.length > 38 ? "..." : "") }
                  : t.entry,
              turns: [...t.turns, userTurn],
            }
          : t,
      ),
    );

    setIsGenerating(true);

    const attachmentSummary =
      attachments.length > 0
        ? `${attachments.map((a) => a.name).join(", ")}${attachmentText ? ` (${attachmentText.slice(0, 140)}...)` : ""}`
        : undefined;

    let generated = generateLocalEduResponse(
      prompt,
      memories,
      effectiveMode,
      customFaqs,
      attachmentSummary,
    );

    if (geminiKey.trim().length > 12 && generated.guardrail === "in-scope") {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
            geminiKey.trim(),
          )}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are EduGuide, an AI academic tutor aligned with UN SDG 4 (Quality Education) for student Ajinkya More. Active memories: ${memories
                        .map((m) => m.fact)
                        .join("; ")}. Keep explanations concise, clear, accurate, and student-friendly. Refuse cheating or non-educational queries politely.\n\nStudent Question: ${prompt}`,
                    },
                  ],
                },
              ],
            }),
          },
        );
        if (res.ok) {
          const data = await res.json();
          const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (typeof candidateText === "string" && candidateText.trim().length > 0) {
            generated = {
              ...generated,
              content: candidateText.trim(),
              reasoning: [
                { id: "gem-1", content: "Evaluated educational scope and verified safety guardrails." },
                { id: "gem-2", content: "Generated live response via Gemini 2.5 Flash session key." },
              ],
            };
          }
        }
      } catch {
        // Gracefully keep local pedagogical engine response if offline or network blocked
      }
    }

    if (cancelledRef.current) return;

    replyTimerRef.current = setTimeout(() => {
      if (cancelledRef.current) return;
      const assistantTurn: ChatTurn = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: "",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        response: generated,
      };
      setThreads((prev) =>
        prev.map((t) =>
          t.entry.id === targetThreadId ? { ...t, turns: [...t.turns, assistantTurn] } : t,
        ),
      );
      setIsGenerating(false);
      setAttachments([]);
      setAttachmentText("");
      streamEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 240);
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setAttachments([
      {
        id: `att-${Date.now()}`,
        name: file.name,
        size: file.size,
        type: file.type || "text/plain",
      },
    ]);
    if (file.type.startsWith("text/") || /\.(md|txt|java|py|sql|ts|tsx)$/i.test(file.name)) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setAttachmentText(reader.result);
        }
      };
      reader.readAsText(file);
    }
    event.target.value = "";
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.md,.pdf,.java,.py,.sql,.ts,.tsx"
        onChange={handleFileChange}
        className="hidden"
        aria-hidden
      />

      {/* Left Rail: Sessions & Student Context Memory */}
      <aside className="space-y-4 lg:col-span-4 xl:col-span-3 lg:sticky lg:top-20 lg:self-start">
        <ConversationList
          conversations={threads.map((t) => t.entry)}
          activeId={activeThread.entry.id}
          onSelect={setActiveId}
          onNewSession={createNewSession}
        />

        <MemoryChips memories={memories} onAdd={onAddMemory} onRemove={onRemoveMemory} />

        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <SlidersHorizontal className="size-3.5 text-primary" />
              Engine Configuration
            </span>
            <button
              type="button"
              onClick={() => setApiKeyDrawerOpen((v) => !v)}
              className="text-[11px] font-medium text-primary hover:underline cursor-pointer"
            >
              {apiKeyDrawerOpen ? "Hide key" : "Live API"}
            </button>
          </div>
          <p className="text-[11.5px] leading-relaxed text-muted-foreground">
            Running <span className="font-semibold text-foreground">EduGuide Local Tutor</span> with grounded
            NCERT/OpenStax/MDN references and deterministic safety guardrails.
          </p>
          {apiKeyDrawerOpen && (
            <div className="space-y-2 border-t border-border pt-2.5">
              <label className="block text-[11px] font-medium text-foreground">
                Optional Gemini API Key (session memory only)
              </label>
              <div className="relative flex items-center">
                <KeyRound className="absolute left-2.5 size-3.5 text-muted-foreground" />
                <input
                  type="password"
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  placeholder="AIza... (optional)"
                  className="w-full rounded-lg border border-border bg-background py-1.5 pl-8 pr-2.5 font-mono text-xs text-foreground outline-none focus:border-primary"
                />
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Conversational Stage */}
      <section className="flex flex-col rounded-2xl border border-border bg-card shadow-xs lg:col-span-8 xl:col-span-9 min-h-[620px]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="grid size-8 place-items-center rounded-lg bg-accent text-accent-foreground shrink-0">
              <BookOpen className="size-4" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-foreground">{activeThread.entry.title}</h2>
              <p className="text-[11px] text-muted-foreground">
                Academic scope active · Citation-backed responses · Zero plagiarism policy
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 py-1 font-mono text-[11px] text-foreground">
            <ShieldCheck className="size-3.5 text-primary" />
            SDG 4 Guardrails On
          </span>
        </div>

        {statusNotice && (
          <div className="mx-5 mt-3 flex items-center justify-between rounded-xl border border-primary/25 bg-accent px-3.5 py-2 text-xs text-accent-foreground">
            <span className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="size-4 shrink-0" />
              {statusNotice}
            </span>
            <button
              type="button"
              onClick={() => setStatusNotice(null)}
              className="text-[11px] underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {activeThread.turns.map((turn) => {
            if (turn.role === "user") {
              return (
                <div key={turn.id} className="flex flex-col items-end gap-1">
                  <div className="max-w-[85%] sm:max-w-[72%] rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground shadow-xs">
                    {turn.content}
                  </div>
                  <span className="font-mono text-[10px] text-muted-foreground">{turn.timestamp}</span>
                </div>
              );
            }

            const resp = turn.response;
            if (!resp) return null;

            return (
              <div key={turn.id} className="flex flex-col items-start gap-2 max-w-[95%] sm:max-w-[86%]">
                <div className="flex items-center gap-2">
                  {resp.guardrail === "in-scope" ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-accent px-2.5 py-0.5 font-mono text-[10px] font-medium text-accent-foreground">
                      <ShieldCheck className="size-3" />
                      Academic Scope Verified
                    </span>
                  ) : resp.guardrail === "redirected" ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-amber-700 dark:text-amber-400">
                      <AlertTriangle className="size-3" />
                      Scope Redirected
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-red-700 dark:text-red-400">
                      <ShieldAlert className="size-3" />
                      Integrity Boundary
                    </span>
                  )}
                  <span className="font-mono text-[10px] text-muted-foreground">{turn.timestamp}</span>
                </div>

                <div className="w-full space-y-3.5 rounded-2xl rounded-tl-sm border border-border bg-background/60 p-4">
                  <ReasoningTrace steps={resp.reasoning} status="complete" durationMs={resp.durationMs} />

                  <StreamingText
                    text={resp.content}
                    citations={resp.citations}
                    followUps={resp.followUps}
                    onFollowUp={(p) => handleSendPrompt(p.prompt ?? p.label)}
                  />

                  {resp.codeSnippet && (
                    <CodeBlock
                      filename={resp.codeSnippet.filename}
                      language={resp.codeSnippet.language}
                      code={resp.codeSnippet.code}
                    />
                  )}

                  {resp.plan && (
                    <AgentPlan
                      title={resp.plan.title}
                      steps={resp.plan.steps}
                      runLabel="Sync Modules to Study Planner"
                      onRun={(enabledIds) => {
                        const selected = resp.plan!.steps.filter((s) => enabledIds.includes(s.id));
                        onApplyPlanToPlanner(resp.plan!.title, selected, "2 hrs/day");
                        setStatusNotice(
                          `Synced ${selected.length} modules from "${resp.plan!.title}" into Study Planner.`,
                        );
                      }}
                    />
                  )}

                  {resp.suggestion && (
                    <SuggestionBanner
                      suggestion={resp.suggestion.title}
                      detail={resp.suggestion.detail}
                      applyLabel="Apply 7-Day Preset"
                      onApply={() =>
                        handleSendPrompt(
                          "Create a 7-day Python study plan for me. I have 2 hours per day and want to improve OOP.",
                        )
                      }
                    />
                  )}
                </div>
              </div>
            );
          })}

          {isGenerating && (
            <div className="max-w-[78%] rounded-2xl border border-border bg-background/60 p-4">
              <ReasoningTrace
                steps={[{ id: "g1", content: "Checking educational boundaries and student context..." }]}
                status="thinking"
                defaultOpen
              />
            </div>
          )}
          <div ref={streamEndRef} />
        </div>

        <div className="border-t border-border bg-muted/25 px-4 pb-4 pt-3 space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSendPrompt(q)}
                className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <PromptComposer
            models={MODE_OPTIONS}
            defaultModelId={tutorMode}
            onModelChange={(id) => setTutorMode(id as TutorMode)}
            attachments={attachments}
            onAttach={() => fileInputRef.current?.click()}
            onRemoveAttachment={(id) => {
              setAttachments((prev) => prev.filter((a) => a.id !== id));
              setAttachmentText("");
            }}
            onSend={handleSendPrompt}
            onStop={handleStopGenerating}
            isGenerating={isGenerating}
          />
          <p className="flex items-center gap-1.5 px-1 text-[11px] text-muted-foreground">
            <Paperclip className="size-3" />
            EduGuide supports academic clarity and does not replace textbooks, teachers, or formal assessment.
          </p>
        </div>
      </section>
    </div>
  );
}
