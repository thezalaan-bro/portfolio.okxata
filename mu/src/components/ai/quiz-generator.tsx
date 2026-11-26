"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Timer, RotateCcw } from "lucide-react";
import { Alert, Badge, Button, Field, Input, Select, Textarea } from "@/components/ui";
import { apiFetch, useMutation } from "@/hooks/use-api";
import { cn } from "@/lib/utils";

type Q = { id: string; prompt: string; questionType: string; options: { id: string; label: string }[] };
type R = { questionId: string; correct: boolean; correctAnswer: string; explanation: string | null; given: string };

export function QuizGenerator({ loggedIn, configured, initial }: { loggedIn: boolean; configured: boolean; initial: { subject?: string; topic?: string } }) {
  const router = useRouter();
  const [form, setForm] = useState({ subject: initial.subject ?? "", topic: initial.topic ?? "", difficulty: "medium", count: 5, questionType: "mcq", sourceText: "" });
  const [quiz, setQuiz] = useState<{ id: string; title: string } | null>(null);
  const [qs, setQs] = useState<Q[]>([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ score: number; total: number; results: R[] } | null>(null);
  const [seconds, setSeconds] = useState(0);
  const gen = useMutation(async () => apiFetch<{ quiz: { id: string; title: string }; questions: Q[] }>("/api/ai/quiz", { method: "POST", json: form }));
  const sub = useMutation(async () => apiFetch<{ score: number; total: number; results: R[] }>("/api/quiz/submit", { method: "POST", json: { quizId: quiz!.id, answers } }));
  useEffect(() => { if (!quiz || result) return; const t = setInterval(() => setSeconds((s) => s + 1), 1000); return () => clearInterval(t); }, [quiz, result]);

  const start = async (e: React.FormEvent) => { e.preventDefault(); if (!loggedIn) return router.push("/login?next=/academic-tools/quiz"); const r = await gen.run(undefined); if (r) { setQuiz(r.quiz); setQs(r.questions); setIdx(0); setAnswers({}); setResult(null); setSeconds(0); } };
  const submit = async () => { const r = await sub.run(undefined); if (r) setResult(r); };
  const retryWrong = () => { if (!result) return; const wrong = new Set(result.results.filter((r) => !r.correct).map((r) => r.questionId)); setQs((q) => q.filter((x) => wrong.has(x.id))); setAnswers({}); setIdx(0); setResult(null); setSeconds(0); };

  if (!quiz) return (
    <form onSubmit={start} className="card p-5 space-y-4 max-w-2xl">
      {!configured && <Alert tone="amber" title="AI provider not connected">Set AI_API_KEY on the server to enable quiz generation.</Alert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Subject" htmlFor="subject"><Input id="subject" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g. Data Structures & Algorithms" /></Field>
        <Field label="Chapter / topic (optional)" htmlFor="topic"><Input id="topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} placeholder="e.g. Binary trees" /></Field>
        <Field label="Difficulty" htmlFor="difficulty"><Select id="difficulty" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></Select></Field>
        <Field label="Question type" htmlFor="qt"><Select id="qt" value={form.questionType} onChange={(e) => setForm({ ...form, questionType: e.target.value })}><option value="mcq">Multiple choice</option><option value="true_false">True / False</option><option value="short">Short answer</option><option value="numerical">Numerical</option></Select></Field>
        <Field label="Number of questions" htmlFor="count"><Input id="count" type="number" min={3} max={15} value={form.count} onChange={(e) => setForm({ ...form, count: Number(e.target.value) })} /></Field>
      </div>
      <Field label="Generate from your notes (optional)" htmlFor="src" hint="Paste text; questions will be based only on this material."><Textarea id="src" rows={5} maxLength={12000} value={form.sourceText} onChange={(e) => setForm({ ...form, sourceText: e.target.value })} /></Field>
      {gen.error && <Alert tone="red">{gen.error}</Alert>}
      <Button type="submit" loading={gen.loading}>{loggedIn ? "Generate quiz" : "Log in to generate"}</Button>
    </form>
  );

  if (result) {
    const pct = Math.round((result.score / Math.max(1, result.total)) * 100);
    return (
      <div className="space-y-4 max-w-3xl">
        <div className="card p-6 text-center"><p className="text-xs uppercase muted">Score</p><p className="text-5xl font-bold text-primary mt-1">{result.score}/{result.total}</p><p className="muted text-sm mt-1">{pct}% · {Math.floor(seconds / 60)}m {seconds % 60}s</p>
          <p className="text-sm mt-3">{pct >= 80 ? "Excellent — you have a strong grasp of this topic." : pct >= 50 ? "Good progress. Review the explanations for the questions you missed." : "This topic needs more revision. Re-read the material and retry the incorrect questions."}</p>
          <div className="mt-4 flex justify-center gap-2">{result.score < result.total && <Button variant="outline" onClick={retryWrong}><RotateCcw className="h-4 w-4" />Retry incorrect</Button>}<Button onClick={() => { setQuiz(null); setQs([]); }}>New quiz</Button></div></div>
        {qs.map((q, i) => { const r = result.results.find((x) => x.questionId === q.id)!; return (
          <div key={q.id} className={cn("card p-5 border-l-4", r.correct ? "border-l-emerald-500" : "border-l-red-500")}>
            <div className="flex items-start gap-2">{r.correct ? <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" /> : <XCircle className="h-5 w-5 text-red-600 shrink-0" />}<p className="font-medium">{i + 1}. {q.prompt}</p></div>
            <p className="text-sm mt-2">Your answer: <span className={r.correct ? "text-emerald-700" : "text-red-700"}>{q.options.find((o) => o.id === r.given)?.label ?? r.given ?? "—"}</span></p>
            {!r.correct && <p className="text-sm">Correct answer: <span className="font-medium">{r.correctAnswer}</span></p>}
            {r.explanation && <p className="text-sm muted mt-2 border-t border-[var(--line)] pt-2">{r.explanation}</p>}
          </div>
        ); })}
      </div>
    );
  }

  const q = qs[idx];
  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-3"><div className="flex items-center gap-2"><Badge tone="purple">AI-generated</Badge><span className="text-sm font-medium">{quiz.title}</span></div><span className="inline-flex items-center gap-1 text-sm muted"><Timer className="h-4 w-4" />{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</span></div>
      <div className="flex gap-1 mb-4 flex-wrap">{qs.map((x, i) => <button key={x.id} onClick={() => setIdx(i)} className={cn("h-8 w-8 rounded-md text-xs font-medium border", i === idx ? "border-primary bg-primary text-white" : answers[x.id] ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10" : "border-[var(--line)]")}>{i + 1}</button>)}</div>
      <div className="card p-6">
        <p className="text-xs muted mb-2">Question {idx + 1} of {qs.length}</p>
        <p className="font-medium text-lg">{q.prompt}</p>
        <div className="mt-4 space-y-2">
          {q.options.length ? q.options.map((o) => <label key={o.id} className={cn("flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:border-primary", answers[q.id] === o.id ? "border-primary bg-primary-light dark:bg-primary/15" : "border-[var(--line)]")}><input type="radio" name={q.id} className="h-4 w-4" checked={answers[q.id] === o.id} onChange={() => setAnswers({ ...answers, [q.id]: o.id })} /><span className="text-sm">{o.label}</span></label>)
            : <Input value={answers[q.id] ?? ""} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} placeholder="Type your answer" />}
        </div>
        <div className="mt-5 flex items-center justify-between"><Button variant="outline" onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0}>Previous</Button>{idx < qs.length - 1 ? <Button onClick={() => setIdx((i) => i + 1)}>Next</Button> : <Button variant="success" onClick={submit} loading={sub.loading}>Submit test</Button>}</div>
        {sub.error && <Alert tone="red" className="mt-3">{sub.error}</Alert>}
      </div>
    </div>
  );
}
