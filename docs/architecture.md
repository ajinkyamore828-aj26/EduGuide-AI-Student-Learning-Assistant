# EduGuide System Architecture & Pedagogical Design

**Author:** Ajinkya More (`ajinkyamore828@gmail.com`)  
**Institution:** Ashokrao Mane Group Of Institutions  
**Alignment:** United Nations SDG 4 — Quality Education

---

## 1. Architectural Overview

EduGuide is organized as a modular client-side React + TypeScript application separating **pedagogical reasoning (`src/lib/eduEngine.ts`)**, **curated academic data (`src/data/knowledgeBase.ts`)**, and **interactive UI components (`src/components/`)**.

### Core Processing Pipeline (`generateLocalEduResponse`)

1. **Scope & Integrity Guardrail Check (`checkEducationalGuardrail`):**
   - Inspects incoming student prompts for academic dishonesty (assignment plagiarism, live exam cheating), clinical/medical diagnosis requests, legal/financial advice, or unrelated non-educational chatter (sports scores, entertainment news).
   - Assigns one of three explicit states: `in-scope`, `redirected`, or `integrity-blocked`.
2. **Student Context Memory Injection (`MemoryItem[]`):**
   - Reads only explicit user-confirmed memory chips (academic year, core stack, daily study budget, explanation preference) from `App.tsx`.
   - Adapts examples and roadmap framing without fabricating unverified profile assumptions.
3. **Clarification-First Study Planning Protocol:**
   - When an exam-preparation or study-schedule intent is detected without concrete time or duration constraints, EduGuide asks structured follow-up questions instead of issuing a generic timetable.
   - Once constraints (`subject`, `days`, `hoursPerDay`, `focusGoal`) are supplied, `buildStudyPlanFromConfig` allocates each daily study block into 35% theory, 45% active practice, and 20% spaced recall.
4. **Grounded Citation Attachment:**
   - Links technical and scientific explanations to vetted open-access references (OpenStax, NCERT, Khan Academy, MDN Web Docs, W3Schools, Oracle Java Docs).
5. **Optional Live LLM Enhancement (Session-Only BYOK):**
   - Users may supply an optional Gemini API key inside Engine Configuration (held solely in memory during the session) while preserving the deterministic guardrail pre-filter.

## 2. UI & Accessibility Standards

- **Daylight-First Academic Theme:** Warm archival paper background (`#FAFAF8`), crisp charcoal typography (`#18181B`), clinical teal primary accent (`#0F766E`), and warm amber secondary highlight (`#D97706`), with optional user-toggleable dark studio mode.
- **Responsive Dual Navigation:** Sticky top `FluidTabs` navigation on desktop (`>= 768px`) and a fixed bottom dock (`>= 44px` tap targets, safe-area inset padding) on mobile viewports (`375px+`).
- **Smooth Navigation:** Lenis momentum scrolling initialized cleanly in `App.tsx` with full cleanup on unmount.
