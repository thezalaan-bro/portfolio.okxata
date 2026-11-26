import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { userBookmarks } from "@/db/schema";

export async function getBookmarkSet(userId: string, targetType: string) {
  const rows = await db.select({ id: userBookmarks.targetId }).from(userBookmarks).where(and(eq(userBookmarks.userId, userId), eq(userBookmarks.targetType, targetType)));
  return new Set(rows.map((r) => r.id));
}
export async function isBookmarked(userId: string | undefined, targetType: string, targetId: string) {
  if (!userId) return false;
  const [r] = await db.select({ id: userBookmarks.id }).from(userBookmarks).where(and(eq(userBookmarks.userId, userId), eq(userBookmarks.targetType, targetType), eq(userBookmarks.targetId, targetId)));
  return Boolean(r);
}
