import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { aiConversations } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
export async function GET() {
  try {
    const user = await requireUser();
    const list = await db.select().from(aiConversations).where(eq(aiConversations.userId, user.id)).orderBy(desc(aiConversations.updatedAt)).limit(50);
    return ok({ conversations: list });
  } catch (e) { return handleApiError(e); }
}
