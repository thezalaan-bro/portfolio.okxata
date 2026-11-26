import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { forumLikes } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { likeSchema } from "@/lib/validation";
export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const { targetType, targetId } = likeSchema.parse(await req.json());
    const where = and(eq(forumLikes.userId, user.id), eq(forumLikes.targetType, targetType), eq(forumLikes.targetId, targetId));
    const [ex] = await db.select({ id: forumLikes.id }).from(forumLikes).where(where);
    if (ex) { await db.delete(forumLikes).where(where); return ok({ liked: false }); }
    await db.insert(forumLikes).values({ userId: user.id, targetType, targetId });
    return ok({ liked: true });
  } catch (e) { return handleApiError(e); }
}
