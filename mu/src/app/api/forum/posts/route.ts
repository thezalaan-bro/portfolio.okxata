import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { forumPosts } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { forumPostSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/utils/rate-limit";
import { isAdmin } from "@/lib/permissions";
import { audit } from "@/lib/services/audit";
export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    rateLimit(`post:${user.id}`, 10, 3600_000);
    const data = forumPostSchema.parse(await req.json());
    const [p] = await db.insert(forumPosts).values({ ...data, authorId: user.id }).returning({ id: forumPosts.id });
    return ok({ id: p.id });
  } catch (e) { return handleApiError(e); }
}
export async function DELETE(req: NextRequest) {
  try {
    const user = await requireUser();
    const { id } = z.object({ id: z.string().uuid() }).parse(await req.json());
    const [p] = await db.select().from(forumPosts).where(eq(forumPosts.id, id));
    if (!p) return ok({ error: "Not found" }, { status: 404 });
    if (p.authorId !== user.id && !isAdmin(user.role)) return ok({ error: "Forbidden" }, { status: 403 });
    await db.update(forumPosts).set({ deletedAt: new Date() }).where(eq(forumPosts.id, id));
    await audit(user.id, "forum.post.delete", "forum_post", id);
    return ok({ success: true });
  } catch (e) { return handleApiError(e); }
}
