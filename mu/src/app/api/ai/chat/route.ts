import { NextRequest } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { aiConversations, aiMessages } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { chatSchema } from "@/lib/validation";
import { aiConfig, AiNotConfiguredError, chatCompletion, TUTOR_SYSTEM_PROMPT, type ChatMessage } from "@/lib/ai/provider";
import { rateLimit } from "@/lib/utils/rate-limit";

export async function GET() {
  const cfg = aiConfig();
  return ok({ configured: cfg.configured, provider: cfg.providerLabel, model: cfg.configured ? cfg.model : null });
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    rateLimit(`ai:${user.id}`, 10, 60_000);
    const data = chatSchema.parse(await req.json());

    let conversationId = data.conversationId ?? null;
    if (conversationId) {
      const [c] = await db.select().from(aiConversations).where(and(eq(aiConversations.id, conversationId), eq(aiConversations.userId, user.id)));
      if (!c) return ok({ error: "Conversation not found" }, { status: 404 });
    } else {
      const [c] = await db.insert(aiConversations).values({ userId: user.id, title: data.message.slice(0, 60), context: data.context ?? null }).returning({ id: aiConversations.id });
      conversationId = c.id;
    }
    await db.insert(aiMessages).values({ conversationId, role: "user", content: data.message });

    const history = await db.select().from(aiMessages).where(eq(aiMessages.conversationId, conversationId)).orderBy(asc(aiMessages.createdAt)).limit(20);
    const ctx = data.context;
    const ctxLine = ctx && Object.values(ctx).some(Boolean) ? `\nStudent context: ${[ctx.university && `University: ${ctx.university}`, ctx.branch && `Branch: ${ctx.branch}`, ctx.semester && `Semester: ${ctx.semester}`, ctx.subject && `Subject: ${ctx.subject}`].filter(Boolean).join("; ")}.` : "";
    const messages: ChatMessage[] = [{ role: "system", content: TUTOR_SYSTEM_PROMPT + ctxLine }, ...history.map((m) => ({ role: m.role as "user" | "assistant", content: m.content }))];

    try {
      const res = await chatCompletion({ userId: user.id, feature: "chat", messages });
      const [saved] = await db.insert(aiMessages).values({ conversationId, role: "assistant", content: res.content, tokensUsed: res.completionTokens }).returning();
      await db.update(aiConversations).set({ updatedAt: new Date() }).where(eq(aiConversations.id, conversationId));
      return ok({ conversationId, message: saved });
    } catch (err) {
      if (err instanceof AiNotConfiguredError) return ok({ error: err.message, notConfigured: true, conversationId }, { status: 503 });
      throw err;
    }
  } catch (e) { return handleApiError(e); }
}
