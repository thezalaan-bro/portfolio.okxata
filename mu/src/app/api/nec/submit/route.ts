import { NextRequest } from "next/server";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { necAttempts, necOptions, necQuestions } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { necSubmitSchema } from "@/lib/validation";
export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const { categoryId, answers } = necSubmitSchema.parse(await req.json());
    const ids = Object.keys(answers);
    if (!ids.length) return ok({ error: "No answers submitted" }, { status: 400 });
    const qs = await db.select().from(necQuestions).where(inArray(necQuestions.id, ids));
    const opts = await db.select().from(necOptions).where(inArray(necOptions.questionId, ids));
    const results = qs.map((q) => { const c = opts.find((o) => o.questionId === q.id && o.isCorrect); return { questionId: q.id, correct: answers[q.id] === c?.id, correctOptionId: c?.id, explanation: q.explanation }; });
    const score = results.filter((r) => r.correct).length;
    await db.insert(necAttempts).values({ userId: user.id, categoryId, score, total: qs.length, answers });
    void eq;
    return ok({ score, total: qs.length, results });
  } catch (e) { return handleApiError(e); }
}
