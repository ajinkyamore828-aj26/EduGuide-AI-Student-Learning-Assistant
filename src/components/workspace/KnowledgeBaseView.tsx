import { useState } from "react";
import { BookMarked, ExternalLink, HelpCircle, Plus, Search, SearchX } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { KNOWLEDGE_SOURCES, type KnowledgeFAQ } from "@/data/knowledgeBase";
import { cn } from "@/lib/utils";

const CATEGORIES = ["All", "Open Textbook", "Curriculum", "Programming", "Web Standards"] as const;

interface KnowledgeBaseViewProps {
  faqs: KnowledgeFAQ[];
  onAddFaq: (question: string, answer: string) => void;
}

export function KnowledgeBaseView({ faqs, onAddFaq }: KnowledgeBaseViewProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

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

  function handleAddFaqSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newQuestion.trim() || !newAnswer.trim()) return;
    onAddFaq(newQuestion.trim(), newAnswer.trim());
    setNewQuestion("");
    setNewAnswer("");
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  }

  return (
    <div className="space-y-6">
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

          {filteredSources.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-background/50 py-10 text-center px-4">
              <SearchX className="size-7 text-muted-foreground mb-2" />
              <p className="text-sm font-semibold text-foreground">No matching resources found</p>
              <p className="mt-1 text-xs text-muted-foreground">
                No verified source matched "{query}" under {category}.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                }}
              >
                Reset filters
              </Button>
            </div>
          ) : (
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
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="size-4 text-primary" />
              Curated Pedagogical FAQ Repository
            </CardTitle>
            <CardDescription>
              Frequently asked guidance rules governing assistant behavior, planning, and academic honesty (synced live with AI Tutor).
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
              Entries added here persist locally and are automatically referenced by the AI Tutor.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddFaqSubmit} className="space-y-3">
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
              {savedNotice && (
                <p className="text-xs font-medium text-primary">
                  Saved to Knowledge Base — now searchable inside AI Tutor.
                </p>
              )}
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
