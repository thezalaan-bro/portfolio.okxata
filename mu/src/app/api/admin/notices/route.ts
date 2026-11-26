import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { notices, users } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { noticeSchema } from "@/lib/validation";
import { audit } from "@/lib/services/audit";
import { saveFile } from "@/lib/storage";
import { uniqueSlug } from "@/lib/utils";
import { userNotifications } from "@/db/schema";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireRole("admin");
    const fd = await req.formData();
    const raw = Object.fromEntries(Array.from(fd.entries()).filter(([k]) => k !== "attachment"));
    const d = noticeSchema.parse({ ...raw, isPublished: raw.isPublished === "on" });
    const file = fd.get("attachment");
    const saved = file instanceof File && file.size > 0 ? await saveFile("notices", file) : null;
    const [n] = await db.insert(notices).values({ title: d.title, slug: uniqueSlug(d.title), description: d.description || null, universityId: d.universityId || null, category: d.category, priority: d.priority, sourceUrl: d.sourceUrl || null, publishedAt: d.publishedAt ? new Date(d.publishedAt) : new Date(), expiresAt: d.expiresAt ? new Date(d.expiresAt) : null, isPublished: d.isPublished, attachmentKey: saved?.key, attachmentName: saved?.name, createdBy: admin.id }).returning();
    if (d.isPublished && (d.priority === "high" || d.priority === "urgent")) {
      const targets = await db.select({ id: users.id }).from(users).where(d.universityId ? eq(users.universityId, d.universityId) : eq(users.isSuspended, false));
      if (targets.length) await db.insert(userNotifications).values(targets.slice(0, 5000).map((t) => ({ userId: t.id, type: "new_notice" as const, title: `New notice: ${d.title}`, link: `/notices/${n.slug}` })));
    }
    await audit(admin.id, "notice.create", "notice", n.id);
    return ok({ id: n.id });
  } catch (e) { return handleApiError(e); }
}
export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireRole("admin");
    const { id, isPublished } = z.object({ id: z.string().uuid(), isPublished: z.boolean() }).parse(await req.json());
    await db.update(notices).set({ isPublished, updatedAt: new Date() }).where(eq(notices.id, id));
    await audit(admin.id, "notice.publish", "notice", id, { isPublished });
    return ok({ success: true });
  } catch (e) { return handleApiError(e); }
}
export async function DELETE(req: NextRequest) {
  try { const admin = await requireRole("admin"); const { id } = z.object({ id: z.string().uuid() }).parse(await req.json()); await db.delete(notices).where(eq(notices.id, id)); await audit(admin.id, "notice.delete", "notice", id); return ok({ success: true }); } catch (e) { return handleApiError(e); }
}
