import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { universities, users } from "@/db/schema";
import { PageHeader } from "@/components/ui";
import { UserTable } from "@/components/admin/user-table";
import { requireRole } from "@/lib/auth/session";
export default async function AdminUsers() {
  const admin = await requireRole("admin");
  const rows = await db.select({ u: users, uni: universities.shortName, uploads: sql<number>`(select count(*)::int from resources r where r.uploaded_by = ${users.id})`, posts: sql<number>`(select count(*)::int from forum_posts p where p.author_id = ${users.id})` }).from(users).leftJoin(universities, eq(universities.id, users.universityId)).orderBy(desc(users.createdAt)).limit(500);
  return <div><PageHeader title="Students & contributors" description="Manage roles and suspensions. Role changes are enforced server-side and audited." /><UserTable actorRole={admin.role} users={rows.map(({ u, uni, uploads, posts }) => ({ id: u.id, email: u.email, displayName: u.displayName, role: u.role, isSuspended: u.isSuspended, uni, createdAt: u.createdAt.toISOString(), lastLoginAt: u.lastLoginAt?.toISOString() ?? null, uploads, posts }))} /></div>;
}
