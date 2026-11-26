import Link from "next/link";
import { Bell, ExternalLink, Paperclip } from "lucide-react";
import { and, desc, eq, isNull, or, gt, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { notices, universities } from "@/db/schema";
import { Badge, DemoBadge, EmptyState, PageHeader } from "@/components/ui";
import { listUniversities } from "@/lib/services/academic";
import { formatDate } from "@/lib/utils";
export const metadata = { title: "Notices & Exam Routines" };

const catLabel: Record<string, string> = { exam: "Examination", routine: "Exam routine", result: "Result", admission: "Admission", calendar: "Academic calendar", registration: "Registration", scholarship: "Scholarship", general: "General" };
const prioTone = { urgent: "red", high: "amber", normal: "blue", low: "gray" } as const;

export default async function NoticesPage({ searchParams }: { searchParams: Promise<{ university?: string; category?: string }> }) {
  const sp = await searchParams;
  const unis = await listUniversities();
  const where: SQL[] = [eq(notices.isPublished, true), or(isNull(notices.expiresAt), gt(notices.expiresAt, new Date()))!];
  if (sp.university) where.push(eq(universities.slug, sp.university));
  if (sp.category) where.push(eq(notices.category, sp.category as "general"));
  const rows = await db.select({ n: notices, u: { shortName: universities.shortName, slug: universities.slug } }).from(notices).leftJoin(universities, eq(universities.id, notices.universityId)).where(and(...where)).orderBy(desc(notices.priority), desc(notices.publishedAt)).limit(60);
  const link = (k: string, v: string) => { const p = new URLSearchParams(sp as Record<string, string>); if (p.get(k) === v) p.delete(k); else p.set(k, v); return `/notices?${p}`; };
  return (
    <div className="container-x py-10">
      <PageHeader eyebrow="Announcements" title="Notices & Examination Routines" description="Every notice shows its publication date and official source. Nothing here is fabricated — items are added by moderators from official university channels." />
      <div className="flex flex-wrap gap-2 mb-4">{unis.map((u) => <Link key={u.id} href={link("university", u.slug)} className={`rounded-full border px-3 py-1 text-xs font-medium ${sp.university === u.slug ? "border-primary bg-primary text-white" : "border-[var(--line)] hover:border-primary"}`}>{u.shortName}</Link>)}</div>
      <div className="flex flex-wrap gap-2 mb-6">{Object.entries(catLabel).map(([k, v]) => <Link key={k} href={link("category", k)} className={`rounded-full border px-3 py-1 text-xs ${sp.category === k ? "border-navy bg-navy text-white" : "border-[var(--line)] hover:border-navy"}`}>{v}</Link>)}</div>
      {rows.length ? (
        <div className="space-y-3">
          {rows.map(({ n, u }) => (
            <article key={n.id} className={`card p-5 ${n.priority === "urgent" ? "border-red-300 dark:border-red-500/40" : n.priority === "high" ? "border-amber-300 dark:border-amber-500/40" : ""}`}>
              <div className="flex flex-wrap items-center gap-2 mb-2"><Badge tone={prioTone[n.priority]}>{n.priority}</Badge><Badge>{catLabel[n.category]}</Badge>{u && <Badge tone="blue">{u.shortName}</Badge>}{n.isDemo && <DemoBadge />}</div>
              <Link href={`/notices/${n.slug}`} className="font-semibold text-lg hover:text-primary">{n.title}</Link>
              {n.description && <p className="text-sm muted mt-1 line-clamp-2">{n.description}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs muted">
                <span>Published {formatDate(n.publishedAt)}</span>{n.expiresAt && <span>Expires {formatDate(n.expiresAt)}</span>}
                {n.sourceUrl && <a href={n.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline"><ExternalLink className="h-3 w-3" />Official source</a>}
                {n.attachmentKey && <a href={`/api/files/${n.attachmentKey}?notice=${n.id}&download=1`} className="inline-flex items-center gap-1 text-primary hover:underline"><Paperclip className="h-3 w-3" />Attachment</a>}
              </div>
            </article>
          ))}
        </div>
      ) : <EmptyState icon={Bell} title="No notices published" description="Moderators publish verified notices with their official sources. Check back soon." />}
    </div>
  );
}
