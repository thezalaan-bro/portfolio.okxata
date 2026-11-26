import { NextRequest } from "next/server";
import { db } from "@/db";
import { aiSummaries } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { summarizeSchema } from "@/lib/validation";
import { AiNotConfiguredError, chatCompletion } from "@/lib/ai/provider";
import { rateLimit } from "@/lib/utils/rate-limit";

const modePrompt: Record<string, string> = {
  short: "Write a concise summary (max 150 words).",
  detailed: "Write a detailed, structured summary with headings covering all major points.",
  exam: "Write an exam-oriented summary: likely exam questions, key points to memorise, common pitfalls.",
  chapter: "Produce a chapter-wise / section-wise summary, one heading per section.",
  definitions: "Extract all important definitions as a glossary (term — definition).",
  formulas: "Extract all important formulas with variable meanings and units, using LaTeX $...$ notation.",
  concepts: "List the key concepts with a 1–2 sentence explanation each.",
  revision: "Create compact revision notes with bullet points, formulas and mnemonics.",
};
export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    rateLimit(`ai:${user.id}`, 10, 60_000);
    const data = summarizeSchema.parse(await req.json());
    try {
      const res = await chatCompletion({ userId: user.id, feature: "summarize", maxTokens: 1800, messages: [
        { role: "system", content: "You are an academic summarizer for engineering students. Use only the provided text; do not invent facts not present in it. Output Markdown. If the text is insufficient for the task, say so." },
        { role: "user", content: `${modePrompt[data.mode]}\n\nSource title: ${data.sourceTitle || "Untitled"}\n\n---\n${data.text}` },
      ] });
      let id: string | undefined;
      if (data.save) { const [row] = await db.insert(aiSummaries).values({ userId: user.id, resourceId: data.resourceId ?? null, mode: data.mode, sourceTitle: data.sourceTitle || null, content: res.content }).returning({ id: aiSummaries.id }); id = row.id; }
      return ok({ content: res.content, id });
    } catch (err) {
      if (err instanceof AiNotConfiguredError) return ok({ error: err.message, notConfigured: true }, { status: 503 });
      throw err;
    }
  } catch (e) { return handleApiError(e); }
}
