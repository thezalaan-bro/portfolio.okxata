import "server-only";
import { and, desc, eq, ilike, isNull, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { academicPrograms, engineeringBranches, pastQuestions, questionSolutions, resourceCategories, resources, semesters, subjects, universities, users } from "@/db/schema";

export const PAGE_SIZE = 12;

export interface ResourceFilters {
  q?: string;
  university?: string;
  branch?: string;
  semester?: string; // semester number
  subject?: string; // subject id
  category?: string; // slug
  sort?: "newest" | "popular" | "downloads";
  page?: number;
  featured?: boolean;
}

const resourceSelect = {
  resource: resources,
  university: { name: universities.name, shortName: universities.shortName, slug: universities.slug },
  branch: { name: engineeringBranches.name, slug: engineeringBranches.slug },
  semester: { number: semesters.number, name: semesters.name },
  subject: { id: subjects.id, name: subjects.name, code: subjects.code },
  category: { name: resourceCategories.name, slug: resourceCategories.slug },
  uploader: { displayName: users.displayName },
};

function baseResourceQuery() {
  return db
    .select(resourceSelect)
    .from(resources)
    .leftJoin(universities, eq(universities.id, resources.universityId))
    .leftJoin(engineeringBranches, eq(engineeringBranches.id, resources.branchId))
    .leftJoin(semesters, eq(semesters.id, resources.semesterId))
    .leftJoin(subjects, eq(subjects.id, resources.subjectId))
    .leftJoin(resourceCategories, eq(resourceCategories.id, resources.categoryId))
    .leftJoin(users, eq(users.id, resources.uploadedBy));
}
export type ResourceRow = Awaited<ReturnType<ReturnType<typeof baseResourceQuery>["execute"]>>[number];

export async function listResources(f: ResourceFilters) {
  const page = Math.max(1, f.page ?? 1);
  const where: SQL[] = [eq(resources.status, "approved"), eq(resources.isPublished, true), isNull(resources.deletedAt)];
  if (f.q) where.push(or(ilike(resources.title, `%${f.q}%`), ilike(resources.description, `%${f.q}%`), ilike(subjects.name, `%${f.q}%`))!);
  if (f.university) where.push(eq(universities.slug, f.university));
  if (f.branch) where.push(eq(engineeringBranches.slug, f.branch));
  if (f.semester) where.push(eq(semesters.number, Number(f.semester)));
  if (f.subject) where.push(eq(resources.subjectId, f.subject));
  if (f.category) where.push(eq(resourceCategories.slug, f.category));
  if (f.featured) where.push(eq(resources.isFeatured, true));
  const order = f.sort === "popular" ? desc(resources.viewCount) : f.sort === "downloads" ? desc(resources.downloadCount) : desc(resources.createdAt);

  const [items, [{ count }]] = await Promise.all([
    baseResourceQuery().where(and(...where)).orderBy(order).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ count: sql<number>`count(*)::int` }).from(resources)
      .leftJoin(universities, eq(universities.id, resources.universityId))
      .leftJoin(engineeringBranches, eq(engineeringBranches.id, resources.branchId))
      .leftJoin(semesters, eq(semesters.id, resources.semesterId))
      .leftJoin(subjects, eq(subjects.id, resources.subjectId))
      .leftJoin(resourceCategories, eq(resourceCategories.id, resources.categoryId))
      .where(and(...where)),
  ]);
  return { items, total: count, page, totalPages: Math.max(1, Math.ceil(count / PAGE_SIZE)) };
}

export async function getResourceBySlug(slug: string) {
  const [row] = await baseResourceQuery().where(and(eq(resources.slug, slug), isNull(resources.deletedAt)));
  return row ?? null;
}
export async function getResourceById(id: string) {
  const [row] = await baseResourceQuery().where(eq(resources.id, id));
  return row ?? null;
}
export async function relatedResources(subjectId: string | null, excludeId: string) {
  if (!subjectId) return [];
  return baseResourceQuery().where(and(eq(resources.subjectId, subjectId), eq(resources.status, "approved"), eq(resources.isPublished, true), isNull(resources.deletedAt), sql`${resources.id} <> ${excludeId}`)).limit(4);
}
export async function resourcesForSubject(subjectId: string) {
  return baseResourceQuery().where(and(eq(resources.subjectId, subjectId), eq(resources.status, "approved"), eq(resources.isPublished, true), isNull(resources.deletedAt))).orderBy(desc(resources.createdAt));
}

