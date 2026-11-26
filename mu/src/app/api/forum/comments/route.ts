import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { forumComments, forumPosts } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { forumCommentSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/utils/rate-limit";
import { isAdmin } from "@/lib/permissions";
import { notify } from "@/lib/services/audit";
export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    rateLimit(`comment:${user.id}`, 30, 3600_000);
    const data = forumCommentSchema.parse(await req.json());
    const [post] = await db.select().from(forumPosts).where(eq(forumPosts.id, data.postId));
    if (!post || post.deletedAt) return ok({ error: "Post not found" }, { status: 404 });
    if (post.isLocked) return ok({ error: "This discussion is locked" }, { status: 403 });
    const [c] = await db.insert(forumComments).values({ postId: data.postId, parentId: data.parentId ?? null, body: data.body, authorId: user.id }).returning({ id: forumComments.id });
    if (post.authorId !== user.id) await notify(post.authorId, data.parentId ? "forum_reply" : "new_comment", `${user.displayName} replied to "${post.title.slice(0, 60)}"`, data.body.slice(0, 140), `/community/${post.id}`);
    return ok({ id: c.id });
  } catch (e) { return handleApiError(e); }
}
export async function PATCH(req: NextRequest) {
  try {
    const user = await requireUser();
    const { id, action } = z.object({ id: z.string().uuid(), action: z.enum(["accept", "delete"]) }).parse(await req.json());
    const [c] = await db.select({ c: forumComments, p: forumPosts }).from(forumComments).innerJoin(forumPosts, eq(forumPosts.id, forumComments.postId)).where(eq(forumComments.id, id));
    if (!c) return ok({ error: "Not found" }, { status: 404 });
    if (action === "accept") {
      if (c.p.authorId !== user.id && !isAdmin(user.role)) return ok({ error: "Only the post author can accept an answer" }, { status: 403 });
      await db.update(forumComments).set({ isAccepted: false }).where(and(eq(forumComments.postId, c.p.id)));
      await db.update(forumComments).set({ isAccepted: true }).where(eq(forumComments.id, id));
    } else {
      if (c.c.authorId !== user.id && !isAdmin(user.role)) return ok({ error: "Forbidden" }, { status: 403 });
      await db.update(forumComments).set({ deletedAt: new Date() }).where(eq(forumComments.id, id));
    }
    return ok({ success: true });
  } catch (e) { return handleApiError(e); }
}
