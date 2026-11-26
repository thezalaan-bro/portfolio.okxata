import { NextRequest } from "next/server";
import { db } from "@/db";
import { quizOptions, quizQuestions, quizzes } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { quizGenerateSchema } from "@/lib/validation";
import { AiNotConfiguredError, chatCompletion } from "@/lib/ai/provider";
import { rateLimit } from "@/lib/utils/rate-limit";
import { z } from "zod";

const outSchema = z.object({ questions: z.array(z.object({ prompt: z.string(), options: z.array(z.string()).optional(), correct: z.string(), explanation: z.string().optional() })).min(1) });

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    rateLimit(`ai:${user.id}`, 6, 60_000);
    const d = quizGenerateSchema.parse(await req.json());
    const typeInstr = { mcq: "multiple-choice with exactly 4 options; 'correct' must equal one option text verbatim", true_false: "true/false; options must be [\"True\",\"False\"]", short: "short-answer; no options; 'correct' is a model answer", numerical: "numerical problems; no options; 'correct' is the final numeric answer with units" }[d.questionType];
    try {
      const res = await chatCompletion({ userId: user.id, feature: "quiz", json: true, maxTokens: 2500, temperature: 0.5, messages: [
        { role: "system", content: "You generate practice questions for Nepali engineering students. Return ONLY JSON: {\"questions\":[{\"prompt\":string,\"options\":string[]?,\"correct\":string,\"explanation\":string}]}. Questions must be accurate and clearly explained." },
        { role: "user", content: `Subject: ${d.subject}\nTopic: ${d.topic || "general"}\nDifficulty: ${d.difficulty}\nCount: ${d.count}\nType: ${typeInstr}${d.sourceText ? `\n\nBase the questions ONLY on this material:\n${d.sourceText}` : ""}` },
      ] });
      const parsed = outSchema.safeParse(JSON.parse(res.content));
      if (!parsed.success) return ok({ error: "The AI returned an unexpected format. Please try again." }, { status: 502 });
      const [quiz] = await db.insert(quizzes).values({ title: `${d.subject}${d.topic ? ` — ${d.topic}` : ""} (${d.difficulty})`, subjectId: d.subjectId ?? null, topic: d.topic || null, difficulty: d.difficulty, isAiGenerated: true, createdBy: user.id }).returning();
      const questions = [];
      for (const [i, q] of parsed.data.questions.slice(0, d.count).entries()) {
        const [qq] = await db.insert(quizQuestions).values({ quizId: quiz.id, questionType: d.questionType, prompt: q.prompt, explanation: q.explanation, correctAnswer: q.correct, sortOrder: i }).returning();
        const opts = q.options?.length ? await db.insert(quizOptions).values(q.options.map((o, j) => ({ questionId: qq.id, label: o, isCorrect: o.trim().toLowerCase() === q.correct.trim().toLowerCase(), sortOrder: j }))).returning() : [];
        questions.push({ id: qq.id, prompt: qq.prompt, questionType: qq.questionType, options: opts.map((o) => ({ id: o.id, label: o.label })) });
      }
      return ok({ quiz: { id: quiz.id, title: quiz.title, isAiGenerated: true }, questions });
    } catch (err) {
      if (err instanceof AiNotConfiguredError) return ok({ error: err.message, notConfigured: true }, { status: 503 });
      throw err;
    }
  } catch (e) { return handleApiError(e); }
}
