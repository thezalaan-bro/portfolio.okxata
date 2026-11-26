import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, FileQuestion, PlayCircle, Bot } from "lucide-react";
import { Badge, ButtonLink, DemoBadge, PageHeader } from "@/components/ui";
import { getProgram, listSemesters, listSubjects } from "@/lib/services/academic";
import { pastQuestionsForSubject, resourcesForSubject } from "@/lib/services/resources";
import { ResourceCard } from "@/components/notes/resource-card";
import { db } from "@/db";
import { courses } from "@/db/schema";
import { and, eq } from "drizzle-orm";

export default async function SubjectPage({ params }: { params: Promise<{ slug: string; program: string; semester: string; subject: string }> }) {
  const { slug, program, semester, subject } = await params;
  const row = await getProgram(slug, program);
  if (!row) notFound();
  const sems = await listSemesters(row.program.id);
  const sem = sems.find((s) => s.number === Number(semester));
  if (!sem) notFound();
  const sub = (await listSubjects(sem.id)).find((s) => s.slug === subject);
  if (!sub) notFound();
  const [res, pqs, crs] = await Promise.all([resourcesForSubject(sub.id), pastQuestionsForSubject(sub.id), db.select().from(courses).where(and(eq(courses.subjectId, sub.id), eq(courses.isPublished, true)))]);
  const ctx = new URLSearchParams({ university: row.university.shortName, branch: row.branch.name, semester: sem.name, subject: sub.name }).toString();
  return (
    <div className="container-x py-10">
      <nav className="text-xs muted mb-4" aria-label="Breadcrumb"><Link href={`/universities/${slug}/${program}`} className="hover:text-primary">{row.branch.name}</Link> / <Link href={`/universities/${slug}/${program}/${semester}`} className="hover:text-primary">{sem.name}</Link> / {sub.name}</nav>
      <PageHeader eyebrow={`${row.university.shortName} · ${sem.name}`} title={sub.name} description={sub.description ?? undefined} action={<div className="flex gap-2"><ButtonLink href={`/ai-tutor?${ctx}`} variant="outline" size="sm"><Bot className="h-4 w-4" />Ask AI about this subject</ButtonLink>{sub.syllabusUrl && <ButtonLink href={sub.syllabusUrl} variant="outline" size="sm">Syllabus</ButtonLink>}</div>} />
      <div className="flex flex-wrap gap-2 mb-8"><Badge>{sub.code ?? "No code"}</Badge><Badge>{sub.creditHours ?? "—"} credits</Badge>{sub.isElective && <Badge tone="amber">Elective</Badge>}</div>

      <h2 className="font-semibold text-lg mb-3 inline-flex items-center gap-2"><BookOpen className="h-5 w-5 text-primary" />Notes & materials ({res.length})</h2>
      {res.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-10">{res.map((r) => <ResourceCard key={r.resource.id} row={r} />)}</div> : <p className="card p-6 text-sm muted mb-10">No approved materials for this subject yet. <Link href="/dashboard/contribute" className="text-primary">Contribute</Link>.</p>}

      <h2 className="font-semibold text-lg mb-3 inline-flex items-center gap-2"><FileQuestion className="h-5 w-5 text-primary" />Past questions ({pqs.length})</h2>
      {pqs.length ? (
        <div className="card divide-y divide-[var(--line)] mb-10">{pqs.map((p) => <Link key={p.pq.id} href={`/past-questions/${p.pq.id}`} className="flex items-center justify-between gap-3 p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50"><span className="flex items-center gap-3"><span className="font-bold text-primary">{p.pq.examYear}</span><span className="text-sm">{p.pq.title}</span>{p.pq.isDemo && <DemoBadge />}</span><Badge className="capitalize">{p.pq.examType}</Badge></Link>)}</div>
      ) : <p className="card p-6 text-sm muted mb-10">No past question papers for this subject yet.</p>}

      <h2 className="font-semibold text-lg mb-3 inline-flex items-center gap-2"><PlayCircle className="h-5 w-5 text-primary" />Courses & video lectures ({crs.length})</h2>
      {crs.length ? <div className="grid gap-3 sm:grid-cols-2">{crs.map((c) => <Link key={c.id} href={`/courses/${c.slug}`} className="card card-hover p-4 font-medium text-sm">{c.title}</Link>)}</div> : <p className="card p-6 text-sm muted">No courses linked to this subject yet.</p>}
    </div>
  );
}
