import { Navbar } from "./navbar";
import { Footer } from "./footer";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/db";
import { userNotifications } from "@/db/schema";
import { and, eq, sql } from "drizzle-orm";

export async function SiteShell({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  let unread = 0;
  if (user) {
    const [r] = await db.select({ c: sql<number>`count(*)::int` }).from(userNotifications).where(and(eq(userNotifications.userId, user.id), eq(userNotifications.isRead, false)));
    unread = r?.c ?? 0;
  }
  return (
    <>
      <Navbar user={user ? { id: user.id, displayName: user.displayName, role: user.role, avatarUrl: user.avatarUrl, unread } : null} />
      <main className="min-h-[70vh]">{children}</main>
      <Footer />
    </>
  );
}
