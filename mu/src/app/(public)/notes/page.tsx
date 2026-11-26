import { Suspense } from "react";
import { BookOpen } from "lucide-react";
import { ButtonLink, EmptyState, PageHeader, Pagination } from "@/components/ui";
import { FilterBar } from "@/components/notes/filter-bar";
import { ResourceCard } from "@/components/notes/resource-card";
import { listBranches, listCategories, listSubjectsWithContext, listUniversities } from "@/lib/services/academic";
import { listResources } from "@/lib/services/resources";
import { getCurrentUser } from "@/lib/auth/session";
import { getBookmarkSet } from "@/lib/services/bookmarks";
export const metadata = { title: "Notes & Study Materials", description: "Semester-wise engineering notes, books, lab reports and formula sheets." };

type SP = Record<string, string | undefined>;
export default async function NotesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const [unis, branches, cats, subs, user] = await Promise.all([listUniversities(), listBranches(), listCategories(), listSubjectsWithContext(), getCurrentUser()]);
  const data = await listResources({ q: sp.q, university: sp.university, branch: sp.branch, semester: sp.semester, subject: sp.subject, category: sp.category, sort: sp.sort as "newest", page: Number(sp.page ?? 1) });
  const bm = user ? await getBookmarkSet(user.id, "resource") : new Set<string>();
  const hrefFor = (p: number) => { const u = new URLSearchParams(sp as Record<string, string>); u.set("page", String(p)); return `/notes?${u}`; };
  return (
    <div className="container-x py-10">
      <PageHeader eyebrow="Library" title="Notes & Study Materials" description="Lecture notes, handwritten notes, books, lab reports, assignments and formula sheets — all reviewed before publishing." action={<ButtonLink href="/dashboard/contribute" variant="outline">Contribute notes</ButtonLink>} />
      <Suspense><FilterBar universities={unis.map((u) => ({ value: u.slug, label: u.shortName }))} branches={branches.map((b) => ({ value: b.slug, label: b.name }))} categories={cats.map((c) => ({ value: c.slug, label: c.name }))} subjects={subs.map((s) => ({ value: s.id, label: s.name, semesterNumber: s.semesterNumber, universityId: s.universityId, branchId: s.branchId }))} /></Suspense>
      <p className="text-sm muted mb-4">{data.total} result{data.total === 1 ? "" : "s"}</p>
      {data.items.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{data.items.map((r) => <ResourceCard key={r.resource.id} row={r} bookmarked={bm.has(r.resource.id)} />)}</div>
      ) : (
        <EmptyState icon={BookOpen} title="No materials match these filters" description="Try broadening your filters, or contribute notes for this subject to help your classmates." action={<ButtonLink href="/dashboard/contribute">Upload notes</ButtonLink>} />
      )}
      <Pagination page={data.page} totalPages={data.totalPages} hrefFor={hrefFor} />
    </div>
  );
}
