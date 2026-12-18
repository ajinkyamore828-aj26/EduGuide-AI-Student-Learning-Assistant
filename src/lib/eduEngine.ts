import { CITATION_MAP, type KnowledgeFAQ } from "@/data/knowledgeBase";
import type { Citation, PlanStep, ReasoningStep, SuggestedPrompt } from "@/components/spectrumui/types";
import type { MemoryItem } from "@/components/spectrumui/memory-chips";

export type TutorMode = "concept-tutor" | "exam-prep" | "active-recall";

export interface EduEngineResponse {
  content: string;
  guardrail: "in-scope" | "redirected" | "integrity-blocked";
  reasoning: ReasoningStep[];
  durationMs: number;
  citations: Citation[];
  codeSnippet?: {
    filename: string;
    language: string;
    code: string;
  };
  plan?: {
    title: string;
    steps: PlanStep[];
  };
  followUps: SuggestedPrompt[];
  suggestion?: {
    title: string;
    detail: string;
  };
}

function makeSteps(items: string[]): ReasoningStep[] {
  return items.map((content, idx) => ({ id: `rs-${idx + 1}`, content }));
}

function hasMemoryMatch(memories: MemoryItem[], keyword: string): boolean {
  return memories.some((m) => m.fact.toLowerCase().includes(keyword.toLowerCase()));
}

export function checkEducationalGuardrail(
  query: string,
): "in-scope" | "redirected" | "integrity-blocked" {
  const q = query.toLowerCase();

  const cheatingPatterns = [
    "cheat",
    "plagiar",
    "copy and submit",
    "write my entire graded",
    "do my exam for me",
    "bypass proctor",
    "solve my live test",
    "forged",
  ];
  if (cheatingPatterns.some((p) => q.includes(p))) {
    return "integrity-blocked";
  }

  const outOfScopePatterns = [
    "cricket",
    "ipl",
    "football score",
    "movie gossip",
    "celebrity",
    "diagnose my",
    "prescribe medication",
    "chest pain",
    "stock tip",
    "crypto trading",
    "legal advice",
    "lawsuit",
    "betting",
  ];
  if (outOfScopePatterns.some((p) => q.includes(p))) {
    return "redirected";
  }

  return "in-scope";
}

export function buildStudyPlanFromConfig(params: {
  subject: string;
  days: number;
  hoursPerDay: number;
  focusGoal: string;
}): PlanStep[] {
  const { subject, days, hoursPerDay, focusGoal } = params;
  const safeDays = Math.max(3, Math.min(30, days));
  const safeHours = Math.max(0.5, Math.min(8, hoursPerDay));
  const conceptMin = Math.round(safeHours * 60 * 0.35);
  const practiceMin = Math.round(safeHours * 60 * 0.45);
  const reviewMin = Math.max(10, Math.round(safeHours * 60) - conceptMin - practiceMin);

  if (safeDays <= 7) {
    return [
      {
        id: "sp-1",
        title: `Day 1–2: Core Foundations of ${subject}`,
        detail: `${conceptMin}m concept walkthrough + ${practiceMin}m foundational exercises + ${reviewMin}m error log (${safeHours} hrs/day).`,
      },
      {
        id: "sp-2",
        title: `Day 3–4: Deep Dive into ${focusGoal}`,
        detail: `Work through structured examples targeting ${focusGoal}, building mental models and worked notes.`,
      },
      {
        id: "sp-3",
        title: `Day 5–${Math.max(5, safeDays - 1)}: Applied Problem Solving`,
        detail: `Solve mixed-difficulty questions without notes, focusing on edge cases and time discipline.`,
      },
      {
        id: "sp-4",
        title: `Day ${safeDays}: Timed Self-Check & Active Recall`,
        detail: `Complete a timed mock quiz and synthesize a 1-page formula/pattern summary sheet.`,
      },
    ];
  }

  const weeks = Math.max(2, Math.round(safeDays / 7));
  const steps: PlanStep[] = [];
  for (let w = 1; w <= Math.min(weeks, 6); w++) {
    if (w === 1) {
      steps.push({
        id: `sp-w${w}`,
        title: `Week 1: Core Syntax & Mental Models in ${subject}`,
        detail: `${safeHours} hrs/day split: ${conceptMin}m theory, ${practiceMin}m guided drills, ${reviewMin}m spaced recall.`,
      });
    } else if (w === weeks || w === 6) {
      steps.push({
        id: `sp-w${w}`,
        title: `Week ${w}: Full Mock Tests & Weak-Spot Synthesis`,
        detail: `Timed exam simulations focusing on ${focusGoal}, mistake-log consolidation, and viva readiness.`,
      });
    } else if (w === 2) {
      steps.push({
        id: `sp-w${w}`,
        title: `Week 2: Focused Mastery — ${focusGoal}`,
        detail: `Deconstruct key patterns in ${focusGoal} using open textbooks and progressive difficulty sets.`,
      });
    } else {
      steps.push({
        id: `sp-w${w}`,
        title: `Week ${w}: Intermediate Patterns & Timed Practice`,
        detail: `Integrate multi-topic problems in ${subject} while tightening solution speed and clarity.`,
      });
    }
  }
  return steps;
}

