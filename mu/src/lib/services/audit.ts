import { db } from "@/db";
import { auditLogs, userNotifications } from "@/db/schema";

export async function audit(actorId: string | null, action: string, targetType?: string, targetId?: string, metadata?: unknown) {
  await db.insert(auditLogs).values({ actorId, action, targetType, targetId, metadata: metadata ?? null });
}

export async function notify(
  userId: string,
  type: (typeof userNotifications.$inferInsert)["type"],
  title: string,
  body?: string,
  link?: string,
) {
  await db.insert(userNotifications).values({ userId, type, title, body, link });
}
