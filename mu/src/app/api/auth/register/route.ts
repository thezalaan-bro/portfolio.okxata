import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { registerSchema } from "@/lib/validation";
import { hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { rateLimit } from "@/lib/utils/rate-limit";
import { audit } from "@/lib/services/audit";

export async function POST(req: NextRequest) {
  try {
    rateLimit(`register:${req.headers.get("x-forwarded-for") ?? "local"}`, 10, 60 * 60_000);
    const data = registerSchema.parse(await req.json());
    const email = data.email.toLowerCase();
    const [exists] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
    if (exists) return ok({ error: "An account with this email already exists." }, { status: 409 });
    const [u] = await db
      .insert(users)
      .values({
        email,
        displayName: data.displayName,
        passwordHash: await hashPassword(data.password),
        universityId: data.universityId || null,
        branchId: data.branchId || null,
        semesterNumber: data.semesterNumber ?? null,
        // Email verification provider is not configured in this environment; see README for enabling it.
        emailVerifiedAt: null,
      })
      .returning({ id: users.id });
    await createSession(u.id);
    await audit(u.id, "auth.register", "user", u.id);
    return ok({ success: true });
  } catch (e) {
    return handleApiError(e);
  }
}
