import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { gradeScales, gradingSystems } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { gradingSystemSchema } from "@/lib/validation";
import { audit } from "@/lib/services/audit";
export async function POST(req: NextRequest) {
  try {
    const admin = await requireRole("admin");
    const d = gradingSystemSchema.parse(await req.json());
    const [gs] = await db.insert(gradingSystems).values({ name: d.name, universityId: d.universityId || null, description: d.description || null, maxGradePoint: String(d.maxGradePoint), isVerified: d.isVerified }).returning();
    await db.insert(gradeScales).values(d.scales.map((s, i) => ({ gradingSystemId: gs.id, letter: s.letter, gradePoint: String(s.gradePoint), minPercent: s.minPercent != null ? String(s.minPercent) : null, maxPercent: s.maxPercent != null ? String(s.maxPercent) : null, sortOrder: i })));
    await audit(admin.id, "grading.create", "grading_system", gs.id);
    return ok({ id: gs.id });
  } catch (e) { return handleApiError(e); }
}
export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireRole("admin");
    const { id, isVerified } = z.object({ id: z.string().uuid(), isVerified: z.boolean() }).parse(await req.json());
    await db.update(gradingSystems).set({ isVerified, updatedAt: new Date() }).where(eq(gradingSystems.id, id));
    await audit(admin.id, "grading.verify", "grading_system", id, { isVerified });
    return ok({ success: true });
  } catch (e) { return handleApiError(e); }
}
export async function DELETE(req: NextRequest) {
  try { const admin = await requireRole("admin"); const { id } = z.object({ id: z.string().uuid() }).parse(await req.json()); await db.delete(gradingSystems).where(eq(gradingSystems.id, id)); await audit(admin.id, "grading.delete", "grading_system", id); return ok({ success: true }); } catch (e) { return handleApiError(e); }
}
