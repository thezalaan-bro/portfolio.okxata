import type { MetadataRoute } from "next";
import { eq, isNull, and } from "drizzle-orm";
import { db } from "@/db";
import { courses, notices, resources, universities } from "@/db/schema";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const statics = ["", "/universities", "/notes", "/past-questions", "/courses", "/ai-tutor", "/academic-tools", "/community", "/notices", "/nec", "/search"].map((p) => ({ url: `${base}${p}`, changeFrequency: "daily" as const, priority: p === "" ? 1 : 0.8 }));
  const [u, r, c, n] = await Promise.all([
    db.select({ slug: universities.slug }).from(universities).where(eq(universities.isActive, true)),
    db.select({ slug: resources.slug, at: resources.updatedAt }).from(resources).where(and(eq(resources.isPublished, true), isNull(resources.deletedAt))).limit(5000),
    db.select({ slug: courses.slug, at: courses.updatedAt }).from(courses).where(and(eq(courses.isPublished, true), isNull(courses.deletedAt))),
    db.select({ slug: notices.slug, at: notices.updatedAt }).from(notices).where(eq(notices.isPublished, true)).limit(2000),
  ]);
  return [...statics, ...u.map((x) => ({ url: `${base}/universities/${x.slug}` })), ...r.map((x) => ({ url: `${base}/notes/${x.slug}`, lastModified: x.at })), ...c.map((x) => ({ url: `${base}/courses/${x.slug}`, lastModified: x.at })), ...n.map((x) => ({ url: `${base}/notices/${x.slug}`, lastModified: x.at }))];
}
