import "server-only";
import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { academicPrograms, engineeringBranches, resourceCategories, semesters, subjects, universities } from "@/db/schema";
import { cache } from "react";

export const listUniversities = cache(() => db.select().from(universities).where(eq(universities.isActive, true)).orderBy(asc(universities.sortOrder), asc(universities.name)));
export const listBranches = cache(() => db.select().from(engineeringBranches).where(eq(engineeringBranches.isActive, true)).orderBy(asc(engineeringBranches.sortOrder)));
export const listCategories = cache(() => db.select().from(resourceCategories).orderBy(asc(resourceCategories.sortOrder)));

export const getUniversityBySlug = cache(async (slug: string) => {
  const [u] = await db.select().from(universities).where(eq(universities.slug, slug));
  return u ?? null;
});

export const listProgramsForUniversity = cache((universityId: string) =>
  db
    .select({ program: academicPrograms, branch: engineeringBranches })
    .from(academicPrograms)
    .innerJoin(engineeringBranches, eq(engineeringBranches.id, academicPrograms.branchId))
    .where(and(eq(academicPrograms.universityId, universityId), eq(academicPrograms.isActive, true)))
    .orderBy(asc(engineeringBranches.sortOrder), asc(academicPrograms.syllabusVersion)),
);

export const listAllPrograms = cache(() =>
  db
    .select({ program: academicPrograms, branch: engineeringBranches, university: universities })
    .from(academicPrograms)
    .innerJoin(engineeringBranches, eq(engineeringBranches.id, academicPrograms.branchId))
    .innerJoin(universities, eq(universities.id, academicPrograms.universityId))
    .where(eq(academicPrograms.isActive, true))
    .orderBy(asc(universities.sortOrder), asc(engineeringBranches.sortOrder)),
);

export const getProgram = cache(async (universitySlug: string, programSlug: string) => {
  const [row] = await db
    .select({ program: academicPrograms, branch: engineeringBranches, university: universities })
    .from(academicPrograms)
    .innerJoin(engineeringBranches, eq(engineeringBranches.id, academicPrograms.branchId))
    .innerJoin(universities, eq(universities.id, academicPrograms.universityId))
    .where(and(eq(universities.slug, universitySlug), eq(academicPrograms.slug, programSlug), eq(academicPrograms.isCurrent, true)));
  return row ?? null;
});

export const listSemesters = cache((programId: string) => db.select().from(semesters).where(eq(semesters.programId, programId)).orderBy(asc(semesters.number)));
export const listSubjects = cache((semesterId: string) => db.select().from(subjects).where(eq(subjects.semesterId, semesterId)).orderBy(asc(subjects.name)));

/** Flattened subject list with semester + program info (for filters) */
export const listSubjectsWithContext = cache(() =>
  db
    .select({ id: subjects.id, name: subjects.name, code: subjects.code, semesterId: semesters.id, semesterNumber: semesters.number, programId: academicPrograms.id, universityId: academicPrograms.universityId, branchId: academicPrograms.branchId })
    .from(subjects)
    .innerJoin(semesters, eq(semesters.id, subjects.semesterId))
    .innerJoin(academicPrograms, eq(academicPrograms.id, semesters.programId))
    .orderBy(asc(semesters.number), asc(subjects.name)),
);

export const platformStats = cache(async () => {
  const [row] = await db.execute<{ students: number; resources: number; questions: number; courses: number; universities: number; subjects: number }>(sql`
    select
      (select count(*)::int from users) as students,
      (select count(*)::int from resources where status='approved' and is_published and deleted_at is null) as resources,
      (select count(*)::int from past_questions where status='approved' and is_published and deleted_at is null) as questions,
      (select count(*)::int from courses where is_published and deleted_at is null) as courses,
      (select count(*)::int from universities where is_active) as universities,
      (select count(*)::int from subjects) as subjects
  `).then((r) => r.rows);
  return row;
});
