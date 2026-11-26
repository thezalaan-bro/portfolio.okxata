import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { pastQuestions, questionSolutions, resources, subjects, universities, users } from "@/db/schema";
import { PageHeader } from "@/components/ui";
import { ReviewQueue } from "@/components/admin/review-queue";
export default async function SubmissionsPage() {
  const [r, q, s] = await Promise.all([
    db.select({ r: resources, uploader: users.displayName, subject: subjects.name, uni: universities.shortName }).from(resources).leftJoin(users, eq(users.id, resources.uploadedBy)).leftJoin(subjects, eq(subjects.id, resources.subjectId)).leftJoin(universities, eq(universities.id, resources.universityId)).where(eq(resources.status, "pending")).orderBy(desc(resources.createdAt)),
    db.select({ q: pastQuestions, uploader: users.displayName, subject: subjects.name, uni: universities.shortName }).from(pastQuestions).leftJoin(users, eq(users.id, pastQuestions.uploadedBy)).leftJoin(subjects, eq(subjects.id, pastQuestions.subjectId)).leftJoin(universities, eq(universities.id, pastQuestions.universityId)).where(eq(pastQuestions.status, "pending")).orderBy(desc(pastQuestions.createdAt)),
    db.select({ s: questionSolutions, uploader: users.displayName }).from(questionSolutions).leftJoin(users, eq(users.id, questionSolutions.contributedBy)).where(eq(questionSolutions.status, "pending")).orderBy(desc(questionSolutions.createdAt)),
  ]);
  const items = [
    ...r.map((x) => ({ kind: "resource" as const, id: x.r.id, title: x.r.title, meta: `${x.uni ?? "—"} · ${x.subject ?? "No subject"} · ${x.r.fileFormat?.toUpperCase() ?? ""}`, uploader: x.uploader ?? "—", declaration: x.r.sourceDeclaration, fileHref: x.r.fileKey ? `/api/files/${x.r.fileKey}?resource=${x.r.id}` : null, href: `/notes/${x.r.slug}`, at: x.r.createdAt.toISOString() })),
    ...q.map((x) => ({ kind: "past_question" as const, id: x.q.id, title: x.q.title, meta: `${x.uni ?? "—"} · ${x.subject ?? "No subject"} · ${x.q.examYear} ${x.q.examType}`, uploader: x.uploader ?? "—", declaration: null, fileHref: x.q.fileKey ? `/api/files/${x.q.fileKey}?question=${x.q.id}` : null, href: `/past-questions/${x.q.id}`, at: x.q.createdAt.toISOString() })),
    ...s.map((x) => ({ kind: "solution" as const, id: x.s.id, title: x.s.title, meta: `Solution · ${x.s.solutionType}`, uploader: x.uploader ?? "—", declaration: x.s.contentMarkdown?.slice(0, 300) ?? null, fileHref: x.s.fileKey ? `/api/files/${x.s.fileKey}?solution=${x.s.id}` : null, href: `/past-questions/${x.s.pastQuestionId}`, at: x.s.createdAt.toISOString() })),
  ].sort((a, b) => a.at.localeCompare(b.at));
  return <div><PageHeader title="Review queue" description="Student uploads are never published automatically. Approve to publish, or reject with feedback." /><ReviewQueue items={items} /></div>;
}
