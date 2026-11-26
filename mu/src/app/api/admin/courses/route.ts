import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { courses } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { courseSchema } from "@/lib/validation";
import { audit } from "@/lib/services/audit";
import { uniqueSlug } from "@/lib/utils";
export async function POST(req: NextRequest) {
  try {
    const admin = await requireRole("admin");
    const d = courseSchema.parse(await req.json());
    const [c] = await db.insert(courses).values({ title: d.title, slug: uniqueSlug(d.title), description: d.description || null, instructorId: admin.id, instructorName: d.instructorName || admin.displayName, universityId: d.universityId || null, branchId: d.branchId || null, subjectId: d.subjectId || null, difficulty: d.difficulty, isPublished: d.isPublished }).returning();
    await audit(admin.id, "course.create", "course", c.id);
    return ok({ id: c.id, slug: c.slug });
  } catch (e) { return handleApiError(e); }
}
export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireRole("admin");
    const { id, ...patch } = z.object({ id: z.string().uuid(), isPublished: z.boolean().optional(), isFeatured: z.boolean().optional(), title: z.string().min(5).optional(), description: z.string().optional() }).parse(await req.json());
    await db.update(courses).set({ ...patch, updatedAt: new Date() }).where(eq(courses.id, id));
    await audit(admin.id, "course.update", "course", id, patch);
    return ok({ success: true });
  } catch (e) { return handleApiError(e); }
}
export async function DELETE(req: NextRequest) {
  try { const admin = await requireRole("admin"); const { id } = z.object({ id: z.string().uuid() }).parse(await req.json()); await db.update(courses).set({ deletedAt: new Date(), isPublished: false }).where(eq(courses.id, id)); await audit(admin.id, "course.delete", "course", id); return ok({ success: true }); } catch (e) { return handleApiError(e); }
}
