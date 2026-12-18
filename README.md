# EduGuide — AI-Powered Student Learning Assistant

**EduGuide** is a full-featured academic learning assistant web application built with **React 19, TypeScript, Vite, Tailwind CSS v4, Spectrum UI, Watermelon UI, Recharts, and Lenis**, aligned with **United Nations Sustainable Development Goal 4 (SDG 4: Quality Education)**.

- **Author:** Ajinkya More
- **Email:** [ajinkyamore828@gmail.com](mailto:ajinkyamore828@gmail.com)
- **Institution:** Ashokrao Mane Group Of Institutions
- **Target Repository:** `https://github.com/ajinkyamore828-aj26/EduGuide-AI-Student-Learning-Assistant`

---

## Problem Statement

Students have diverse academic backgrounds, learning paces, subject prerequisites, and examination deadlines. Static search engines and generic study advice often fail to simplify difficult concepts, clarify missing schedule constraints, or tailor study plans to a learner's actual daily time budget. EduGuide addresses this gap by delivering first-level conversational tutoring, constraint-aware study planning, open-educational knowledge citations, and strict academic integrity boundaries inside a responsive web workspace.

## Core Capabilities

1. **AI Tutor Workspace (`src/components/workspace/TutorWorkspace.tsx`):**
   - Multi-session learning sidebar (`ConversationList`) with thread pinning and instant session switching.
   - Transparent **Pedagogical Reasoning Trace** (`ReasoningTrace`) explaining how each answer was derived.
   - **Grounded Citation Pipeline** (`StreamingText`) linking explanations to verified open-educational textbooks and standards (OpenStax, NCERT, Khan Academy, MDN Web Docs, W3Schools, Oracle Java Docs).
   - **Clarification-First Protocol:** Requests missing syllabus focus, duration, and daily study hours before issuing a study schedule.
   - **Editable Student Context Memory (`MemoryChips`):** Stores explicit student-shared constraints (e.g., *4th Year B.Tech CSE*, *Java & Full Stack*, *2 hrs/day*) with full user control to add or forget facts.
   - **Optional Live Gemini API Hook:** Runs 100% locally via the deterministic pedagogical engine (`src/lib/eduEngine.ts`) or optionally accepts a session-only Gemini API key.
2. **Constraint-Aware Study Planner (`src/components/workspace/StudyPlannerView.tsx`):**
   - Generates tailored multi-day or multi-week study sequences (`AgentPlan` & `OnboardingChecklist`) based on target subject, days remaining, daily available hours, and weak areas.
   - One-click sync from Tutor conversations to the Study Planner checklist and Markdown (`.md`) schedule export.
3. **Curated Knowledge Base (`src/components/workspace/KnowledgeBaseView.tsx`):**
   - Searchable, category-filtered index of verified SDG 4 open-access sources and pedagogical FAQs, plus custom study note addition.
4. **Safety Guardrails & Learning Analytics (`src/components/workspace/AnalyticsSafetyView.tsx`):**
   - Interactive **8-Case Guardrail & Functional Verification Suite (`TC-01` to `TC-08`)** running directly against `generateLocalEduResponse`.
   - Weekly planned vs. completed study hours and mastery progression visualization (`recharts`).

## Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | React 19 + TypeScript + Vite 6 | Modular, strictly typed single-page workspace |
| **Styling & Motion** | Tailwind CSS v4 + Motion + Lenis | Daylight-first academic editorial design & smooth scrolling |
| **Component Systems** | Watermelon UI & Spectrum UI | AI assistant blocks, fluid navigation tabs, checklists, code blocks |
| **Data Visualization** | Recharts + Lucide React | Study cadence/mastery curves and accessible vector iconography |
| **Pedagogical Engine** | `src/lib/eduEngine.ts` | Intent routing, memory injection, scope guardrails, study plan synthesis |

## Running Locally

```bash
npm install
npm run dev
```

To create a verified production bundle:

```bash
npm run build
```

## Project Structure

- `src/App.tsx` — Main workspace shell, Lenis smooth scroll, dual desktop/mobile navigation, and shared state
- `src/lib/eduEngine.ts` — Pedagogical response generator, safety/integrity guardrails, and study plan builder
- `src/data/knowledgeBase.ts` — Open-educational sources, FAQs, citations, and automated test specifications
- `src/components/spectrumui/` — Adapted Spectrum UI AI blocks (`PromptComposer`, `ReasoningTrace`, `StreamingText`, `AgentPlan`, `MemoryChips`, `CodeBlock`, `InsightCards`)
- `src/components/watermelon/` — Adapted Watermelon UI `FluidTabs` and `OnboardingChecklist`
- `docs/` — Architecture notes and verification test matrix
- `screenshots/` — Verified desktop and mobile application captures
- `EduGuide_Project_Report.docx` & `EduGuide_Project_Report.pdf` — Academic project report documentation

---

Developed as an academic SDG 4 engineering project by **Ajinkya More** (`ajinkyamore828@gmail.com`) at **Ashokrao Mane Group Of Institutions**.
