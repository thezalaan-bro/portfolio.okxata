import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Paperclip } from "lucide-react";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { examRoutines, notices, subjects, universities } from "@/db/schema";
import { Alert, Badge, DemoBadge } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import { getCurrentUser } from "@/lib/auth/session";
import { isAdmin } from "@/lib/permissions";

export default async function NoticePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [row] = await db.select({ n: notices, u: universities }).from(notices).leftJoin(universities, eq(universities.id, notices.universityId)).where(eq(notices.slug, slug));
  const user = await getCurrentUser();
  if (!row || (!row.n.isPublished && !isAdmin(user?.role))) notFound();
  const routines = await db.select({ r: examRoutines, s: { name: subjects.name, code: subjects.code } }).from(examRoutines).leftJoin(subjects, eq(subjects.id, examRoutines.subjectId)).where(eq(examRoutines.noticeId, row.n.id)).orderBy(examRoutines.examDate);
  const n = row.n;
  return (
    <div className="container-x py-10 max-w-3xl">
      <nav className="text-xs muted mb-4"><Link href="/notices" className="hover:text-primary">Notices</Link> / {n.category}</nav>
      <div className="flex flex-wrap gap-2 mb-3"><Badge tone="blue">{n.category}</Badge><Badge>{n.priority}</Badge>{row.u && <Badge>{row.u.shortName}</Badge>}{n.isDemo && <DemoBadge />}</div>
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{n.title}</h1>
      <p className="text-sm muted mt-2">Published {formatDate(n.publishedAt)}{n.expiresAt ? ` · Expires ${formatDate(n.expiresAt)}` : ""}</p>
      {n.isDemo && <Alert tone="amber" className="mt-4">This is demonstration content from the seed script — not an official university notice.</Alert>}
      {n.description && <div className="prose-md mt-6 whitespace-pre-wrap">{n.description}</div>}
      <div className="mt-6 flex flex-wrap gap-3">
        {n.sourceUrl && <a href={n.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-primary hover:underline"><ExternalLink className="h-4 w-4" />View official source</a>}
        {n.attachmentKey && <a href={`/api/files/${n.attachmentKey}?notice=${n.id}&download=1`} className="inline-flex items-center gap-1 text-sm text-primary hover:underline"><Paperclip className="h-4 w-4" />Download attachment ({n.attachmentName})</a>}
      </div>
      {routines.length > 0 && (
        <section className="mt-8"><h2 className="font-semibold text-lg mb-3">Examination routine</h2>
          <div className="card overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs uppercase muted"><tr><th className="p-3">Date</th><th className="p-3">Subject</th><th className="p-3">Time</th><th className="p-3">Note</th></tr></thead><tbody>{routines.map(({ r, s }) => <tr key={r.id} className="border-t border-[var(--line)]"><td className="p-3 whitespace-nowrap">{formatDate(r.examDate, { weekday: "short" })}</td><td className="p-3">{s?.name ?? "—"}{s?.code ? <span className="muted"> ({s.code})</span> : null}</td><td className="p-3 whitespace-nowrap">{r.startTime ?? ""}{r.endTime ? ` – ${r.endTime}` : ""}</td><td className="p-3 muted">{r.note}</td></tr>)}</tbody></table></div>
        </section>
      )}
      {!n.sourceUrl && !n.isDemo && <Alert tone="amber" className="mt-6">No official source link was recorded for this notice. Treat it with caution and confirm with your university.</Alert>}
    </div>
  );
}
