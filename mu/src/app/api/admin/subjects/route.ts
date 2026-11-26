import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { subjects } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { subjectSchema } from "@/lib/validation";
import { audit } from "@/lib/services/audit";
import { slugify } from "@/lib/utils";
export async function POST(req: NextRequest) {
  try {
    const admin = await requireRole("admin");
    const d = subjectSchema.parse(await req.json());
    const [s] = await db.insert(subjects).values({ semesterId: d.semesterId, name: d.name, code: d.code || null, slug: slugify(d.name), creditHours: d.creditHours !== undefined ? String(d.creditHours) : null, isElective: d.isElective }).returning();
    await audit(admin.id, "subject.create", "subject", s.id);
    return ok({ id: s.id });
  } catch (e) { return handleApiError(e); }
}
export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireRole("admin");
    const { id, ...d } = z.object({ id: z.string().uuid(), name: z.string().min(2).max(140).optional(), code: z.string().max(30).optional(), creditHours: z.coerce.number().min(0).max(20).optional(), description: z.string().max(1000).optional(), syllabusUrl: z.string().url().optional().or(z.literal("")) }).parse(await req.json());
    await db.update(subjects).set({ ...(d.name ? { name: d.name, slug: slugify(d.name) } : {}), ...(d.code !== undefined ? { code: d.code || null } : {}), ...(d.creditHours !== undefined ? { creditHours: String(d.creditHours) } : {}), ...(d.description !== undefined ? { description: d.description } : {}), ...(d.syllabusUrl !== undefined ? { syllabusUrl: d.syllabusUrl || null } : {}), updatedAt: new Date() }).where(eq(subjects.id, id));
    await audit(admin.id, "subject.update", "subject", id, d);
    return ok({ success: true });
  } catch (e) { return handleApiError(e); }
}
export async function DELETE(req: NextRequest) {
  try { const admin = await requireRole("admin"); const { id } = z.object({ id: z.string().uuid() }).parse(await req.json()); await db.delete(subjects).where(eq(subjects.id, id)); await audit(admin.id, "subject.delete", "subject", id); return ok({ success: true }); } catch (e) { return handleApiError(e); }
}
