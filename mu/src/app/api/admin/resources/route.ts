import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { pastQuestions, resources } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { audit } from "@/lib/services/audit";
import { saveFile } from "@/lib/storage";
import { uniqueSlug } from "@/lib/utils";

/** Admin direct upload (published immediately, since the admin is the reviewer) */
export async function POST(req: NextRequest) {
  try {
    const admin = await requireRole("admin");
    const fd = await req.formData();
    const d = z.object({ kind: z.enum(["resource", "past_question"]), title: z.string().min(3).max(160), description: z.string().max(2000).optional(), universityId: z.string().uuid().optional().or(z.literal("")), branchId: z.string().uuid().optional().or(z.literal("")), programId: z.string().uuid().optional().or(z.literal("")), semesterId: z.string().uuid().optional().or(z.literal("")), subjectId: z.string().uuid().optional().or(z.literal("")), categoryId: z.string().uuid().optional().or(z.literal("")), examYear: z.coerce.number().int().optional(), examType: z.enum(["regular", "back", "internal", "model", "practice"]).optional(), isFeatured: z.string().optional() }).parse(Object.fromEntries(Array.from(fd.entries()).filter(([k]) => k !== "file")));
    const file = fd.get("file");
    const saved = file instanceof File && file.size > 0 ? await saveFile(d.kind === "resource" ? "resources" : "questions", file) : null;
    const base = { title: d.title, universityId: d.universityId || null, branchId: d.branchId || null, programId: d.programId || null, semesterId: d.semesterId || null, subjectId: d.subjectId || null, fileKey: saved?.key, fileName: saved?.name, fileSize: saved?.size, uploadedBy: admin.id, status: "approved" as const, isPublished: true, reviewedBy: admin.id, reviewedAt: new Date() };
    let id: string;
    if (d.kind === "resource") { const [r] = await db.insert(resources).values({ ...base, slug: uniqueSlug(d.title), description: d.description || null, categoryId: d.categoryId || null, fileFormat: saved?.ext, isFeatured: d.isFeatured === "on" }).returning({ id: resources.id }); id = r.id; }
    else { if (!d.examYear) return ok({ error: "Exam year required" }, { status: 400 }); const [q] = await db.insert(pastQuestions).values({ ...base, examYear: d.examYear, examType: d.examType ?? "regular" }).returning({ id: pastQuestions.id }); id = q.id; }
    await audit(admin.id, "admin.upload", d.kind, id);
    return ok({ id });
  } catch (e) { return handleApiError(e); }
}
export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireRole("admin");
    const { kind, id, ...patch } = z.object({ kind: z.enum(["resource", "past_question"]), id: z.string().uuid(), isPublished: z.boolean().optional(), isFeatured: z.boolean().optional(), title: z.string().min(3).max(160).optional() }).parse(await req.json());
    if (kind === "resource") await db.update(resources).set({ ...patch, updatedAt: new Date() }).where(eq(resources.id, id));
    else { const { isFeatured: _f, ...p } = patch; void _f; await db.update(pastQuestions).set({ ...p, updatedAt: new Date() }).where(eq(pastQuestions.id, id)); }
    await audit(admin.id, "admin.update", kind, id, patch);
    return ok({ success: true });
  } catch (e) { return handleApiError(e); }
}
export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireRole("admin");
    const { kind, id } = z.object({ kind: z.enum(["resource", "past_question"]), id: z.string().uuid() }).parse(await req.json());
    if (kind === "resource") await db.update(resources).set({ deletedAt: new Date(), isPublished: false }).where(eq(resources.id, id));
    else await db.update(pastQuestions).set({ deletedAt: new Date(), isPublished: false }).where(eq(pastQuestions.id, id));
    await audit(admin.id, "admin.soft_delete", kind, id);
    return ok({ success: true });
  } catch (e) { return handleApiError(e); }
}
