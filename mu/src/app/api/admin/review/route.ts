import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { pastQuestions, questionSolutions, resources } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { reviewSchema } from "@/lib/validation";
import { audit, notify } from "@/lib/services/audit";
import { moveFile } from "@/lib/storage";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireRole("admin");
    const { kind, id, ...rest } = z.object({ kind: z.enum(["resource", "past_question", "solution"]), id: z.string().uuid() }).and(reviewSchema).parse(await req.json());
    const approve = rest.action === "approve";
    const now = new Date();
    if (kind === "resource") {
      const [r] = await db.select().from(resources).where(eq(resources.id, id));
      if (!r) return ok({ error: "Not found" }, { status: 404 });
      let fileKey = r.fileKey;
      if (approve && fileKey?.startsWith("submissions/")) fileKey = await moveFile(fileKey, "resources");
      await db.update(resources).set({ status: approve ? "approved" : "rejected", isPublished: approve, reviewNote: rest.note || null, reviewedBy: admin.id, reviewedAt: now, fileKey, updatedAt: now }).where(eq(resources.id, id));
      if (r.uploadedBy) await notify(r.uploadedBy, approve ? "resource_approved" : "resource_rejected", approve ? `Your upload "${r.title}" was approved` : `Your upload "${r.title}" was not approved`, rest.note || undefined, approve ? `/notes/${r.slug}` : "/dashboard/submissions");
    } else if (kind === "past_question") {
      const [q] = await db.select().from(pastQuestions).where(eq(pastQuestions.id, id));
      if (!q) return ok({ error: "Not found" }, { status: 404 });
      let fileKey = q.fileKey;
      if (approve && fileKey?.startsWith("submissions/")) fileKey = await moveFile(fileKey, "questions");
      await db.update(pastQuestions).set({ status: approve ? "approved" : "rejected", isPublished: approve, fileKey, updatedAt: now }).where(eq(pastQuestions.id, id));
      if (q.uploadedBy) await notify(q.uploadedBy, approve ? "resource_approved" : "resource_rejected", approve ? `Your paper "${q.title}" was approved` : `Your paper "${q.title}" was not approved`, rest.note || undefined, approve ? `/past-questions/${q.id}` : "/dashboard/submissions");
    } else {
      const [s] = await db.select().from(questionSolutions).where(eq(questionSolutions.id, id));
      if (!s) return ok({ error: "Not found" }, { status: 404 });
      await db.update(questionSolutions).set({ status: approve ? "approved" : "rejected", isPublished: approve, updatedAt: now }).where(eq(questionSolutions.id, id));
      if (s.contributedBy) await notify(s.contributedBy, approve ? "resource_approved" : "resource_rejected", approve ? `Your solution "${s.title}" was approved` : `Your solution "${s.title}" was not approved`, rest.note || undefined, `/past-questions/${s.pastQuestionId}`);
    }
    await audit(admin.id, `review.${rest.action}`, kind, id, { note: rest.note });
    return ok({ success: true });
  } catch (e) { return handleApiError(e); }
}
