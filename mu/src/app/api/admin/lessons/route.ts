import { NextRequest } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { courseLessons, courseSections } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { lessonSchema } from "@/lib/validation";
import { audit } from "@/lib/services/audit";
export async function POST(req: NextRequest) {
  try {
    const admin = await requireRole("admin");
    const d = lessonSchema.parse(await req.json());
    let [sec] = await db.select().from(courseSections).where(and(eq(courseSections.courseId, d.courseId), eq(courseSections.title, d.sectionTitle)));
    if (!sec) { const [{ c }] = await db.select({ c: sql<number>`count(*)::int` }).from(courseSections).where(eq(courseSections.courseId, d.courseId)); [sec] = await db.insert(courseSections).values({ courseId: d.courseId, title: d.sectionTitle, sortOrder: c }).returning(); }
    const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(courseLessons).where(eq(courseLessons.sectionId, sec.id));
    const [l] = await db.insert(courseLessons).values({ sectionId: sec.id, title: d.title, lessonType: d.lessonType, videoUrl: d.videoUrl || null, externalUrl: d.externalUrl || null, contentMarkdown: d.contentMarkdown || null, durationMinutes: d.durationMinutes ?? null, sortOrder: n }).returning();
    await audit(admin.id, "lesson.create", "lesson", l.id);
    return ok({ id: l.id });
  } catch (e) { return handleApiError(e); }
}
export async function DELETE(req: NextRequest) {
  try { const admin = await requireRole("admin"); const { id } = z.object({ id: z.string().uuid() }).parse(await req.json()); await db.delete(courseLessons).where(eq(courseLessons.id, id)); await audit(admin.id, "lesson.delete", "lesson", id); return ok({ success: true }); } catch (e) { return handleApiError(e); }
}
