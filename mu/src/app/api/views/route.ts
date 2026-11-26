import { NextRequest } from "next/server";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { forumPosts, pastQuestions, recentViews, resources } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
export async function POST(req: NextRequest) {
  try {
    const { targetType, targetId } = z.object({ targetType: z.enum(["resource", "past_question", "forum_post"]), targetId: z.string().uuid() }).parse(await req.json());
    const table = targetType === "resource" ? resources : targetType === "past_question" ? pastQuestions : forumPosts;
    await db.update(table).set({ viewCount: sql`${table.viewCount} + 1` }).where(eq(table.id, targetId));
    const user = await getCurrentUser();
    if (user) {
      await db.insert(recentViews).values({ userId: user.id, targetType, targetId }).onConflictDoUpdate({ target: [recentViews.userId, recentViews.targetType, recentViews.targetId], set: { viewedAt: new Date() } });
    }
    return ok({ success: true });
  } catch (e) { return handleApiError(e); }
}
