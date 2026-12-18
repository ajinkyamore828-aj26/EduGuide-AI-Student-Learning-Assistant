import { useEffect, useState } from "react";
import Lenis from "lenis";
import {
  BarChart3,
  BookMarked,
  CalendarCheck2,
  GraduationCap,
  MessageSquareText,
  Moon,
  Sun,
} from "lucide-react";
import { FluidTabs, type FluidTabItem } from "@/components/watermelon/fluid-tabs";
import type { MemoryItem } from "@/components/spectrumui/memory-chips";
import type { PlanStep } from "@/components/spectrumui/types";
import type { ChecklistStep } from "@/components/watermelon/onboarding-checklist";
import { TutorWorkspace } from "@/components/workspace/TutorWorkspace";
import { StudyPlannerView } from "@/components/workspace/StudyPlannerView";
import { KnowledgeBaseView } from "@/components/workspace/KnowledgeBaseView";
import { AnalyticsSafetyView } from "@/components/workspace/AnalyticsSafetyView";
import {
  INITIAL_PLANNER_STEPS,
  KNOWLEDGE_FAQS,
  type KnowledgeFAQ,
} from "@/data/knowledgeBase";
import { cn } from "@/lib/utils";

type TabId = "tutor" | "planner" | "knowledge" | "analytics";

const INITIAL_MEMORIES: MemoryItem[] = [
  { id: "mem-year", fact: "4th Year B.Tech CSE" },
  { id: "mem-stack", fact: "Core: Java & Full Stack" },
  { id: "mem-hours", fact: "Study Budget: 2 hrs/day" },
  { id: "mem-style", fact: "Prefers step-by-step code" },
];

