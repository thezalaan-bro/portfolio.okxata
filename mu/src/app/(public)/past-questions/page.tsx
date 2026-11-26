import { Suspense } from "react";
import Link from "next/link";
import { FileQuestion, Download } from "lucide-react";
import { Badge, ButtonLink, DemoBadge, EmptyState, PageHeader, Pagination } from "@/components/ui";
import { FilterBar } from "@/components/notes/filter-bar";
import { listBranches, listSubjectsWithContext, listUniversities } from "@/lib/services/academic";
import { examYears, listPastQuestions } from "@/lib/services/resources";
import { BookmarkButton } from "@/components/notes/bookmark-button";
import { getCurrentUser } from "@/lib/auth/session";
import { getBookmarkSet } from "@/lib/services/bookmarks";
export const metadata = { title: "Past Questions", description: "Year-wise past examination questions with solutions." };

type SP = Record<string, string | undefined>;
export default async function PastQuestionsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const [unis, branches, subs, years, user] = await Promise.all([listUniversities(), listBranches(), listSubjectsWithContext(), examYears(), getCurrentUser()]);
  const data = await listPastQuestions({ q: sp.q, university: sp.university, branch: sp.branch, semester: sp.semester, subject: sp.subject, year: sp.year, examType: sp.examType, sort: sp.sort as "newest", page: Number(sp.page ?? 1) });
  const bm = user ? await getBookmarkSet(user.id, "past_question") : new Set<string>();
  const hrefFor = (p: number) => { const u = new URLSearchParams(sp as Record<string, string>); u.set("page", String(p)); return `/past-questions?${u}`; };
  return (
    <div className="container-x py-10">
      <PageHeader eyebrow="Exam archive" title="Past Questions & Solutions" description="Regular, back, internal and model examination papers organised by university, semester, subject and year." action={<ButtonLink href="/dashboard/contribute?kind=past_question" variant="outline">Upload a paper</ButtonLink>} />
      <Suspense><FilterBar universities={unis.map((u) => ({ value: u.slug, label: u.shortName }))} branches={branches.map((b) => ({ value: b.slug, label: b.name }))} subjects={subs.map((s) => ({ value: s.id, label: s.name, semesterNumber: s.semesterNumber, universityId: s.universityId, branchId: s.branchId }))} years={years.map((y) => ({ value: String(y), label: String(y) }))} examTypes={["regular", "back", "internal", "model", "practice"].map((t) => ({ value: t, label: t[0].toUpperCase() + t.slice(1) }))} showSort={false} /></Suspense>
      <p className="text-sm muted mb-4">{data.total} paper{data.total === 1 ? "" : "s"}</p>
      {data.items.length ? (
        <div className="card divide-y divide-[var(--line)]">
          {data.items.map((p) => (
            <div key={p.pq.id} className="flex items-center gap-4 p-4">
              <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300"><span className="text-sm font-bold leading-none">{p.pq.examYear}</span><span className="text-[9px] uppercase mt-0.5">{p.pq.examType}</span></span>
              <div className="min-w-0 flex-1">
                <Link href={`/past-questions/${p.pq.id}`} className="font-medium hover:text-primary line-clamp-1">{p.pq.title}</Link>
                <p className="text-xs muted mt-0.5 line-clamp-1">{p.subject?.name ?? "—"} · {p.university?.shortName ?? ""} · {p.semester?.name ?? ""}{p.pq.totalMarks ? ` · ${p.pq.totalMarks} marks` : ""}</p>
                <div className="flex gap-1 mt-1">{p.pq.isDemo && <DemoBadge />}{!p.pq.fileKey && <Badge tone="amber">No file</Badge>}</div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <BookmarkButton targetType="past_question" targetId={p.pq.id} initial={bm.has(p.pq.id)} />
                {p.pq.fileKey && <Link href={`/api/files/${p.pq.fileKey}?question=${p.pq.id}&download=1`} className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Download"><Download className="h-4 w-4" /></Link>}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon={FileQuestion} title="No question papers found" description="Try different filters, or contribute a paper from your collection." action={<ButtonLink href="/dashboard/contribute?kind=past_question">Upload a paper</ButtonLink>} />
      )}
      <Pagination page={data.page} totalPages={data.totalPages} hrefFor={hrefFor} />
    </div>
  );
}
