import Link from "next/link";
import { ExternalLink, MapPin } from "lucide-react";
import { Badge, PageHeader } from "@/components/ui";
import { listAllPrograms, listUniversities } from "@/lib/services/academic";
export const metadata = { title: "Universities", description: "Engineering universities supported on Note Of MU." };

export default async function UniversitiesPage() {
  const [unis, programs] = await Promise.all([listUniversities(), listAllPrograms()]);
  return (
    <div className="container-x py-10">
      <PageHeader eyebrow="Directory" title="Universities" description="Each university maintains its own faculties, programs, semester counts, subject codes and grading system. Mid-West University is the primary focus." />
      <div className="grid gap-5 md:grid-cols-2">
        {unis.map((u) => {
          const ps = programs.filter((p) => p.university.id === u.id);
          return (
            <div key={u.id} className="card p-6 flex flex-col">
              <div className="flex items-start gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-navy text-white font-bold">{u.shortName.slice(0, 3)}</span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold text-lg leading-tight">{u.name}</h2>{u.isFeatured && <Badge tone="blue">Primary</Badge>}</div>
                  <p className="text-xs muted mt-1 inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{u.location ?? "Nepal"}</p>
                </div>
              </div>
              <p className="text-sm muted mt-4">{u.description}</p>
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wide muted mb-2">Programs</p>
                {ps.length ? (
                  <ul className="flex flex-wrap gap-2">{ps.map((p) => <li key={p.program.id}><Link href={`/universities/${u.slug}/${p.program.slug}`} className="rounded-md border border-[var(--line)] px-2.5 py-1 text-xs hover:border-primary hover:text-primary">{p.branch.name}</Link></li>)}</ul>
                ) : (
                  <p className="text-xs muted">Academic structure not configured yet — administrators can add programs from the admin panel.</p>
                )}
              </div>
              <div className="mt-auto pt-5 flex items-center justify-between">
                <Link href={`/universities/${u.slug}`} className="text-sm font-medium text-primary hover:underline">View university</Link>
                {u.websiteUrl && <a href={u.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-xs muted inline-flex items-center gap-1 hover:text-primary">Official site <ExternalLink className="h-3 w-3" /></a>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
