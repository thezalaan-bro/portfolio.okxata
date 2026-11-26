import { NextRequest } from "next/server";
import { and, eq, gt, isNull } from "drizzle-orm";
import { createHash } from "crypto";
import { z } from "zod";
import { db } from "@/db";
import { passwordResetTokens, sessions, users } from "@/db/schema";
import { hashPassword } from "@/lib/auth/password";
import { handleApiError, ok } from "@/lib/auth/api";

export async function POST(req: NextRequest) {
  try {
    const { token, password } = z.object({ token: z.string().min(10), password: z.string().min(8).max(100) }).parse(await req.json());
    const hash = createHash("sha256").update(token).digest("hex");
    const [t] = await db.select().from(passwordResetTokens).where(and(eq(passwordResetTokens.tokenHash, hash), gt(passwordResetTokens.expiresAt, new Date()), isNull(passwordResetTokens.usedAt)));
    if (!t) return ok({ error: "This reset link is invalid or has expired." }, { status: 400 });
    await db.update(users).set({ passwordHash: await hashPassword(password) }).where(eq(users.id, t.userId));
    await db.update(passwordResetTokens).set({ usedAt: new Date() }).where(eq(passwordResetTokens.id, t.id));
    await db.delete(sessions).where(eq(sessions.userId, t.userId));
    return ok({ success: true });
  } catch (e) {
    return handleApiError(e);
  }
}
