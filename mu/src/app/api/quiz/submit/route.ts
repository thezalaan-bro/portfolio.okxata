import { NextRequest } from "next/server";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { quizAttempts, quizOptions, quizQuestions } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { quizSubmitSchema } from "@/lib/validation";
export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const { quizId, answers } = quizSubmitSchema.parse(await req.json());
    const qs = await db.select().from(quizQuestions).where(eq(quizQuestions.quizId, quizId));
    const opts = qs.length ? await db.select().from(quizOptions).where(inArray(quizOptions.questionId, qs.map((q) => q.id))) : [];
    const results = qs.map((q) => {
      const given = (answers[q.id] ?? "").trim();
      const correctOpt = opts.find((o) => o.questionId === q.id && o.isCorrect);
      const correctLabel = correctOpt?.label ?? q.correctAnswer ?? "";
      const correct = given.length > 0 && (correctOpt ? given === correctOpt.id || given.toLowerCase() === correctOpt.label.toLowerCase() : normalize(given) === normalize(correctLabel));
      return { questionId: q.id, correct, correctAnswer: correctLabel, explanation: q.explanation, given };
    });
    const score = results.filter((r) => r.correct).length;
    const [attempt] = await db.insert(quizAttempts).values({ quizId, userId: user.id, score, total: qs.length, answers }).returning({ id: quizAttempts.id });
    return ok({ attemptId: attempt.id, score, total: qs.length, results });
  } catch (e) { return handleApiError(e); }
}
const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, " ").replace(/[^\w.\- ]/g, "").trim();
