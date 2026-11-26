import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { userUpdateSchema } from "@/lib/validation";
import { audit } from "@/lib/services/audit";
import { canManageUsers } from "@/lib/permissions";
export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireRole("admin");
    const { id, ...patch } = z.object({ id: z.string().uuid() }).and(userUpdateSchema).parse(await req.json());
    const [target] = await db.select().from(users).where(eq(users.id, id));
    if (!target) return ok({ error: "User not found" }, { status: 404 });
    if (target.id === admin.id) return ok({ error: "You cannot modify your own role or status." }, { status: 400 });
    if (!canManageUsers(admin.role, target.role)) return ok({ error: "Only a super admin can modify admin accounts." }, { status: 403 });
    if (patch.role && (patch.role === "admin" || patch.role === "super_admin") && admin.role !== "super_admin") return ok({ error: "Only a super admin can grant admin roles." }, { status: 403 });
    await db.update(users).set({ ...patch, suspensionReason: patch.isSuspended ? patch.suspensionReason || "Suspended by moderator" : null, updatedAt: new Date() }).where(eq(users.id, id));
    if (patch.isSuspended) await db.delete(sessions).where(eq(sessions.userId, id));
    await audit(admin.id, "user.update", "user", id, patch);
    return ok({ success: true });
  } catch (e) { return handleApiError(e); }
}
