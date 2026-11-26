import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { userNotifications } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/ui";
import { NotificationList } from "@/components/dashboard/notification-list";
export default async function NotificationsPage() {
  const user = await requireUser();
  const list = await db.select().from(userNotifications).where(eq(userNotifications.userId, user.id)).orderBy(desc(userNotifications.createdAt)).limit(100);
  return <div><PageHeader title="Notifications" /><NotificationList items={list.map((n) => ({ ...n, createdAt: n.createdAt.toISOString() }))} /></div>;
}
