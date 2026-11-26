import Link from "next/link";
import { PlayCircle } from "lucide-react";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { courseEnrollments, courses } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { ButtonLink, EmptyState, PageHeader } from "@/components/ui";
export default async function MyCoursesPage() {
  const user = await requireUser();
  const rows = await db.select({ c: courses, e: courseEnrollments,
    total: sql<number>`(select count(*)::int from course_lessons l join course_sections s on s.id = l.section_id where s.course_id = ${courses.id})`,
    done: sql<number>`(select count(*)::int from lesson_progress lp join course_lessons l on l.id = lp.lesson_id join course_sections s on s.id = l.section_id where s.course_id = ${courses.id} and lp.user_id = ${user.id})`,
  }).from(courseEnrollments).innerJoin(courses, eq(courses.id, courseEnrollments.courseId)).where(eq(courseEnrollments.userId, user.id)).orderBy(desc(courseEnrollments.enrolledAt));
  return (
    <div>
      <PageHeader title="My courses" description="Track progress and resume learning." />
      {rows.length ? <div className="grid gap-4 sm:grid-cols-2">{rows.map(({ c, total, done }) => { const pct = total ? Math.round((done / total) * 100) : 0; return (
        <div key={c.id} className="card p-5"><Link href={`/courses/${c.slug}`} className="font-semibold hover:text-primary">{c.title}</Link><p className="text-xs muted mt-1">{done}/{total} lessons completed</p><div className="mt-3 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"><div className="h-full bg-primary" style={{ width: `${pct}%` }} /></div><div className="mt-3 flex items-center justify-between"><span className="text-sm font-medium">{pct}%</span><ButtonLink href={`/courses/${c.slug}`} size="sm" variant="outline">{pct === 100 ? "Review" : "Resume"}</ButtonLink></div></div>
      ); })}</div> : <EmptyState icon={PlayCircle} title="No enrolled courses" description="Enroll in a course to start tracking your progress." action={<ButtonLink href="/courses">Browse courses</ButtonLink>} />}
    </div>
  );
}
