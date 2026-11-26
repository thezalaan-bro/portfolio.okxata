"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Alert, Badge, Button, Field, Input, Select, Textarea } from "@/components/ui";
import { apiFetch, useMutation } from "@/hooks/use-api";

const modes = [["short", "Short summary"], ["detailed", "Detailed summary"], ["exam", "Exam-oriented summary"], ["chapter", "Chapter-wise summary"], ["definitions", "Important definitions"], ["formulas", "Important formulas"], ["concepts", "Key concepts"], ["revision", "Revision notes"]];
export function Summarizer({ loggedIn, configured, initial }: { loggedIn: boolean; configured: boolean; initial: { mode?: string; sourceTitle?: string } }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [mode, setMode] = useState(initial.mode ?? "short");
  const [title, setTitle] = useState(initial.sourceTitle ?? "");
  const [save, setSave] = useState(true);
  const [out, setOut] = useState<string | null>(null);
  const m = useMutation(async () => apiFetch<{ content: string }>("/api/ai/summarize", { method: "POST", json: { text, mode, sourceTitle: title, save } }));
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form className="card p-5 space-y-4" onSubmit={async (e) => { e.preventDefault(); if (!loggedIn) return router.push("/login?next=/academic-tools/summarizer"); const r = await m.run(undefined); if (r) setOut(r.content); }}>
        {!configured && <Alert tone="amber" title="AI provider not connected">Set AI_API_KEY on the server to enable summaries.</Alert>}
        <Field label="Source title" htmlFor="st"><Input id="st" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Fluid Mechanics — Chapter 3" /></Field>
        <Field label="Summary mode" htmlFor="mode"><Select id="mode" value={mode} onChange={(e) => setMode(e.target.value)}>{modes.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></Field>
        <Field label="Paste your notes / document text" htmlFor="txt" hint={`${text.length.toLocaleString()} / 20,000 characters. Only paste material you have the right to use.`}><Textarea id="txt" value={text} onChange={(e) => setText(e.target.value)} rows={14} maxLength={20000} required minLength={50} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} className="h-4 w-4" />Save summary to my dashboard</label>
        {m.error && <Alert tone="red">{m.error}</Alert>}
        <Button type="submit" loading={m.loading} disabled={text.trim().length < 50}>{loggedIn ? "Generate summary" : "Log in to summarize"}</Button>
      </form>
      <div className="card p-5 min-h-[300px]">
        <div className="flex items-center justify-between mb-3"><h2 className="font-semibold">Result</h2>{out && <Badge tone="purple">AI-generated</Badge>}</div>
        {out ? <div className="prose-md"><ReactMarkdown remarkPlugins={[remarkGfm]}>{out}</ReactMarkdown></div> : <p className="text-sm muted">Your summary will appear here. AI summaries are study aids — check them against the original text.</p>}
      </div>
    </div>
  );
}
