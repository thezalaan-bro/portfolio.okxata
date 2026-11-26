import Link from "next/link";
import { notFound } from "next/navigation";
import { Alert, PageHeader } from "@/components/ui";
import { getProgram, listSemesters } from "@/lib/services/academic";
import { db } from "@/db";
import { subjects } from "@/db/schema";
import { inArray, sql } from "drizzle-orm";

export default async function ProgramPage({ params }: { params: Promise<{ slug: string; program: string }> }) {
  const { slug, program } = await params;
  const row = await getProgram(slug, program);
  if (!row) notFound();
  const sems = await listSemesters(row.program.id);
  const counts = sems.length ? await db.select({ semesterId: subjects.semesterId, c: sql<number>`count(*)::int` }).from(subjects).where(inArray(subjects.semesterId, sems.map((s) => s.id))).groupBy(subjects.semesterId) : [];
  const countMap = Object.fromEntries(counts.map((c) => [c.semesterId, c.c]));
  return (
    <div className="container-x py-10">
      <nav className="text-xs muted mb-4" aria-label="Breadcrumb"><Link href="/universities" className="hover:text-primary">Universities</Link> / <Link href={`/universities/${slug}`} className="hover:text-primary">{row.university.shortName}</Link> / {row.branch.name}</nav>
      <PageHeader eyebrow={row.university.name} title={row.program.name} description={`${row.program.semesterCount} semesters · Syllabus: ${row.program.syllabusVersion}`} />
      <Alert tone="amber" className="mb-6" title="Verify against the official syllabus">Subject names, codes and credit hours shown here are maintained by moderators and may contain indicative entries. Always confirm with the official {row.university.shortName} curriculum.</Alert>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {sems.map((s) => (
          <Link key={s.id} href={`/universities/${slug}/${program}/${s.number}`} className="card card-hover p-5">
            <p className="text-3xl font-bold text-primary">{s.number}</p>
            <p className="font-semibold mt-1">{s.name}</p>
            <p className="text-xs muted mt-1">{countMap[s.id] ?? 0} subjects</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
