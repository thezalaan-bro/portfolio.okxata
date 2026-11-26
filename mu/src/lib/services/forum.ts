import "server-only";
import { and, desc, eq, isNull, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { forumCategories, forumComments, forumLikes, forumPosts, users } from "@/db/schema";

export const listForumCategories = () => db.select().from(forumCategories).orderBy(forumCategories.sortOrder);

export async function listPosts(opts: { category?: string; q?: string; page?: number }) {
  const page = Math.max(1, opts.page ?? 1); const size = 15;
  const where: SQL[] = [isNull(forumPosts.deletedAt)];
  if (opts.category) where.push(eq(forumCategories.slug, opts.category));
  if (opts.q) where.push(sql`(${forumPosts.title} ilike ${"%" + opts.q + "%"} or ${forumPosts.body} ilike ${"%" + opts.q + "%"})`);
  const items = await db.select({
    post: forumPosts, author: { id: users.id, displayName: users.displayName, avatarUrl: users.avatarUrl }, category: { name: forumCategories.name, slug: forumCategories.slug },
    comments: sql<number>`(select count(*)::int from forum_comments c where c.post_id = ${forumPosts.id} and c.deleted_at is null)`,
    likes: sql<number>`(select count(*)::int from forum_likes l where l.target_type='post' and l.target_id = ${forumPosts.id})`,
  }).from(forumPosts).innerJoin(users, eq(users.id, forumPosts.authorId)).leftJoin(forumCategories, eq(forumCategories.id, forumPosts.categoryId))
    .where(and(...where)).orderBy(desc(forumPosts.isPinned), desc(forumPosts.createdAt)).limit(size).offset((page - 1) * size);
  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(forumPosts).leftJoin(forumCategories, eq(forumCategories.id, forumPosts.categoryId)).where(and(...where));
  return { items, page, totalPages: Math.max(1, Math.ceil(count / size)) };
}

export async function getPost(id: string, userId?: string) {
  const [row] = await db.select({ post: forumPosts, author: { id: users.id, displayName: users.displayName, universityId: users.universityId, role: users.role }, category: { name: forumCategories.name, slug: forumCategories.slug } })
    .from(forumPosts).innerJoin(users, eq(users.id, forumPosts.authorId)).leftJoin(forumCategories, eq(forumCategories.id, forumPosts.categoryId)).where(and(eq(forumPosts.id, id), isNull(forumPosts.deletedAt)));
  if (!row) return null;
  const comments = await db.select({ comment: forumComments, author: { id: users.id, displayName: users.displayName, role: users.role }, likes: sql<number>`(select count(*)::int from forum_likes l where l.target_type='comment' and l.target_id = ${forumComments.id})` })
    .from(forumComments).innerJoin(users, eq(users.id, forumComments.authorId)).where(and(eq(forumComments.postId, id), isNull(forumComments.deletedAt))).orderBy(desc(forumComments.isAccepted), forumComments.createdAt);
  const [likesRow] = await db.select({ c: sql<number>`count(*)::int` }).from(forumLikes).where(and(eq(forumLikes.targetType, "post"), eq(forumLikes.targetId, id)));
  let liked = new Set<string>();
  if (userId) { const l = await db.select({ t: forumLikes.targetId }).from(forumLikes).where(eq(forumLikes.userId, userId)); liked = new Set(l.map((x) => x.t)); }
  return { ...row, comments, likes: likesRow?.c ?? 0, liked };
}
