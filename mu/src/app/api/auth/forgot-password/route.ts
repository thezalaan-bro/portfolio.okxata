import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { createHash, randomBytes } from "crypto";
import { z } from "zod";
import { db } from "@/db";
import { passwordResetTokens, users } from "@/db/schema";
import { handleApiError, ok } from "@/lib/auth/api";
import { rateLimit } from "@/lib/utils/rate-limit";

/**
 * Generates a reset token. Email delivery requires an email provider (see README: EMAIL_* vars).
 * Without one, the token is logged on the server so an administrator can assist — never returned to the client.
 */
export async function POST(req: NextRequest) {
  try {
    rateLimit(`forgot:${req.headers.get("x-forwarded-for") ?? "local"}`, 5, 15 * 60_000);
    const { email } = z.object({ email: z.string().email() }).parse(await req.json());
    const [u] = await db.select({ id: users.id }).from(users).where(eq(users.email, email.toLowerCase()));
    if (u) {
      const token = randomBytes(24).toString("hex");
      await db.insert(passwordResetTokens).values({ userId: u.id, tokenHash: createHash("sha256").update(token).digest("hex"), expiresAt: new Date(Date.now() + 3600_000) });
      const link = `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/reset-password?token=${token}`;
      if (process.env.EMAIL_WEBHOOK_URL) {
        await fetch(process.env.EMAIL_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.EMAIL_WEBHOOK_TOKEN ?? ""}` }, body: JSON.stringify({ to: email, subject: "Reset your Note Of MU password", text: `Reset link (valid 1 hour): ${link}` }) }).catch((e) => console.error("[email]", e));
      } else {
        console.info(`[password-reset] Email provider not configured. Reset link for ${email}: ${link}`);
      }
    }
    return ok({ success: true, emailConfigured: Boolean(process.env.EMAIL_WEBHOOK_URL) });
  } catch (e) {
    return handleApiError(e);
  }
}
