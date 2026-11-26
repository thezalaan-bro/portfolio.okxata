import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, Clock, Award } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Alert, Badge, ButtonLink, DemoBadge } from "@/components/ui";
import { getPastQuestion } from "@/lib/services/resources";
import { PdfViewer } from "@/components/notes/pdf-viewer";
import { BookmarkButton } from "@/components/notes/bookmark-button";
import { ReportButton } from "@/components/notes/report-button";
import { ViewTracker } from "@/components/notes/view-tracker";
import { SolutionForm } from "@/components/notes/solution-form";
import { getCurrentUser } from "@/lib/auth/session";
import { isBookmarked } from "@/lib/services/bookmarks";
import { isAdmin } from "@/lib/permissions";

const solutionTone: Record<string, { tone: "green" | "blue" | "gray" | "purple"; label: string }> = {
  official: { tone: "green", label: "Official solution" },
  faculty_reviewed: { tone: "blue", label: "Faculty-reviewed" },
  student: { tone: "gray", label: "Student-contributed" },
  ai_suggested: { tone: "purple", label: "AI-generated (unverified)" },
};

export default async function PastQuestionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [row, user] = await Promise.all([getPastQuestion(id), getCurrentUser()]);
  if (!row) notFound();
  const q = row.pq;
  if (!((q.status === "approved" && q.isPublished) || (user && (user.id === q.uploadedBy || isAdmin(user.role))))) notFound();
  const bm = await isBookmarked(user?.id, "past_question", q.id);
  const fileHref = q.fileKey ? `/api/files/${q.fileKey}?question=${q.id}` : null;
  return (
    <div className="container-x py-8">
      <ViewTracker targetType="past_question" targetId={q.id} />
      <nav className="text-xs muted mb-4" aria-label="Breadcrumb"><Link href="/past-questions" className="hover:text-primary">Past Questions</Link>{row.subject && <> / {row.subject.name}</>}</nav>
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2"><Badge tone="amber">{q.examYear}</Badge><Badge className="capitalize">{q.examType} exam</Badge>{q.isDemo && <DemoBadge />}</div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{q.title}</h1>
            <p className="text-sm muted mt-2">{row.university?.name}{row.program ? ` · ${row.program.name}` : ""}{row.semester ? ` · ${row.semester.name}` : ""}{row.subject ? ` · ${row.subject.name}` : ""}</p>
          </div>
          {fileHref ? <PdfViewer src={fileHref} title={q.fileName ?? q.title} downloadHref={`${fileHref}&download=1`} /> : <Alert tone="amber" title="No file attached">{q.isDemo ? "Demo record — illustrates how a question paper is displayed. Real papers include the scanned PDF." : "This paper's file is missing. Please report it."}</Alert>}

          <section>
            <h2 className="font-semibold text-lg mb-3">Solutions ({row.solutions.length})</h2>
            <Alert tone="blue" className="mb-4">Solutions are labelled by origin. Only <strong>Official</strong> and <strong>Faculty-reviewed</strong> solutions are verified; student and AI-generated solutions may contain errors.</Alert>
            {row.solutions.length ? (
              <div className="space-y-4">
                {row.solutions.map(({ solution, contributor }) => {
                  const t = solutionTone[solution.solutionType];
                  return (
                    <article key={solution.id} className="card p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2"><h3 className="font-semibold">{solution.title}</h3><Badge tone={t.tone}>{t.label}</Badge></div>
                      <p className="text-xs muted mb-3">by {contributor?.displayName ?? "Unknown"}</p>
                      {solution.contentMarkdown && <div className="prose-md"><ReactMarkdown remarkPlugins={[remarkGfm]}>{solution.contentMarkdown}</ReactMarkdown></div>}
                      {solution.fileKey && <ButtonLink href={`/api/files/${solution.fileKey}?solution=${solution.id}&download=1`} variant="outline" size="sm" className="mt-3"><Download className="h-4 w-4" />Download solution file</ButtonLink>}
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="card p-6 text-sm muted">No approved solutions yet. {user ? "Share yours below — it will be reviewed before publishing." : <Link href={`/login?next=/past-questions/${q.id}`} className="text-primary">Log in</Link>}</p>
            )}
            {user && <SolutionForm pastQuestionId={q.id} />}
          </section>
        </div>
        <aside className="space-y-4">
          <div className="card p-4">
            <div className="flex items-center gap-2">{fileHref && <ButtonLink href={`${fileHref}&download=1`} className="flex-1"><Download className="h-4 w-4" />Download</ButtonLink>}<BookmarkButton targetType="past_question" targetId={q.id} initial={bm} label className="border border-[var(--line)] h-10 px-3" /></div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-xs muted inline-flex items-center gap-1"><Award className="h-3 w-3" />Total marks</dt><dd className="font-medium">{q.totalMarks ?? "Unknown"}</dd></div>
              <div><dt className="text-xs muted inline-flex items-center gap-1"><Clock className="h-3 w-3" />Duration</dt><dd className="font-medium">{q.durationMinutes ? `${q.durationMinutes} min` : "Unknown"}</dd></div>
              <div><dt className="text-xs muted">Views</dt><dd className="font-medium">{q.viewCount}</dd></div>
              <div><dt className="text-xs muted">Downloads</dt><dd className="font-medium">{q.downloadCount}</dd></div>
              <div className="col-span-2"><dt className="text-xs muted">Uploaded by</dt><dd className="font-medium">{row.uploader?.displayName ?? "Unknown"}</dd></div>
            </dl>
            <div className="mt-3 border-t border-[var(--line)] pt-3"><ReportButton targetType="past_question" targetId={q.id} /></div>
          </div>
        </aside>
      </div>
    </div>
  );
}
