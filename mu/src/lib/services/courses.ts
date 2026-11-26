import "server-only";
import { and, asc, desc, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/db";
import { courseEnrollments, courseLessons, courseSections, courses, engineeringBranches, lessonProgress, subjects, universities } from "@/db/schema";

export async function listCourses() {
  return db.select({ course: courses, university: { shortName: universities.shortName }, branch: { name: engineeringBranches.name }, subject: { name: subjects.name } })
    .from(courses).leftJoin(universities, eq(universities.id, courses.universityId)).leftJoin(engineeringBranches, eq(engineeringBranches.id, courses.branchId)).leftJoin(subjects, eq(subjects.id, courses.subjectId))
    .where(and(eq(courses.isPublished, true), isNull(courses.deletedAt))).orderBy(desc(courses.isFeatured), desc(courses.createdAt));
}
export async function getCourseWithContent(slug: string, userId?: string) {
  const [course] = await db.select().from(courses).where(and(eq(courses.slug, slug), isNull(courses.deletedAt)));
  if (!course) return null;
  const sections = await db.select().from(courseSections).where(eq(courseSections.courseId, course.id)).orderBy(asc(courseSections.sortOrder));
  const lessons = sections.length ? await db.select().from(courseLessons).where(inArray(courseLessons.sectionId, sections.map((s) => s.id))).orderBy(asc(courseLessons.sortOrder)) : [];
  let enrolled = false; let completed = new Set<string>();
  if (userId) {
    const [e] = await db.select().from(courseEnrollments).where(and(eq(courseEnrollments.courseId, course.id), eq(courseEnrollments.userId, userId)));
    enrolled = Boolean(e);
    if (lessons.length) { const rows = await db.select({ id: lessonProgress.lessonId }).from(lessonProgress).where(and(eq(lessonProgress.userId, userId), inArray(lessonProgress.lessonId, lessons.map((l) => l.id)))); completed = new Set(rows.map((r) => r.id)); }
  }
  return { course, sections: sections.map((s) => ({ ...s, lessons: lessons.filter((l) => l.sectionId === s.id) })), lessons, enrolled, completed, lastLessonId: null as string | null };
}
export function embedUrl(url: string) {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com") && u.searchParams.get("v")) return `https://www.youtube-nocookie.com/embed/${u.searchParams.get("v")}`;
    if (u.hostname === "youtu.be") return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}`;
    if (u.hostname.includes("vimeo.com")) return `https://player.vimeo.com/video/${u.pathname.split("/").filter(Boolean).pop()}`;
    return null;
  } catch { return null; }
}
