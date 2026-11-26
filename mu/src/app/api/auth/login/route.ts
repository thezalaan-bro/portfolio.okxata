import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { loginSchema } from "@/lib/validation";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { rateLimit } from "@/lib/utils/rate-limit";

export async function POST(req: NextRequest) {
  try {
    rateLimit(`login:${req.headers.get("x-forwarded-for") ?? "local"}`, 20, 15 * 60_000);
    const { email, password } = loginSchema.parse(await req.json());
    const [u] = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
    if (!u || !(await verifyPassword(password, u.passwordHash))) return ok({ error: "Invalid email or password." }, { status: 401 });
    if (u.isSuspended) return ok({ error: `Your account is suspended. ${u.suspensionReason ?? ""}`.trim() }, { status: 403 });
    await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, u.id));
    await createSession(u.id);
    return ok({ success: true, role: u.role });
  } catch (e) {
    return handleApiError(e);
  }
}
