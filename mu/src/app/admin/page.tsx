import Link from "next/link";
import { Users, BookOpen, FileQuestion, PlayCircle, Clock, Bell, Bot, Flag } from "lucide-react";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs } from "@/db/schema";
import { adminStats } from "@/lib/services/admin";
import { ButtonLink, PageHeader, Stat } from "@/components/ui";
import { timeAgo } from "@/lib/utils";
export default async function AdminHome() {
  const [s, recent] = await Promise.all([adminStats(), db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(10)]);
  return (
    <div>
      <PageHeader title="Admin dashboard" description="Live platform metrics and moderation queue." action={<ButtonLink href="/admin/submissions">Review queue ({s.pending})</ButtonLink>} />
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Stat label="Registered users" value={s.students} icon={Users} /><Stat label="Resources" value={s.resources} icon={BookOpen} hint={`${s.published_notes} published`} /><Stat label="Question papers" value={s.questions} icon={FileQuestion} /><Stat label="Courses" value={s.courses} icon={PlayCircle} />
        <Stat label="Pending submissions" value={s.pending} icon={Clock} /><Stat label="Published notices" value={s.notices} icon={Bell} /><Stat label="AI requests (30d)" value={s.ai_requests_30d} icon={Bot} hint={`${s.ai_tokens_30d.toLocaleString()} tokens`} /><Stat label="Open reports" value={s.open_reports} icon={Flag} />
      </div>
      <section className="card mt-8"><div className="p-4 border-b border-[var(--line)] flex justify-between items-center"><h2 className="font-semibold">Recent activity</h2><Link href="/admin/audit" className="text-sm text-primary">All logs</Link></div>
        <ul className="divide-y divide-[var(--line)]">{recent.length ? recent.map((l) => <li key={l.id} className="flex justify-between p-3 text-sm"><span><code className="text-xs rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5">{l.action}</code> {l.targetType && <span className="muted">{l.targetType} {l.targetId?.slice(0, 8)}</span>}</span><span className="text-xs muted">{timeAgo(l.createdAt)}</span></li>) : <li className="p-4 text-sm muted">No activity recorded yet.</li>}</ul></section>
    </div>
  );
}
