import { useState } from "react";
import { BookMarked, ExternalLink, HelpCircle, Plus, Search } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { KNOWLEDGE_FAQS, KNOWLEDGE_SOURCES, type KnowledgeFAQ } from "@/data/knowledgeBase";
import { cn } from "@/lib/utils";

const CATEGORIES = ["All", "Open Textbook", "Curriculum", "Programming", "Web Standards"] as const;

export function KnowledgeBaseView() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [faqs, setFaqs] = useState<KnowledgeFAQ[]>(KNOWLEDGE_FAQS);
  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");

  const filteredSources = KNOWLEDGE_SOURCES.filter((src) => {
    const matchesCategory = category === "All" || src.category === category;
    const q = query.toLowerCase();
    const matchesQuery =
      !q ||
      src.name.toLowerCase().includes(q) ||
      src.summary.toLowerCase().includes(q) ||
      src.subjects.some((s) => s.toLowerCase().includes(q));
    return matchesCategory && matchesQuery;
  });

  function handleAddFaq(e: React.FormEvent) {
    e.preventDefault();
    if (!newQuestion.trim() || !newAnswer.trim()) return;
    setFaqs((prev) => [
      {
        id: `faq-custom-${Date.now()}`,
        question: newQuestion.trim(),
        answer: newAnswer.trim(),
        category: "Capabilities",
      },
      ...prev,
    ]);
    setNewQuestion("");
    setNewAnswer("");
  }

  return (
    <div className="space-y-6">
      {/* Search & Category Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookMarked className="size-4 text-primary" />
            Verified Open-Educational Knowledge Sources (SDG 4)
          </CardTitle>
          <CardDescription>
            EduGuide grounds conceptual answers and syllabus references in vetted open-access curricula and technical documentation.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search subjects (Java, Python, Calculus, NCERT...)"
                className="w-full rounded-xl border border-border bg-background pl-9 pr-3 py-2 text-xs text-foreground outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    category === cat
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {filteredSources.map((src) => (
              <div
                key={src.id}
                className="flex flex-col justify-between rounded-xl border border-border bg-background/60 p-4 transition-colors hover:border-primary/40"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-md bg-accent px-2 py-0.5 font-mono text-[10px] font-medium text-accent-foreground">
                      {src.category}
                    </span>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${src.name}`}
                      className="text-muted-foreground hover:text-primary"
                    >
                      <ExternalLink className="size-3.5" />
                    </a>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">{src.name}</h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">{src.summary}</p>
                </div>

                <div className="mt-3 flex flex-wrap gap-1 border-t border-border/70 pt-2.5">
                  {src.subjects.map((sub) => (
                    <span
                      key={sub}
                      className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Configured FAQs + Custom Rule Addition */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="size-4 text-primary" />
              Curated Pedagogical FAQ Repository
            </CardTitle>
            <CardDescription>
              Frequently asked guidance rules governing assistant behavior, planning, and academic honesty.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {faqs.map((faq) => (
              <div key={faq.id} className="rounded-xl border border-border bg-background/60 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-semibold text-foreground">{faq.question}</h4>
                  <span className="shrink-0 rounded bg-muted px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                    {faq.category}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{faq.answer}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Add Course Note / Custom FAQ</CardTitle>
            <CardDescription>
              Extend the local knowledge repository with subject-specific syllabus clarifications.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddFaq} className="space-y-3">
              <div className="space-y-1">
                <label htmlFor="faq-q" className="block text-xs font-semibold text-foreground">
                  Question / Topic Prompt
                </label>
                <input
                  id="faq-q"
                  type="text"
                  required
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="e.g. Which textbooks cover Computer Networks?"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-primary"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="faq-a" className="block text-xs font-semibold text-foreground">
                  Verified Answer / Guidance
                </label>
                <textarea
                  id="faq-a"
                  rows={3}
                  required
                  value={newAnswer}
                  onChange={(e) => setNewAnswer(e.target.value)}
                  placeholder="Summarize the recommended syllabus notes or open resources..."
                  className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-primary"
                />
              </div>
              <Button type="submit" className="w-full">
                <Plus className="size-4" />
                Save Entry to Knowledge Base
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
