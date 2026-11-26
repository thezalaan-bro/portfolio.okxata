import Link from "next/link";
import { Bot } from "lucide-react";
import { desc, eq } from "drizzle-orm";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { db } from "@/db";
import { aiConversations, aiSummaries, quizAttempts, quizzes } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { Badge, EmptyState, PageHeader } from "@/components/ui";
import { formatDate } from "@/lib/utils";
export default async function AiHistoryPage() {
  const user = await requireUser();
  const [convs, sums, attempts] = await Promise.all([
    db.select().from(aiConversations).where(eq(aiConversations.userId, user.id)).orderBy(desc(aiConversations.updatedAt)).limit(30),
    db.select().from(aiSummaries).where(eq(aiSummaries.userId, user.id)).orderBy(desc(aiSummaries.createdAt)).limit(20),
    db.select({ a: quizAttempts, q: quizzes }).from(quizAttempts).innerJoin(quizzes, eq(quizzes.id, quizAttempts.quizId)).where(eq(quizAttempts.userId, user.id)).orderBy(desc(quizAttempts.completedAt)).limit(20),
  ]);
  return (
    <div className="space-y-8">
      <PageHeader title="AI history" description="Your conversations, saved summaries and quiz attempts." />
      <section><h2 className="font-semibold mb-2">Conversations</h2>{convs.length ? <div className="card divide-y divide-[var(--line)]">{convs.map((c) => <Link key={c.id} href="/ai-tutor" className="flex justify-between p-3 text-sm hover:bg-slate-50 dark:hover:bg-slate-800/50"><span className="line-clamp-1">{c.title}</span><span className="text-xs muted shrink-0">{formatDate(c.updatedAt)}</span></Link>)}</div> : <EmptyState icon={Bot} title="No conversations yet" />}</section>
      <section><h2 className="font-semibold mb-2">Quiz attempts</h2>{attempts.length ? <div className="card divide-y divide-[var(--line)]">{attempts.map(({ a, q }) => <div key={a.id} className="flex justify-between p-3 text-sm"><span className="line-clamp-1">{q.title} {q.isAiGenerated && <Badge tone="purple">AI</Badge>}</span><span className="font-semibold shrink-0">{a.score}/{a.total}</span></div>)}</div> : <p className="text-sm muted">No quiz attempts yet.</p>}</section>
      <section><h2 className="font-semibold mb-2">Saved summaries</h2>{sums.length ? <div className="space-y-3">{sums.map((s) => <details key={s.id} className="card p-4"><summary className="cursor-pointer text-sm font-medium flex items-center gap-2">{s.sourceTitle ?? "Untitled"} <Badge>{s.mode}</Badge><span className="text-xs muted ml-auto">{formatDate(s.createdAt)}</span></summary><div className="prose-md mt-3"><ReactMarkdown remarkPlugins={[remarkGfm]}>{s.content}</ReactMarkdown></div></details>)}</div> : <p className="text-sm muted">No saved summaries yet.</p>}</section>
    </div>
  );
}
