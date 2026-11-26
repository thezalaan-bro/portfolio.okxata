import { asc, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { courseLessons, courseSections, courses } from "@/db/schema";
import { PageHeader } from "@/components/ui";
import { CourseAdmin } from "@/components/admin/course-admin";
import { listBranches, listUniversities } from "@/lib/services/academic";
export default async function AdminCourses() {
  const [cs, lessons, unis, branches] = await Promise.all([
    db.select().from(courses).where(isNull(courses.deletedAt)).orderBy(desc(courses.createdAt)),
    db.select({ l: courseLessons, s: courseSections }).from(courseLessons).innerJoin(courseSections, eq(courseSections.id, courseLessons.sectionId)).orderBy(asc(courseSections.sortOrder), asc(courseLessons.sortOrder)),
    listUniversities(), listBranches(),
  ]);
  return <div><PageHeader title="Courses & video lessons" description="Create courses, organise sections and lessons, publish or feature them. Only add videos you are authorised to use." /><CourseAdmin courses={cs.map((c) => ({ id: c.id, title: c.title, slug: c.slug, isPublished: c.isPublished, isFeatured: c.isFeatured, isDemo: c.isDemo, lessons: lessons.filter((x) => x.s.courseId === c.id).map((x) => ({ id: x.l.id, title: x.l.title, section: x.s.title, type: x.l.lessonType })) }))} universities={unis.map((u) => ({ id: u.id, name: u.name }))} branches={branches.map((b) => ({ id: b.id, name: b.name }))} /></div>;
}
