import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { userNotifications } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
export async function PATCH(req: NextRequest) {
  try {
    const user = await requireUser();
    const { id } = z.object({ id: z.string().uuid().optional() }).parse(await req.json().catch(() => ({})));
    await db.update(userNotifications).set({ isRead: true }).where(id ? and(eq(userNotifications.userId, user.id), eq(userNotifications.id, id)) : eq(userNotifications.userId, user.id));
    return ok({ success: true });
  } catch (e) { return handleApiError(e); }
}