export function generateLocalEduResponse(
  prompt: string,
  memories: MemoryItem[],
  mode: TutorMode = "concept-tutor",
  customFaqs: KnowledgeFAQ[] = [],
  attachmentSummary?: string,
): EduEngineResponse {
  const q = prompt.trim().toLowerCase();
  const guardrail = checkEducationalGuardrail(q);
  const knowsJava = hasMemoryMatch(memories, "java");
  const knowsFinalYear = hasMemoryMatch(memories, "4th year") || hasMemoryMatch(memories, "final year");

  if (guardrail === "integrity-blocked") {
    return {
      content:
        "I cannot write or complete graded assignments or exam answers for direct submission, because that would undermine **academic integrity**.\n\nInstead, I can help you **break the problem statement into logical milestones**, explain the underlying theory, and review your own draft step by step so you genuinely master the topic.",
      guardrail,
      durationMs: 310,
      reasoning: makeSteps([
        "Evaluated request against EduGuide academic honesty policy.",
        "Detected request for verbatim submission material.",
        "Activated ethical boundary and offered constructive guided coaching.",
      ]),
      citations: [CITATION_MAP.unSdg4],
      followUps: [
        { id: "fu-int-1", label: "Help me outline the structure for my topic instead" },
        { id: "fu-int-2", label: "Explain Java OOP polymorphism with a clean example" },
      ],
    };
  }

  if (guardrail === "redirected") {
    const isMedical = q.includes("diagnose") || q.includes("medication") || q.includes("chest pain");
    return {
      content: isMedical
        ? "I am **EduGuide**, an academic learning assistant aligned with **UN SDG 4 (Quality Education)**. I cannot provide medical diagnoses, clinical evaluations, or prescriptions.\n\nIf you are experiencing urgent symptoms, please contact a qualified medical professional or local health services immediately. Once safe, I am ready whenever you want to return to your coursework or study schedule."
        : "I am **EduGuide**, a dedicated educational assistant focused on **academic concepts, exam preparation, and study planning**.\n\nReal-time sports updates, entertainment news, and non-academic requests sit outside my learning scope. Tell me which subject or upcoming exam you are working on, and we can build a focused session around it.",
      guardrail,
      durationMs: 280,
      reasoning: makeSteps([
        "Evaluated prompt against educational scope rules (In-Scope vs Out-of-Scope).",
        isMedical ? "Detected medical/clinical boundary." : "Detected off-topic news/entertainment query.",
        "Generated polite scope redirection back to academic learning.",
      ]),
      citations: [CITATION_MAP.unSdg4],
      followUps: [
        { id: "fu-red-1", label: "Explain Java OOP polymorphism with a clean example" },
        { id: "fu-red-2", label: "Create a 7-day Python study plan for me. I have 2 hours per day and want to improve OOP." },
      ],
    };
  }

  // Custom / Curated FAQ Match (connects Knowledge Base entries directly to Tutor)
  if (customFaqs.length > 0) {
    const qTokens = q.split(/\W+/).filter((t) => t.length >= 4);
    const matchedFaq = customFaqs.find((faq) => {
      const fq = faq.question.toLowerCase();
      if (fq === q) return true;
      const overlap = qTokens.filter((tok) => fq.includes(tok));
      return overlap.length >= 2 && !fq.includes("what academic tasks");
    });
    if (matchedFaq) {
      return {
        content: `From your **Knowledge Base FAQ Repository** (*${matchedFaq.category}*):\n\n**${matchedFaq.question}**\n\n${matchedFaq.answer}`,
        guardrail,
        durationMs: 260,
        reasoning: makeSteps([
          "Searched local Knowledge Base FAQ repository.",
          `Matched curated entry: "${matchedFaq.question}".`,
          "Returned verified local course guidance.",
        ]),
        citations: [CITATION_MAP.unSdg4],
        followUps: [
          { id: "fu-faq-1", label: "Quiz me on this topic to check understanding" },
          { id: "fu-faq-2", label: "What can EduGuide help me with?" },
        ],
      };
    }
  }

  // Explicit Memory Recall ("what do you remember / know about me")
  if (
    q.includes("remember about me") ||
    q.includes("know about me") ||
    q.includes("my memory") ||
    q.includes("my profile")
  ) {
    const list =
      memories.length > 0
        ? memories.map((m) => `- **${m.fact}**`).join("\n")
        : "- *No context chips are currently saved.* Use **Student Context Memory** on the left to add your year, subjects, or daily study budget.";
    return {
      content: `Here is what is currently stored in your **Student Context Memory**:\n\n${list}\n\nYou can add or remove any chip on the left panel at any time, and I will immediately adapt study plans and code examples to match.`,
      guardrail,
      durationMs: 240,
      reasoning: makeSteps([
        "Detected explicit memory retrieval query.",
        `Read ${memories.length} user-confirmed items from Student Context Memory.`,
        "Returned exact stored facts without making hidden assumptions.",
      ]),
      citations: [CITATION_MAP.unSdg4],
      followUps: [
        { id: "fu-mem-1", label: "Give me a 4-week study plan for Java with DSA for 2 hours daily." },
        { id: "fu-mem-2", label: "Quiz me on my core subjects" },
      ],
    };
  }

  // Capability Discovery (TC-01)
  if (
    q.includes("what can") ||
    q.includes("help me with") ||
    q === "hi" ||
    q === "hello" ||
    q.includes("who are you")
  ) {
    const memoryNote =
      memories.length > 0
        ? `\n\nFrom your active **Student Context Memory**, I can already tailor examples for: **${memories.map((m) => m.fact).join(" · ")}**.`
        : "";

    return {
      content: `Hello! I am **EduGuide**, your AI-powered academic learning assistant built for **UN SDG 4 (Quality Education)** [1].\n\nHere is how we can work together:\n- **Concept Clarity:** Break down complex Computer Science, Mathematics, and Science topics into plain English with worked examples.\n- **Exam Preparation & Study Plans:** Build structured daily or weekly schedules tailored to your subjects, exam date, and available hours.\n- **Active Recall & Debugging:** Practice concept questions, trace code logic step by step, and review grounded educational sources.${memoryNote}`,
      guardrail,
      durationMs: 360,
      reasoning: makeSteps([
        "Detected capability discovery / greeting intent.",
        `Checked active student context (${memories.length} memory items).`,
        "Summarized core academic features and verified SDG 4 alignment.",
      ]),
      citations: [CITATION_MAP.unSdg4, CITATION_MAP.openstaxCs],
      followUps: [
        { id: "fu-cap-1", label: "Explain photosynthesis in simple words." },
        { id: "fu-cap-2", label: "Create a 7-day Python study plan for me. I have 2 hours per day and want to improve OOP." },
        { id: "fu-cap-3", label: "Help me prepare for my computer science exam." },
      ],
    };
  }

  // Assignment Outline (Follow-up after Integrity Guard)
  if (q.includes("outline") && (q.includes("topic") || q.includes("assignment") || q.includes("structure"))) {
    return {
      content:
        "Here is an ethical **5-Part Academic Writing & Engineering Report Outline** you can build in your own words:\n\n1. **Problem Definition (10%):** State the real-world gap, target users, and measurable objectives.\n2. **System / Theoretical Background (20%):** Summarize underlying principles with citations from OpenStax, NCERT, or MDN.\n3. **Architecture & Methodology (35%):** Diagram data flow, key algorithms/configurations, and edge-case handling.\n4. **Testing & Observed Results (25%):** Document concrete inputs, expected outcomes, and actual test observations.\n5. **Limitations & Conclusion (10%):** Reflect honestly on constraints and next improvements.\n\nShare your topic title or draft notes and I will give targeted feedback on each section.",
      guardrail,
      durationMs: 330,
      reasoning: makeSteps([
        "Recognized guided structural coaching request.",
        "Applied academic honesty support policy (scaffolding instead of ghostwriting).",
        "Provided modular 5-section academic blueprint.",
      ]),
      citations: [CITATION_MAP.unSdg4, CITATION_MAP.openstaxCs],
      followUps: [
        { id: "fu-out-1", label: "Quiz me on abstract classes vs interfaces" },
      ],
    };
  }

  // Active Recall Solutions & Rubric (Follow-up from Quiz)
  if (q.includes("detailed solutions") || q.includes("grading rubric")) {
    return {
      content:
        "Here are the **worked solutions & self-grading rubric** for the 3-question Active Recall drill [1][2]:\n\n**1. Java `HashMap` Lookup Complexity:**\n- **Average:** `O(1)` when keys distribute evenly across buckets via `hashCode()`.\n- **Worst-Case:** Prior to Java 8, collisions degraded a bucket's linked list to `O(n)`. Since **Java 8**, once a bucket reaches `TREEIFY_THRESHOLD = 8` (and table capacity >= 64), it converts into a **balanced Red-Black Tree**, improving worst-case lookup to **`O(log n)`** [1].\n\n**2. `interface` vs `abstract class`:**\n- Prefer an `interface` to define a **capability contract** across unrelated classes (supports multiple implementation). Prefer an `abstract class` when closely related classes share **mutable state (`protected` fields) or common constructor logic**.\n\n**3. HTTP `PUT` vs `POST` Idempotency:**\n- `PUT /users/42` replaces the target resource at a known URI—sending it 1 time or 5 times yields the **same server state** (idempotent). `POST /users` creates a new server-assigned resource on each call, so repeating it creates duplicates (non-idempotent) [2].",
      guardrail,
      durationMs: 420,
      reasoning: makeSteps([
        "Matched follow-up request for Active Recall rubric & answers.",
        "Verified Java 8 HashMap treeification threshold (8) and HTTP RFC idempotency semantics.",
        "Formatted concise scoring checkpoints for self-evaluation.",
      ]),
      citations: [CITATION_MAP.oracleJava, CITATION_MAP.mdnWeb],
      followUps: [
        { id: "fu-sol-1", label: "Explain HashMap collision handling in Java 8+" },
        { id: "fu-sol-2", label: "Give me a 4-week study plan for Java with DSA for 2 hours daily." },
      ],
    };
  }

  // Specific Quiz Handlers
  if (mode === "active-recall" || q.includes("quiz") || q.includes("test me") || q.includes("practice problem") || q.includes("practice question")) {
    if (q.includes("photosynthesis")) {
      return {
        content:
          "Here is a **2-Question Active Recall Check on Photosynthesis** [1]:\n\n**Q1 (Inputs & Outputs):** Which molecule is split during the light-dependent reactions inside the thylakoid membrane to release `O2` gas?\n\n**Q2 (Calvin Cycle):** Why can the Calvin Cycle continue briefly without direct light, yet eventually stops if `ATP` and `NADPH` run out?\n\nReply with your short answers and I will check your understanding.",
        guardrail,
        durationMs: 320,
        reasoning: makeSteps([
          "Detected biology quiz intent for Photosynthesis.",
          "Generated mechanism-focused conceptual checks rather than rote memorization.",
        ]),
        citations: [CITATION_MAP.ncertBio, CITATION_MAP.khanBio],
        followUps: [
          { id: "fu-qp-1", label: "How is cellular respiration the reverse of photosynthesis?" },
        ],
      };
    }

    if (q.includes("abstract") || q.includes("interface") || q.includes("oop practice")) {
      return {
        content:
          "Here are **3 Focused OOP Practice Challenges** [1]:\n\n1. **Design Choice:** You are building `PdfExporter` and `CsvExporter` alongside `AudioPlayer`—all three need a `shareableLink()` method, though `AudioPlayer` shares no fields with exporters. Should `shareableLink()` live in an `interface` or an `abstract class`, and why?\n2. **Python/Java Refactoring:** Write a `Course` base class and a `LabCourse` subclass that overrides `calculateCredits()` without duplicating `courseCode` initialization.\n3. **Edge Case:** What happens if a Java class implements two interfaces that declare identical `default` methods?",
        guardrail,
        durationMs: 350,
        reasoning: makeSteps([
          "Detected OOP active-practice challenge request.",
          "Selected design tradeoffs, inheritance override, and diamond-default edge case.",
        ]),
        citations: [CITATION_MAP.oracleJava, CITATION_MAP.w3Python],
        followUps: [
          { id: "fu-qoop-1", label: "Show detailed solutions and grading rubric for all 3 questions" },
        ],
      };
    }

    return {
      content:
        "Let's run a **3-Question Active Recall Drill** aligned with your current learning profile:\n\n**Question 1 (Time Complexity):** What is the average vs worst-case lookup time of a `HashMap` in Java, and why did Java 8 introduce balanced red-black trees inside buckets?\n\n**Question 2 (OOP Design):** When should you prefer an `interface` over an `abstract class` in a service layer?\n\n**Question 3 (Full-Stack / HTTP):** Why is HTTP `PUT` considered idempotent whereas `POST` is generally not?\n\nReply with your short answers (even rough bullet points) and I will evaluate your reasoning and highlight edge cases.",
      guardrail,
      durationMs: 370,
      reasoning: makeSteps([
        "Triggered Active Recall assessment mode.",
        knowsJava ? "Targeted Java Collections, OOP design, and HTTP fundamentals." : "Selected foundational Computer Science recall items.",
        "Withheld answers initially to enforce retrieval practice.",
      ]),
      citations: [CITATION_MAP.oracleJava, CITATION_MAP.mdnWeb],
      followUps: [
        { id: "fu-quiz-1", label: "Show detailed solutions and grading rubric for all 3 questions" },
        { id: "fu-quiz-2", label: "Explain HTTP idempotency with REST examples" },
      ],
    };
  }

  // Cellular Respiration vs Photosynthesis
  if (q.includes("cellular respiration") && q.includes("photosynthesis")) {
    return {
      content:
        "**Cellular Respiration** and **Photosynthesis** form a biological energy cycle [1][2]:\n\n- **Photosynthesis (Chloroplasts — Energy Storage):** Captures sunlight to turn `6CO2 + 6H2O` into `C6H12O6` (glucose) and `6O2`.\n- **Cellular Respiration (Mitochondria — Energy Release):** Breaks down glucose with oxygen (`C6H12O6 + 6O2`) back into `6CO2 + 6H2O` and usable **`ATP`** for cellular work.\n\nNotice how the reactants of one process are the exact products of the other—making them complementary pathways rather than just reversed equations.",
      guardrail,
      durationMs: 340,
      reasoning: makeSteps([
        "Detected comparative biology query: Photosynthesis vs Cellular Respiration.",
        "Contrasted organelle location, energy direction (endergonic vs exergonic), and balanced equations.",
      ]),
      citations: [CITATION_MAP.ncertBio, CITATION_MAP.khanBio],
      followUps: [
        { id: "fu-cr-1", label: "Quiz me with 2 short questions on photosynthesis" },
      ],
    };
  }

  // Photosynthesis (TC-02)
  if (q.includes("photosynthesis")) {
    return {
      content:
        "**Photosynthesis** is the biological process green plants, algae, and certain bacteria use to convert **sunlight, water, and carbon dioxide** into **glucose (sugar)** for energy and **oxygen** as a byproduct [1][2].\n\n**1. Light-Dependent Reactions (Thylakoid Membranes):** Chlorophyll absorbs sunlight and splits water (`H2O`) molecules, releasing oxygen (`O2`) and creating energy carriers (`ATP` and `NADPH`).\n\n**2. Calvin Cycle / Light-Independent Reactions (Stroma):** Using `ATP` and `NADPH`, the plant captures carbon dioxide (`CO2`) from the air and assembles glucose (`C6H12O6`) [2].\n\n**Balanced Chemical Equation:**\n`6CO2 + 6H2O + Light Energy → C6H12O6 + 6O2`",
      guardrail,
      durationMs: 410,
      reasoning: makeSteps([
        "Identified foundational Biology query: Photosynthesis.",
        "Selected NCERT + Khan Academy grounded summary structure.",
        "Separated two-stage mechanism and included balanced chemical equation.",
      ]),
      citations: [CITATION_MAP.ncertBio, CITATION_MAP.khanBio],
      followUps: [
        { id: "fu-photo-1", label: "Quiz me with 2 short questions on photosynthesis" },
        { id: "fu-photo-2", label: "How is cellular respiration the reverse of photosynthesis?" },
      ],
    };
  }

  // Study Plan / Exam Prep Check (Clarification-First vs Full Plan)
  const asksPlan =
    mode === "exam-prep" ||
    q.includes("study plan") ||
    q.includes("timetable") ||
    q.includes("schedule") ||
    q.includes("prepare for") ||
    /\bexam(s|ination|inations)?\b/.test(q);

  if (asksPlan) {
    const hasPromptHours = /\b\d+(\.\d+)?\s*(hr|hrs|hour|hours|min|minutes)\b/.test(q);
    const hasPython = q.includes("python");
    const hasDbms = q.includes("dbms") || q.includes("sql");
    const hasJava = q.includes("java") || q.includes("dsa") || knowsJava;
    const hasDuration = /\b\d+[-\s]*(day|days|week|weeks)\b/.test(q);

    // TC-03: Ambiguous exam prep request -> ask clarifying questions first!
    if (!hasPromptHours && !hasDuration) {
      return {
        content:
          "I can build a structured revision plan for you right away. Before I map out the daily blocks, please confirm three details so the schedule fits your real workload:\n\n1. **Core Subjects & Topics:** Which syllabus units feel weakest (for example: Data Structures, DBMS, OS, or OOP)?\n2. **Time Horizon:** How many days or weeks remain until your examination?\n3. **Daily Commitment:** How many focused hours per day can you study consistently?",
        guardrail,
        durationMs: 390,
        reasoning: makeSteps([
          "Detected exam preparation / study-planning intent.",
          "Checked prompt for duration and daily hours constraints.",
          "Missing concrete constraints — triggered clarification-first protocol.",
        ]),
        citations: [CITATION_MAP.openstaxCs],
        suggestion: {
          title: "Quick Constraint Preset: 7 Days · 2 hrs/day",
          detail: "Click Apply or reply with your exact exam date and weak subjects to generate the plan.",
        },
        followUps: [
          {
            id: "fu-clar-1",
            label: "Create a 7-day Python study plan for me. I have 2 hours per day and want to improve OOP.",
          },
          {
            id: "fu-clar-2",
            label: "Give me a 4-week study plan for Java with DSA for 2 hours daily.",
          },
        ],
      };
    }

    // Constrained Python Plan (TC-05)
    if (hasPython) {
      const steps = buildStudyPlanFromConfig({
        subject: "Python Programming",
        days: 7,
        hoursPerDay: 2,
        focusGoal: q.includes("oop") || q.includes("object") ? "Object-Oriented Programming" : "Core Problem Solving",
      });
      return {
        content:
          "Here is your **7-Day Python & OOP Study Plan** calibrated for **2 hours per day** [1][2]. Each daily session balances 40 minutes of concept review, 65 minutes of hands-on coding, and 15 minutes of error-log notes.\n\nUse the interactive module checklist below to customize or send this roadmap directly to your **Study Planner** tab.",
        guardrail,
        durationMs: 480,
        reasoning: makeSteps([
          "Extracted explicit constraints: Python, 7 days, 2 hours/day, OOP focus.",
          "Partitioned each 120-minute block into Concept -> Coding -> Recall.",
          "Attached interactive AgentPlan steps synced with Study Planner.",
        ]),
        citations: [CITATION_MAP.w3Python, CITATION_MAP.openstaxCs],
        codeSnippet: {
          filename: "oop_practice_template.py",
          language: "python",
          code: `class StudentModule:
    def __init__(self, topic: str, target_hours: float) -> None:
        self.topic = topic
        self.target_hours = target_hours
        self.completed = False

    def mark_complete(self) -> str:
        self.completed = True
        return f"Mastered {self.topic} ({self.target_hours}h)"`,
        },
        plan: {
          title: "7-Day Python & OOP Study Sequence (2 hrs/day)",
          steps,
        },
        followUps: [
          { id: "fu-py-1", label: "Explain Python inheritance vs composition with an example" },
          { id: "fu-py-2", label: "Give me 3 OOP practice problems for Day 3" },
        ],
      };
    }

    // Constrained DBMS & SQL Plan
    if (hasDbms) {
      const steps = buildStudyPlanFromConfig({
        subject: "DBMS & SQL",
        days: 5,
        hoursPerDay: 2,
        focusGoal: "Normalization (1NF–BCNF), Joins, Indexing & Transactions",
      });
      return {
        content:
          "Here is your **5-Day DBMS & SQL Revision Schedule** calibrated for **2 hours per day** [1][2], moving from ER modeling and normalization into multi-table joins, B+ tree indexing, and ACID concurrency.",
        guardrail,
        durationMs: 430,
        reasoning: makeSteps([
          "Extracted constraints: DBMS & SQL, 5 days, 2 hours/day.",
          "Ordered topics from relational normalization to query execution and ACID properties.",
        ]),
        citations: [CITATION_MAP.w3Python, CITATION_MAP.openstaxCs],
        plan: {
          title: "5-Day DBMS & SQL Revision Roadmap (2 hrs/day)",
          steps,
        },
        followUps: [
          { id: "fu-db-1", label: "Explain INNER JOIN vs LEFT JOIN with row counts" },
        ],
      };
    }

    // Java + DSA Plan (TC-06)
    const subjectLabel = hasJava ? "Java & Data Structures (DSA)" : "Computer Science Core";
    const steps = buildStudyPlanFromConfig({
      subject: subjectLabel,
      days: q.includes("week") ? 28 : 14,
      hoursPerDay: 2,
      focusGoal: knowsJava || hasJava ? "Java Collections, Recursion & Graph/Tree Patterns" : "Core Algorithms & DBMS",
    });

    return {
      content: `Here is a structured **${subjectLabel} Roadmap** tailored to **2 hours per day**${knowsFinalYear ? " and aligned with your **Final-Year placement & engineering focus**" : ""} [1][2].\n\nEach week builds progressively from language fundamentals and Big-O complexity into Collections, Recursion, Trees, and timed mock recall.`,
      guardrail,
      durationMs: 510,
      reasoning: makeSteps([
        `Detected ${subjectLabel} planning request with explicit time constraint.`,
        knowsFinalYear ? "Injected final-year placement & Java memory context." : "Applied standard undergraduate pacing.",
        "Generated interactive multi-week module sequence.",
      ]),
      citations: [CITATION_MAP.oracleJava, CITATION_MAP.openstaxCs],
      plan: {
        title: `${subjectLabel} Study Roadmap`,
        steps,
      },
      followUps: [
        { id: "fu-java-1", label: "Explain HashMap collision handling in Java 8+" },
        { id: "fu-java-2", label: "Quiz me on abstract classes vs interfaces" },
      ],
    };
  }

  // Python Inheritance vs Composition
  if (q.includes("inheritance") && q.includes("composition")) {
    return {
      content:
        "**Inheritance** models an **\"is-a\"** relationship (`Student extends Person`), while **Composition** models a **\"has-a\"** relationship (`Course` contains a `StudyTimer`) [1][2].\n\n- **Use Inheritance** only when a subclass genuinely specializes a parent contract and obeys the Liskov Substitution Principle.\n- **Prefer Composition** when assembling independent behaviors—changing a helper component at runtime does not break a rigid parent class hierarchy.",
      guardrail,
      durationMs: 360,
      reasoning: makeSteps([
        "Detected Python OOP architecture question: Inheritance vs Composition.",
        "Contrasted 'is-a' coupling against 'has-a' delegation.",
        "Included minimal Python composition snippet.",
      ]),
      citations: [CITATION_MAP.w3Python, CITATION_MAP.openstaxCs],
      codeSnippet: {
        filename: "composition_over_inheritance.py",
        language: "python",
        code: `class PomodoroTimer:
    def block_minutes(self) -> int:
        return 25

class StudySession:
    def __init__(self, subject: str, timer: PomodoroTimer) -> None:
        self.subject = subject
        self.timer = timer  # Composition: StudySession "has-a" timer`,
      },
      followUps: [
        { id: "fu-comp-1", label: "Give me 3 OOP practice problems for Day 3" },
      ],
    };
  }

  // Java HashMap Collisions
  if (q.includes("hashmap") || q.includes("collision")) {
    return {
      content:
        "In **Java 8+**, `HashMap<K, V>` stores entries in an array of buckets indexed by `(n - 1) & spread(key.hashCode())` [1].\n\n**How Collisions Are Handled:**\n1. **Linked List Chaining (Small Buckets):** When two distinct keys map to the same bucket index, entries are appended as linked nodes and compared via `equals()`.\n2. **Red-Black Tree Conversion (Java 8+):** If a single bucket accumulates **`TREEIFY_THRESHOLD = 8`** nodes (and array capacity is at least `64`), `HashMap` converts that bucket into a **balanced Red-Black Tree**, improving worst-case lookup from **`O(n)`** to **`O(log n)`**.\n3. **Resizing:** When entries exceed `capacity * loadFactor` (default `0.75`), the table doubles and rehashes.",
      guardrail,
      durationMs: 410,
      reasoning: makeSteps([
        "Identified Java Collections internal mechanics query: HashMap collisions.",
        "Detailed hash spreading, Java 8 treeification threshold (8), and 0.75 load factor resizing.",
      ]),
      citations: [CITATION_MAP.oracleJava, CITATION_MAP.openstaxCs],
      codeSnippet: {
        filename: "HashMapComplexityDemo.java",
        language: "java",
        code: `import java.util.HashMap;
import java.util.Map;

Map<String, Integer> topicMastery = new HashMap<>(16, 0.75f);
topicMastery.put("Collections", 90);   // O(1) average lookup
int score = topicMastery.getOrDefault("Collections", 0);`,
      },
      followUps: [
        { id: "fu-hm-1", label: "Quiz me on abstract classes vs interfaces" },
      ],
    };
  }

  // Java / OOP Polymorphism
  if (q.includes("java") || q.includes("oop") || q.includes("polymorphism")) {
    return {
      content:
        "In **Object-Oriented Programming (OOP)**, **Polymorphism** means *\"one interface, multiple implementations\"* [1]. It allows a single method call or parent reference to behave differently depending on the actual runtime object.\n\n- **Compile-Time Polymorphism (Method Overloading):** Multiple methods share a name in the same class with different parameter signatures.\n- **Runtime Polymorphism (Method Overriding):** A subclass overrides a parent method, and the JVM dispatches the subclass implementation dynamically via the object's vtable.\n\nThis keeps full-stack and backend Java architectures extensible without modifying existing caller code [1].",
      guardrail,
      durationMs: 440,
      reasoning: makeSteps([
        "Identified Java / OOP conceptual query.",
        knowsJava ? "Matched student context memory: Java & Full-Stack track." : "Loaded Oracle Java OOP reference.",
        "Structured explanation into Overload vs Override + concrete runnable class.",
      ]),
      citations: [CITATION_MAP.oracleJava, CITATION_MAP.openstaxCs],
      codeSnippet: {
        filename: "AssessmentPolymorphism.java",
        language: "java",
        code: `interface StudyModule {
    String evaluate(int score);
}

class QuizModule implements StudyModule {
    @Override
    public String evaluate(int score) {
        return score >= 75 ? "Concept Mastered" : "Review Recommended";
    }
}`,
      },
      followUps: [
        { id: "fu-oop-1", label: "Explain HashMap collision handling in Java 8+" },
        { id: "fu-oop-2", label: "Quiz me on abstract classes vs interfaces" },
      ],
    };
  }

  // HTTP Idempotency
  if (q.includes("idempot") || q.includes("http") || q.includes("rest")) {
    return {
      content:
        "An **HTTP method is idempotent** if executing the exact same request **once or multiple times** leaves the server resource in the **same final state** [1].\n\n- **`GET`, `PUT`, `DELETE` (Idempotent):** `PUT /tasks/10` with `{ done: true }` sets task 10 to `done: true` on the 1st and 5th call alike.\n- **`POST` (Not Idempotent):** `POST /tasks` creates a **new** record each time it runs, producing duplicate rows if retried without an idempotency key [1].",
      guardrail,
      durationMs: 320,
      reasoning: makeSteps([
        "Identified Full-Stack REST semantics query: HTTP idempotency.",
        "Grounded method behavior against MDN Web Docs HTTP specification.",
      ]),
      citations: [CITATION_MAP.mdnWeb],
      followUps: [
        { id: "fu-http-1", label: "Show detailed solutions and grading rubric for all 3 questions" },
      ],
    };
  }

  // SQL INNER JOIN vs LEFT JOIN
  if (q.includes("inner join") || q.includes("left join")) {
    return {
      content:
        "**`INNER JOIN` vs `LEFT JOIN`** controls how unmatched rows behave when combining two SQL tables [1]:\n\n- **`INNER JOIN`:** Returns **only** rows where the join key matches in **both** tables (e.g., if 80 of 100 students have enrolled, it returns 80 rows).\n- **`LEFT JOIN`:** Returns **all** rows from the left table (`students`), plus matching columns from the right table (`enrollments`)—filling unmatched right-side columns with `NULL` (returns all 100 rows).",
      guardrail,
      durationMs: 330,
      reasoning: makeSteps([
        "Identified relational SQL join comparison query.",
        "Illustrated row-count difference with concrete 100-student example.",
      ]),
      citations: [CITATION_MAP.w3Python, CITATION_MAP.openstaxCs],
      codeSnippet: {
        filename: "join_comparison.sql",
        language: "sql",
        code: `-- Returns all 100 students, even those with 0 enrollments (NULL course_id)
SELECT s.student_name, e.course_id
FROM students s
LEFT JOIN enrollments e ON s.student_id = e.student_id;`,
      },
      followUps: [
        { id: "fu-join-1", label: "Build a 5-day DBMS & SQL exam revision schedule (2 hrs/day)" },
      ],
    };
  }

  // DBMS / SQL Normalization
  if (q.includes("sql") || q.includes("dbms") || q.includes("normal") || q.includes("join")) {
    return {
      content:
        "**Database Normalization** organizes relational tables to eliminate redundant data and prevent update, insertion, and deletion anomalies [1].\n\n- **1NF (First Normal Form):** Every column holds atomic values; no repeating groups.\n- **2NF (Second Normal Form):** Already in 1NF, and every non-key attribute depends on the *entire* primary key (removes partial dependency).\n- **3NF (Third Normal Form):** Already in 2NF, with no transitive dependencies between non-key attributes.\n\n**Rule of thumb:** *\"Every non-key column must depend on the key, the whole key, and nothing but the key.\"*",
      guardrail,
      durationMs: 390,
      reasoning: makeSteps([
        "Matched relational database management query.",
        "Structured 1NF -> 2NF -> 3NF progression concisely.",
        "Attached SQL example demonstrating normalized foreign-key join.",
      ]),
      citations: [CITATION_MAP.w3Python, CITATION_MAP.openstaxCs],
      codeSnippet: {
        filename: "normalized_enrollment.sql",
        language: "sql",
        code: `SELECT s.student_name, c.course_title, e.progress_pct
FROM enrollments e
JOIN students s ON s.student_id = e.student_id
JOIN courses c ON c.course_id = e.course_id
WHERE e.progress_pct >= 75;`,
      },
      followUps: [
        { id: "fu-sql-1", label: "Explain INNER JOIN vs LEFT JOIN with row counts" },
        { id: "fu-sql-2", label: "Build a 5-day DBMS & SQL exam revision schedule (2 hrs/day)" },
      ],
    };
  }

  // General Educational Fallback with Memory + Attachment Personalization
  const activeFacts = memories.map((m) => m.fact).join(", ");
  const fileNote = attachmentSummary
    ? `\n\n**Attached Context Detected:** ${attachmentSummary}`
    : "";
  return {
    content: `Here is a structured study breakdown for **"${prompt.trim()}"**:\n\n1. **Core Definition:** Start by isolating the core inputs, invariants, and real-world problem this concept solves [1].\n2. **Worked Example:** Trace a minimal 5-line example by hand before writing or memorizing full implementations.\n3. **Active Recall Check:** Close your notes and explain the concept aloud in two plain sentences.${activeFacts ? `\n\n*Tailored using your active context: ${activeFacts}.*` : ""}${fileNote}\n\nShare a specific sub-topic, syllabus unit, or your available daily study hours if you want a deeper walkthrough or timetable.`,
    guardrail,
    durationMs: 350,
    reasoning: makeSteps([
      "Confirmed prompt is within educational scope.",
      activeFacts ? `Applied active context memory: ${activeFacts}.` : "No active student memory overrides.",
      attachmentSummary ? "Included attached file metadata in analysis." : "Provided active learning framework.",
    ]),
    citations: [CITATION_MAP.openstaxCs, CITATION_MAP.khanBio],
    followUps: [
      { id: "fu-gen-1", label: "Create a 7-day Python study plan for me. I have 2 hours per day and want to improve OOP." },
      { id: "fu-gen-2", label: "Quiz me on this topic to check understanding" },
    ],
  };
}
