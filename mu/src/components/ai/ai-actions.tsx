"use client";
import Link from "next/link";
import { Sparkles } from "lucide-react";
export function AiActionMenu({ title, subject }: { title: string; subject?: string | null }) {
  const base = new URLSearchParams({ sourceTitle: title, ...(subject ? { subject } : {}) }).toString();
  const items = [
    ["Summarize this document", `/academic-tools/summarizer?${base}&mode=short`],
    ["Exam-oriented summary", `/academic-tools/summarizer?${base}&mode=exam`],
    ["Extract important formulas", `/academic-tools/summarizer?${base}&mode=formulas`],
    ["Generate revision notes", `/academic-tools/summarizer?${base}&mode=revision`],
    ["Generate MCQs", `/academic-tools/quiz?${new URLSearchParams({ subject: subject ?? title, topic: title })}`],
  ];
  return (
    <div className="card p-4">
      <p className="text-sm font-semibold inline-flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" />AI actions</p>
      <p className="text-xs muted mt-1">Paste the document text into the tool — AI output is a study aid, not a verified source.</p>
      <ul className="mt-3 space-y-1">{items.map(([l, h]) => <li key={h}><Link href={h} className="block rounded-md px-2 py-1.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">{l}</Link></li>)}</ul>
    </div>
  );
}
