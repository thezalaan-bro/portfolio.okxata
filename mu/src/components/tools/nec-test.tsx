"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import { Alert, Badge, Button, EmptyState } from "@/components/ui";
import { apiFetch, useMutation } from "@/hooks/use-api";
import { cn } from "@/lib/utils";
import { BookmarkButton } from "@/components/notes/bookmark-button";
import { Award } from "lucide-react";

type Q = { id: string; prompt: string; isOfficial: boolean; sourceNote: string | null; options: { id: string; label: string }[] };
type R = { questionId: string; correct: boolean; correctOptionId?: string; explanation: string | null };
export function NecTest({ categoryId, questions, loggedIn }: { categoryId: string; questions: Q[]; loggedIn: boolean }) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ score: number; total: number; results: R[] } | null>(null);
  const m = useMutation(async () => apiFetch<{ score: number; total: number; results: R[] }>("/api/nec/submit", { method: "POST", json: { categoryId, answers } }));
  if (!questions.length) return <EmptyState icon={Award} title="No practice questions yet" description="Administrators can add questions for this category." />;
  const submit = async () => { if (!loggedIn) return router.push(`/login?next=${window.location.pathname}`); const r = await m.run(undefined); if (r) { setResult(r); window.scrollTo({ top: 0, behavior: "smooth" }); } };
  return (
    <div className="max-w-3xl space-y-4">
      {result && <div className="card p-6 text-center"><p className="text-xs uppercase muted">Result</p><p className="text-5xl font-bold text-primary mt-1">{result.score}/{result.total}</p><p className="text-sm muted mt-1">{Math.round((result.score / Math.max(1, result.total)) * 100)}% correct</p><Button className="mt-4" variant="outline" onClick={() => { setResult(null); setAnswers({}); }}>Retake test</Button></div>}
      {questions.map((q, i) => { const r = result?.results.find((x) => x.questionId === q.id); return (
        <div key={q.id} className={cn("card p-5", r && (r.correct ? "border-emerald-300" : "border-red-300"))}>
          <div className="flex items-start justify-between gap-3">
            <p className="font-medium">{i + 1}. {q.prompt}</p>
            <div className="flex items-center gap-1 shrink-0">{q.isOfficial ? <Badge tone="green">Official</Badge> : <Badge tone="gray">Community practice</Badge>}<BookmarkButton targetType="nec_question" targetId={q.id} /></div>
          </div>
          <div className="mt-3 space-y-2">
            {q.options.map((o) => { const chosen = answers[q.id] === o.id; const isCorrect = r?.correctOptionId === o.id; return (
              <label key={o.id} className={cn("flex items-center gap-3 rounded-lg border p-3 text-sm cursor-pointer", !r && chosen && "border-primary bg-primary-light dark:bg-primary/15", !r && !chosen && "border-[var(--line)] hover:border-primary", r && isCorrect && "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10", r && chosen && !isCorrect && "border-red-500 bg-red-50 dark:bg-red-500/10", r && !chosen && !isCorrect && "border-[var(--line)] opacity-70")}>
                <input type="radio" name={q.id} className="h-4 w-4" disabled={Boolean(r)} checked={chosen} onChange={() => setAnswers({ ...answers, [q.id]: o.id })} /><span className="flex-1">{o.label}</span>{r && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}{r && chosen && !isCorrect && <XCircle className="h-4 w-4 text-red-600" />}
              </label>
            ); })}
          </div>
          {r && r.explanation && <p className="mt-3 text-sm muted border-t border-[var(--line)] pt-3">{r.explanation}</p>}
          {q.sourceNote && <p className="mt-2 text-[11px] muted">{q.sourceNote}</p>}
        </div>
      ); })}
      {!result && <div className="flex items-center justify-between"><p className="text-sm muted">{Object.keys(answers).length}/{questions.length} answered</p><Button onClick={submit} loading={m.loading} disabled={Object.keys(answers).length === 0}>{loggedIn ? "Submit test" : "Log in to submit"}</Button></div>}
      {m.error && <Alert tone="red">{m.error}</Alert>}
    </div>
  );
}
