import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { userBookmarks } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { bookmarkSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const { targetType, targetId } = bookmarkSchema.parse(await req.json());
    const where = and(eq(userBookmarks.userId, user.id), eq(userBookmarks.targetType, targetType), eq(userBookmarks.targetId, targetId));
    const [existing] = await db.select({ id: userBookmarks.id }).from(userBookmarks).where(where);
    if (existing) { await db.delete(userBookmarks).where(where); return ok({ bookmarked: false }); }
    await db.insert(userBookmarks).values({ userId: user.id, targetType, targetId });
    return ok({ bookmarked: true });
  } catch (e) { return handleApiError(e); }
}
