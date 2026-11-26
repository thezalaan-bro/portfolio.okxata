import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { forumComments, forumPosts, pastQuestions, resourceReports, resources } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { audit } from "@/lib/services/audit";
export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireRole("admin");
    const { id, action } = z.object({ id: z.string().uuid(), action: z.enum(["dismiss", "remove_content", "reviewed"]) }).parse(await req.json());
    const [r] = await db.select().from(resourceReports).where(eq(resourceReports.id, id));
    if (!r) return ok({ error: "Not found" }, { status: 404 });
    if (action === "remove_content") {
      const now = new Date();
      if (r.targetType === "resource") await db.update(resources).set({ deletedAt: now, isPublished: false }).where(eq(resources.id, r.targetId));
      if (r.targetType === "past_question") await db.update(pastQuestions).set({ deletedAt: now, isPublished: false }).where(eq(pastQuestions.id, r.targetId));
      if (r.targetType === "forum_post") await db.update(forumPosts).set({ deletedAt: now }).where(eq(forumPosts.id, r.targetId));
      if (r.targetType === "forum_comment") await db.update(forumComments).set({ deletedAt: now }).where(eq(forumComments.id, r.targetId));
    }
    await db.update(resourceReports).set({ status: action === "dismiss" ? "dismissed" : action === "reviewed" ? "reviewed" : "actioned", resolvedBy: admin.id, updatedAt: new Date() }).where(eq(resourceReports.id, id));
    await audit(admin.id, `report.${action}`, r.targetType, r.targetId);
    return ok({ success: true });
  } catch (e) { return handleApiError(e); }
}
