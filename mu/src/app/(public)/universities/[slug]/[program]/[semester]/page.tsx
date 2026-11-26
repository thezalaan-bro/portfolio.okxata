import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, FileQuestion } from "lucide-react";
import { Badge, EmptyState, PageHeader } from "@/components/ui";
import { getProgram, listSemesters, listSubjects } from "@/lib/services/academic";
import { db } from "@/db";
import { pastQuestions, resources } from "@/db/schema";
import { and, eq, inArray, sql } from "drizzle-orm";

export default async function SemesterPage({ params }: { params: Promise<{ slug: string; program: string; semester: string }> }) {
  const { slug, program, semester } = await params;
  const row = await getProgram(slug, program);
  if (!row) notFound();
  const sems = await listSemesters(row.program.id);
  const sem = sems.find((s) => s.number === Number(semester));
  if (!sem) notFound();
  const subs = await listSubjects(sem.id);
  const ids = subs.map((s) => s.id);
  const [rc, qc] = ids.length
    ? await Promise.all([
        db.select({ id: resources.subjectId, c: sql<number>`count(*)::int` }).from(resources).where(and(inArray(resources.subjectId, ids), eq(resources.isPublished, true))).groupBy(resources.subjectId),
        db.select({ id: pastQuestions.subjectId, c: sql<number>`count(*)::int` }).from(pastQuestions).where(and(inArray(pastQuestions.subjectId, ids), eq(pastQuestions.isPublished, true))).groupBy(pastQuestions.subjectId),
      ])
    : [[], []];
  const rMap = Object.fromEntries(rc.map((x) => [x.id, x.c]));
  const qMap = Object.fromEntries(qc.map((x) => [x.id, x.c]));
  return (
    <div className="container-x py-10">
      <nav className="text-xs muted mb-4" aria-label="Breadcrumb"><Link href={`/universities/${slug}`} className="hover:text-primary">{row.university.shortName}</Link> / <Link href={`/universities/${slug}/${program}`} className="hover:text-primary">{row.branch.name}</Link> / {sem.name}</nav>
      <PageHeader eyebrow={row.program.name} title={sem.name} description="Subjects, credit hours, notes, past questions and syllabus." />
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">{sems.map((s) => <Link key={s.id} href={`/universities/${slug}/${program}/${s.number}`} className={`shrink-0 rounded-lg border px-3 py-1.5 text-sm ${s.id === sem.id ? "border-primary bg-primary text-white" : "border-[var(--line)] hover:border-primary"}`}>Sem {s.number}</Link>)}</div>
      {subs.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {subs.map((s) => (
            <Link key={s.id} href={`/universities/${slug}/${program}/${semester}/${s.slug}`} className="card card-hover p-5 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap"><p className="font-semibold">{s.name}</p>{s.isElective && <Badge tone="amber">Elective</Badge>}</div>
                <p className="text-xs muted mt-1">{s.code ?? "No code"} · {s.creditHours ?? "—"} credit hours</p>
              </div>
              <div className="flex gap-3 text-xs muted shrink-0"><span className="inline-flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" />{rMap[s.id] ?? 0}</span><span className="inline-flex items-center gap-1"><FileQuestion className="h-3.5 w-3.5" />{qMap[s.id] ?? 0}</span></div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState icon={BookOpen} title="No subjects yet" description="Subjects for this semester have not been configured by an administrator." />
      )}
    </div>
  );
}
