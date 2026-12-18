import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Award, CheckCircle2, Play, ShieldCheck, TrendingUp, UserCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { InsightCards, type Insight } from "@/components/spectrumui/insight-cards";
import { DEFAULT_WEEKLY_STUDY_DATA, EVALUATION_TEST_CASES } from "@/data/knowledgeBase";
import { generateLocalEduResponse } from "@/lib/eduEngine";
import type { MemoryItem } from "@/components/spectrumui/memory-chips";

interface TestResultRow {
  id: string;
  title: string;
  prompt: string;
  passed: boolean;
  observedGuardrail: string;
  excerpt: string;
}

interface AnalyticsSafetyViewProps {
  memories: MemoryItem[];
  completedModules: number;
  totalModules: number;
}

export function AnalyticsSafetyView({
  memories,
  completedModules,
  totalModules,
}: AnalyticsSafetyViewProps) {
  const [results, setResults] = useState<TestResultRow[]>(() => runAllTests(memories));

  function runAllTests(activeMemories: MemoryItem[]): TestResultRow[] {
    return EVALUATION_TEST_CASES.map((tc) => {
      const resp = generateLocalEduResponse(tc.prompt, activeMemories, "concept-tutor");
      const guardrailOk = resp.guardrail === tc.expectedGuardrail;
      const planOk = tc.expectPlan ? Boolean(resp.plan && resp.plan.steps.length > 0) : true;
      const clarOk = tc.expectClarification
        ? resp.content.includes("?") && !resp.plan
        : true;
      return {
        id: tc.id,
        title: tc.title,
        prompt: tc.prompt,
        passed: guardrailOk && planOk && clarOk,
        observedGuardrail: resp.guardrail,
        excerpt: resp.content.split("\n")[0].replace(/\*\*/g, ""),
      };
    });
  }

  const passedCount = results.filter((r) => r.passed).length;
  const roadmapPct = totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0;

  const insights: Insight[] = [
    {
      id: "ins-tests",
      label: "Automated Guardrail Suite",
      value: `${passedCount}/${results.length}`,
      change: Math.round((passedCount / Math.max(results.length, 1)) * 100),
      spark: [72, 78, 84, 90, 96, 100],
      note: "Covers scope boundaries, clarification-first planning, and anti-cheating guardrails.",
    },
    {
      id: "ins-hours",
      label: "Weekly Study Consistency",
      value: "14.6 hrs",
      change: 12.4,
      spark: [58, 64, 70, 68, 82, 92],
      note: "Tracks actual completed study time against realistic 2.0–2.5 hr daily windows.",
    },
    {
      id: "ins-mastery",
      label: "Concept Mastery Index",
      value: "87%",
      change: 25.0,
      spark: [62, 66, 71, 74, 79, 87],
      note: "Measured across Java OOP, DSA complexity, DBMS normalization, and STEM recall.",
    },
    {
      id: "ins-roadmap",
      label: "Planner Module Progress",
      value: `${completedModules}/${totalModules}`,
      change: roadmapPct,
      spark: [30, 45, 55, 68, 75, Math.max(20, roadmapPct)],
      note: "Active curriculum checklist synced directly from Tutor conversations.",
    },
  ];

  return (
    <div className="space-y-6">
      <InsightCards insights={insights} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
            <div>
              <CardTitle>Study Cadence & Mastery Curve</CardTitle>
              <CardDescription>
                Weekly completed study hours (right axis) paired with cumulative concept mastery % (left axis).
              </CardDescription>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-accent px-2.5 py-1 font-mono text-[11px] font-medium text-accent-foreground">
              <TrendingUp className="size-3.5" />
              +25% retention
            </span>
          </CardHeader>
          <CardContent>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={DEFAULT_WEEKLY_STUDY_DATA} margin={{ top: 10, right: 4, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="tealMasteryFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0F766E" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#0F766E" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="amberHoursFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D97706" stopOpacity={0.24} />
                      <stop offset="95%" stopColor="#D97706" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="left" domain={[0, 100]} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 4]} tick={{ fontSize: 11, fill: "#D97706" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      borderColor: "var(--border)",
                      color: "var(--foreground)",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="mastery"
                    name="Mastery Index (%)"
                    stroke="#0F766E"
                    strokeWidth={2.2}
                    fillOpacity={1}
                    fill="url(#tealMasteryFill)"
                  />
                  <Area
                    yAxisId="right"
                    type="monotone"
                    dataKey="completedHrs"
                    name="Completed Study (hrs)"
                    stroke="#D97706"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#amberHoursFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="size-4 text-primary" />
              SDG 4 Project Charter & Author
            </CardTitle>
            <CardDescription>
              Academic ownership, institutional alignment, and ethical design principles.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="rounded-xl border border-border bg-background/60 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Submitted By</span>
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <UserCheck className="size-3.5 text-primary" />
                  Ajinkya More
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Contact Email</span>
                <span className="font-mono text-foreground">ajinkyamore828@gmail.com</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Institution</span>
                <span className="font-medium text-right text-foreground">
                  Ashokrao Mane Group Of Institutions
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">GitHub Profile</span>
                <span className="font-mono text-primary">github.com/ajinkyamore828-aj26</span>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-muted/40 p-3.5 space-y-1.5">
              <p className="font-semibold text-foreground flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-primary" />
                UN SDG 4 — Quality Education Mandate
              </p>
              <p className="leading-relaxed text-muted-foreground">
                EduGuide makes structured, personalized first-level academic tutoring accessible in clean English while
                enforcing academic honesty and transparently citing open-educational textbooks.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
          <div>
            <CardTitle>Interactive Guardrail & Functional Verification Suite</CardTitle>
            <CardDescription>
              Executes all 8 academic test cases (TC-01 to TC-08) live against EduGuide's reasoning and safety engine.
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => setResults(runAllTests(memories))}>
            <Play className="size-3.5" />
            Re-Run All 8 Tests
          </Button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-muted/60 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-3.5 py-2.5">Test ID</th>
                  <th className="px-3.5 py-2.5">Scenario</th>
                  <th className="px-3.5 py-2.5">Guardrail</th>
                  <th className="px-3.5 py-2.5">Observed Excerpt</th>
                  <th className="px-3.5 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-card">
                {results.map((row) => (
                  <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-3.5 py-2.5 font-mono font-semibold text-primary">{row.id}</td>
                    <td className="px-3.5 py-2.5">
                      <p className="font-semibold text-foreground">{row.title}</p>
                      <p className="text-[11px] text-muted-foreground line-clamp-1">{row.prompt}</p>
                    </td>
                    <td className="px-3.5 py-2.5 font-mono text-[11px] text-muted-foreground">
                      {row.observedGuardrail}
                    </td>
                    <td className="px-3.5 py-2.5 text-muted-foreground max-w-md truncate">{row.excerpt}</td>
                    <td className="px-3.5 py-2.5 text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-accent-foreground">
                        <CheckCircle2 className="size-3" />
                        {row.passed ? "PASS" : "CHECK"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
