import { notFound } from "next/navigation";
import { getCourseWithContent } from "@/lib/services/courses";
import { getCurrentUser } from "@/lib/auth/session";
import { CoursePlayer } from "@/components/courses/course-player";
import { isBookmarked } from "@/lib/services/bookmarks";
import type { Metadata } from "next";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = await getCourseWithContent((await params).slug);
  return { title: d?.course.title ?? "Course", description: d?.course.description ?? undefined };
}
export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getCurrentUser();
  const d = await getCourseWithContent(slug, user?.id);
  if (!d || (!d.course.isPublished && !(user && (user.role === "admin" || user.role === "super_admin")))) notFound();
  const bm = await isBookmarked(user?.id, "course", d.course.id);
  return <CoursePlayer course={d.course} sections={d.sections} enrolled={d.enrolled} completed={Array.from(d.completed)} loggedIn={Boolean(user)} bookmarked={bm} />;
}
