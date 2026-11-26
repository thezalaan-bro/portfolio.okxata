import { desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { pastQuestions, resources, subjects, universities, users } from "@/db/schema";
import { PageHeader } from "@/components/ui";
import { ResourceTable } from "@/components/admin/resource-table";
import { AdminUploadForm } from "@/components/admin/admin-upload-form";
import { listBranches, listCategories, listUniversities } from "@/lib/services/academic";
export default async function AdminResources() {
  const [r, q, unis, branches, cats] = await Promise.all([
    db.select({ r: resources, uploader: users.displayName, subject: subjects.name, uni: universities.shortName }).from(resources).leftJoin(users, eq(users.id, resources.uploadedBy)).leftJoin(subjects, eq(subjects.id, resources.subjectId)).leftJoin(universities, eq(universities.id, resources.universityId)).where(isNull(resources.deletedAt)).orderBy(desc(resources.createdAt)).limit(300),
    db.select({ q: pastQuestions, uploader: users.displayName, subject: subjects.name, uni: universities.shortName }).from(pastQuestions).leftJoin(users, eq(users.id, pastQuestions.uploadedBy)).leftJoin(subjects, eq(subjects.id, pastQuestions.subjectId)).leftJoin(universities, eq(universities.id, pastQuestions.universityId)).where(isNull(pastQuestions.deletedAt)).orderBy(desc(pastQuestions.createdAt)).limit(300),
    listUniversities(), listBranches(), listCategories(),
  ]);
  const rows = [
    ...r.map((x) => ({ kind: "resource" as const, id: x.r.id, title: x.r.title, href: `/notes/${x.r.slug}`, status: x.r.status, isPublished: x.r.isPublished, isFeatured: x.r.isFeatured, isDemo: x.r.isDemo, meta: `${x.uni ?? "—"} · ${x.subject ?? "No subject"}`, uploader: x.uploader ?? "—", at: x.r.createdAt.toISOString(), downloads: x.r.downloadCount })),
    ...q.map((x) => ({ kind: "past_question" as const, id: x.q.id, title: x.q.title, href: `/past-questions/${x.q.id}`, status: x.q.status, isPublished: x.q.isPublished, isFeatured: false, isDemo: x.q.isDemo, meta: `${x.uni ?? "—"} · ${x.subject ?? "No subject"} · ${x.q.examYear}`, uploader: x.uploader ?? "—", at: x.q.createdAt.toISOString(), downloads: x.q.downloadCount })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  return <div className="space-y-6"><PageHeader title="Resources & question papers" description="Publish, feature, unpublish or remove content. Bulk actions available." /><AdminUploadForm universities={unis.map((u) => ({ id: u.id, name: u.name }))} branches={branches.map((b) => ({ id: b.id, name: b.name }))} categories={cats.map((c) => ({ id: c.id, name: c.name }))} /><ResourceTable rows={rows} /></div>;
}
