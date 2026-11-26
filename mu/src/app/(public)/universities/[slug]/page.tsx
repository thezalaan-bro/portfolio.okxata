import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Layers } from "lucide-react";
import { Badge, EmptyState, PageHeader } from "@/components/ui";
import { getUniversityBySlug, listProgramsForUniversity } from "@/lib/services/academic";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const u = await getUniversityBySlug((await params).slug);
  return { title: u?.name ?? "University", description: u?.description ?? undefined };
}
export default async function UniversityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const u = await getUniversityBySlug(slug);
  if (!u) notFound();
  const programs = await listProgramsForUniversity(u.id);
  return (
    <div className="container-x py-10">
      <PageHeader eyebrow={u.shortName} title={u.name} description={u.description ?? undefined} action={u.websiteUrl ? <a href={u.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary inline-flex items-center gap-1 hover:underline">Official website <ExternalLink className="h-4 w-4" /></a> : undefined} />
      <h2 className="font-semibold text-lg mb-4">Engineering programs</h2>
      {programs.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {programs.map(({ program, branch }) => (
            <Link key={program.id} href={`/universities/${u.slug}/${program.slug}`} className="card card-hover p-5">
              <div className="flex items-center justify-between"><Layers className="h-5 w-5 text-primary" /><Badge tone={program.isCurrent ? "green" : "gray"}>{program.isCurrent ? "Current syllabus" : `Syllabus ${program.syllabusVersion}`}</Badge></div>
              <p className="mt-3 font-semibold">{program.name}</p>
              <p className="text-xs muted mt-1">{branch.name} · {program.semesterCount} semesters</p>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState icon={Layers} title="No programs configured" description="An administrator needs to add academic programs for this university. Program structures are not assumed or copied from other universities." />
      )}
    </div>
  );
}
