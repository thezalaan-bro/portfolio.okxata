import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { courseEnrollments, lessonProgress } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const { lessonId, courseId } = z.object({ lessonId: z.string().uuid(), courseId: z.string().uuid() }).parse(await req.json());
    const [e] = await db.select().from(courseEnrollments).where(and(eq(courseEnrollments.courseId, courseId), eq(courseEnrollments.userId, user.id)));
    if (!e) return ok({ error: "Enroll in the course first." }, { status: 403 });
    await db.insert(lessonProgress).values({ lessonId, userId: user.id }).onConflictDoNothing();
    await db.update(courseEnrollments).set({ lastLessonId: lessonId }).where(eq(courseEnrollments.id, e.id));
    return ok({ success: true });
  } catch (e) { return handleApiError(e); }
}