/* ---------- Past questions ---------- */
const pqSelect = {
  pq: pastQuestions,
  university: { name: universities.name, shortName: universities.shortName, slug: universities.slug },
  branch: { name: engineeringBranches.name, slug: engineeringBranches.slug },
  semester: { number: semesters.number, name: semesters.name },
  subject: { id: subjects.id, name: subjects.name, code: subjects.code },
  program: { name: academicPrograms.name },
  uploader: { displayName: users.displayName },
};
function basePqQuery() {
  return db
    .select(pqSelect)
    .from(pastQuestions)
    .leftJoin(universities, eq(universities.id, pastQuestions.universityId))
    .leftJoin(engineeringBranches, eq(engineeringBranches.id, pastQuestions.branchId))
    .leftJoin(semesters, eq(semesters.id, pastQuestions.semesterId))
    .leftJoin(subjects, eq(subjects.id, pastQuestions.subjectId))
    .leftJoin(academicPrograms, eq(academicPrograms.id, pastQuestions.programId))
    .leftJoin(users, eq(users.id, pastQuestions.uploadedBy));
}
export type PastQuestionRow = Awaited<ReturnType<ReturnType<typeof basePqQuery>["execute"]>>[number];

export async function listPastQuestions(f: ResourceFilters & { year?: string; examType?: string }) {
  const page = Math.max(1, f.page ?? 1);
  const where: SQL[] = [eq(pastQuestions.status, "approved"), eq(pastQuestions.isPublished, true), isNull(pastQuestions.deletedAt)];
  if (f.q) where.push(or(ilike(pastQuestions.title, `%${f.q}%`), ilike(subjects.name, `%${f.q}%`))!);
  if (f.university) where.push(eq(universities.slug, f.university));
  if (f.branch) where.push(eq(engineeringBranches.slug, f.branch));
  if (f.semester) where.push(eq(semesters.number, Number(f.semester)));
  if (f.subject) where.push(eq(pastQuestions.subjectId, f.subject));
  if (f.year) where.push(eq(pastQuestions.examYear, Number(f.year)));
  if (f.examType) where.push(eq(pastQuestions.examType, f.examType as "regular"));
  const order = f.sort === "popular" ? desc(pastQuestions.viewCount) : desc(pastQuestions.examYear);
  const [items, [{ count }]] = await Promise.all([
    basePqQuery().where(and(...where)).orderBy(order, desc(pastQuestions.createdAt)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ count: sql<number>`count(*)::int` }).from(pastQuestions)
      .leftJoin(universities, eq(universities.id, pastQuestions.universityId))
      .leftJoin(engineeringBranches, eq(engineeringBranches.id, pastQuestions.branchId))
      .leftJoin(semesters, eq(semesters.id, pastQuestions.semesterId))
      .leftJoin(subjects, eq(subjects.id, pastQuestions.subjectId))
      .where(and(...where)),
  ]);
  return { items, total: count, page, totalPages: Math.max(1, Math.ceil(count / PAGE_SIZE)) };
}
export async function getPastQuestion(id: string) {
  const [row] = await basePqQuery().where(and(eq(pastQuestions.id, id), isNull(pastQuestions.deletedAt)));
  if (!row) return null;
  const solutions = await db
    .select({ solution: questionSolutions, contributor: { displayName: users.displayName } })
    .from(questionSolutions)
    .leftJoin(users, eq(users.id, questionSolutions.contributedBy))
    .where(and(eq(questionSolutions.pastQuestionId, id), eq(questionSolutions.isPublished, true), eq(questionSolutions.status, "approved")))
    .orderBy(desc(questionSolutions.createdAt));
  return { ...row, solutions };
}
export async function pastQuestionsForSubject(subjectId: string) {
  return basePqQuery().where(and(eq(pastQuestions.subjectId, subjectId), eq(pastQuestions.status, "approved"), eq(pastQuestions.isPublished, true), isNull(pastQuestions.deletedAt))).orderBy(desc(pastQuestions.examYear));
}
export async function examYears() {
  const rows = await db.selectDistinct({ year: pastQuestions.examYear }).from(pastQuestions).where(eq(pastQuestions.isPublished, true)).orderBy(desc(pastQuestions.examYear));
  return rows.map((r) => r.year);
}