const INITIAL_CHECKLIST: ChecklistStep[] = INITIAL_PLANNER_STEPS.map((s, idx) => ({
  id: s.id,
  title: s.title,
  detail: s.detail ?? "",
  duration: "2 hrs/day",
  isCompleted: idx === 0,
}));

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>("tutor");
  const [darkMode, setDarkMode] = useState(false);
  const [memories, setMemories] = useState<MemoryItem[]>(() =>
    loadStored("eduguide_memories", INITIAL_MEMORIES),
  );
  const [planTitle, setPlanTitle] = useState<string>(() =>
    loadStored("eduguide_plan_title", "7-Day Java & DSA Revision Roadmap"),
  );
  const [plannerSteps, setPlannerSteps] = useState<ChecklistStep[]>(() =>
    loadStored("eduguide_planner_steps", INITIAL_CHECKLIST),
  );
  const [faqs, setFaqs] = useState<KnowledgeFAQ[]>(() =>
    loadStored("eduguide_faqs", KNOWLEDGE_FAQS),
  );

  useEffect(() => {
    try {
      localStorage.setItem("eduguide_memories", JSON.stringify(memories));
    } catch {
      // ignore storage quota errors
    }
  }, [memories]);

  useEffect(() => {
    try {
      localStorage.setItem("eduguide_plan_title", JSON.stringify(planTitle));
      localStorage.setItem("eduguide_planner_steps", JSON.stringify(plannerSteps));
    } catch {
      // ignore storage quota errors
    }
  }, [planTitle, plannerSteps]);

  useEffect(() => {
    try {
      localStorage.setItem("eduguide_faqs", JSON.stringify(faqs));
    } catch {
      // ignore storage quota errors
    }
  }, [faqs]);

  // Mandatory Lenis Smooth Scrolling
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add("dark");
    else root.classList.remove("dark");
  }, [darkMode]);

  const tabs: FluidTabItem[] = [
    { id: "tutor", label: "AI Tutor", icon: <MessageSquareText className="size-3.5" /> },
    { id: "planner", label: "Study Planner", icon: <CalendarCheck2 className="size-3.5" /> },
    { id: "knowledge", label: "Knowledge Base", icon: <BookMarked className="size-3.5" /> },
    { id: "analytics", label: "Safety & Analytics", icon: <BarChart3 className="size-3.5" /> },
  ];

  function handleAddMemory(fact: string) {
    setMemories((prev) => [...prev, { id: `mem-${Date.now()}`, fact }]);
  }

  function handleRemoveMemory(id: string) {
    setMemories((prev) => prev.filter((m) => m.id !== id));
  }

  function handleApplyPlanToPlanner(title: string, steps: PlanStep[], hoursLabel = "2 hrs/day") {
    setPlanTitle(title);
    setPlannerSteps(
      steps.map((s) => ({
        id: `${Date.now()}-${s.id}`,
        title: s.title,
        detail: s.detail ?? "",
        duration: hoursLabel,
        isCompleted: false,
      })),
    );
  }

  function handleTogglePlannerStep(id: string) {
    setPlannerSteps((prev) =>
      prev.map((step) => (step.id === id ? { ...step, isCompleted: !step.isCompleted } : step)),
    );
  }

  function handleAddFaq(question: string, answer: string) {
    setFaqs((prev) => [
      {
        id: `faq-custom-${Date.now()}`,
        question,
        answer,
        category: "Capabilities",
      },
      ...prev,
    ]);
  }

  const completedModules = plannerSteps.filter((s) => s.isCompleted).length;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Sticky Academic Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-xs">
              <GraduationCap className="size-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-editorial text-xl font-semibold tracking-tight text-foreground">
                  EduGuide
                </h1>
                <span className="hidden sm:inline-flex items-center rounded-full border border-border bg-accent px-2 py-0.5 font-mono text-[10px] font-medium text-accent-foreground">
                  UN SDG 4
                </span>
              </div>
              <p className="truncate text-[11px] text-muted-foreground">
                AI Student Learning Assistant · Ashokrao Mane Group Of Institutions
              </p>
            </div>
          </div>

          <div className="hidden md:block">
            <FluidTabs
              tabs={tabs}
              active={activeTab}
              onChange={(id) => setActiveTab(id as TabId)}
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden xl:flex flex-col items-end text-right">
              <span className="text-xs font-semibold text-foreground">Ajinkya More</span>
              <span className="font-mono text-[10px] text-muted-foreground">ajinkyamore828@gmail.com</span>
            </div>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? "Switch to daylight theme" : "Switch to dark studio theme"}
              className="grid size-9 place-items-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted cursor-pointer"
            >
              {darkMode ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Canvas */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-24 md:pb-12 sm:px-6 space-y-6">
        <section className="rounded-2xl border border-border bg-card px-5 py-4 shadow-xs">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-editorial text-2xl font-medium tracking-tight text-foreground">
              {activeTab === "tutor" && "Interactive Concept Tutor & Clarification-First Planning"}
              {activeTab === "planner" && "Constraint-Aware Study Roadmap & Revision Tracker"}
              {activeTab === "knowledge" && "Curated Open-Educational Sources & Pedagogical FAQs"}
              {activeTab === "analytics" && "Safety Guardrail Verification & Learning Mastery"}
            </h2>

            <div className="flex items-center gap-3 text-xs shrink-0">
              <div className="rounded-xl border border-border bg-background px-3 py-1.5">
                <span className="text-muted-foreground mr-2">Memory:</span>
                <span className="font-mono font-semibold tabular-nums text-foreground">
                  {memories.length} items
                </span>
              </div>
              <div className="rounded-xl border border-border bg-background px-3 py-1.5">
                <span className="text-muted-foreground mr-2">Roadmap:</span>
                <span className="font-mono font-semibold tabular-nums text-primary">
                  {completedModules}/{plannerSteps.length}
                </span>
              </div>
            </div>
          </div>
        </section>

        {activeTab === "tutor" && (
          <TutorWorkspace
            memories={memories}
            customFaqs={faqs}
            onAddMemory={handleAddMemory}
            onRemoveMemory={handleRemoveMemory}
            onApplyPlanToPlanner={handleApplyPlanToPlanner}
          />
        )}

        {activeTab === "planner" && (
          <StudyPlannerView
            planTitle={planTitle}
            steps={plannerSteps}
            onUpdatePlan={(title, steps) => {
              setPlanTitle(title);
              setPlannerSteps(steps);
            }}
            onToggleStep={handleTogglePlannerStep}
          />
        )}

        {activeTab === "knowledge" && <KnowledgeBaseView faqs={faqs} onAddFaq={handleAddFaq} />}

        {activeTab === "analytics" && (
          <AnalyticsSafetyView
            memories={memories}
            completedModules={completedModules}
            totalModules={plannerSteps.length}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-border bg-card/60">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 text-xs text-muted-foreground">
          <span>
            <strong className="text-foreground">EduGuide</strong> — Developed by{" "}
            <strong className="text-foreground">Ajinkya More</strong> (ajinkyamore828@gmail.com)
          </span>
          <span className="font-mono text-[11px]">
            Ashokrao Mane Group Of Institutions · UN SDG 4: Quality Education
          </span>
        </div>
      </footer>

      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-border bg-card/95 backdrop-blur-md md:hidden pb-[env(safe-area-inset-bottom,10px)]"
      >
        <div className="grid grid-cols-4 gap-1 px-2 pt-1.5">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as TabId)}
                className={cn(
                  "flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[10.5px] font-medium transition-colors cursor-pointer",
                  active ? "bg-accent text-accent-foreground font-semibold" : "text-muted-foreground",
                )}
              >
                {tab.icon}
                <span className="truncate">{tab.label.split(" ")[0]}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
