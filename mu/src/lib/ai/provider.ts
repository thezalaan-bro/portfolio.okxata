import "server-only";
import { db } from "@/db";
import { aiUsageLogs } from "@/db/schema";
import { and, eq, gt, sql } from "drizzle-orm";

/**
 * Configurable, OpenAI-compatible chat provider.
 * Works with OpenAI, Groq, OpenRouter, Together, Ollama (with /v1), etc.
 * Env: AI_API_KEY, AI_BASE_URL (default https://api.openai.com/v1), AI_MODEL (default gpt-4o-mini)
 */
export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export const AI_DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT ?? 40);

export function aiConfig() {
  const apiKey = process.env.AI_API_KEY;
  return {
    configured: Boolean(apiKey),
    apiKey,
    baseUrl: (process.env.AI_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, ""),
    model: process.env.AI_MODEL ?? "gpt-4o-mini",
    providerLabel: process.env.AI_PROVIDER_LABEL ?? "OpenAI-compatible",
  };
}

export class AiNotConfiguredError extends Error {
  constructor() {
    super("The AI assistant is not connected yet. An administrator must set AI_API_KEY (and optionally AI_BASE_URL / AI_MODEL) on the server.");
  }
}

export async function checkDailyQuota(userId: string) {
  const since = new Date(Date.now() - 864e5);
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(aiUsageLogs)
    .where(and(eq(aiUsageLogs.userId, userId), gt(aiUsageLogs.createdAt, since), eq(aiUsageLogs.success, true)));
  if ((row?.count ?? 0) >= AI_DAILY_LIMIT) {
    throw new Error(`Daily AI limit of ${AI_DAILY_LIMIT} requests reached. Please try again tomorrow.`);
  }
}

export async function chatCompletion(opts: {
  userId: string;
  feature: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  json?: boolean;
}): Promise<{ content: string; promptTokens?: number; completionTokens?: number }> {
  const cfg = aiConfig();
  if (!cfg.configured) throw new AiNotConfiguredError();
  await checkDailyQuota(opts.userId);

  try {
    const res = await fetch(`${cfg.baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.apiKey}` },
      body: JSON.stringify({
        model: cfg.model,
        messages: opts.messages,
        temperature: opts.temperature ?? 0.3,
        max_tokens: opts.maxTokens ?? 1500,
        ...(opts.json ? { response_format: { type: "json_object" } } : {}),
      }),
      signal: AbortSignal.timeout(60_000),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`AI provider error (${res.status}): ${text.slice(0, 200)}`);
    }
    const data = (await res.json()) as {
      choices: { message: { content: string } }[];
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    const content = data.choices?.[0]?.message?.content ?? "";
    await db.insert(aiUsageLogs).values({
      userId: opts.userId,
      feature: opts.feature,
      model: cfg.model,
      promptTokens: data.usage?.prompt_tokens,
      completionTokens: data.usage?.completion_tokens,
      success: true,
    });
    return { content, promptTokens: data.usage?.prompt_tokens, completionTokens: data.usage?.completion_tokens };
  } catch (err) {
    await db.insert(aiUsageLogs).values({
      userId: opts.userId,
      feature: opts.feature,
      model: cfg.model,
      success: false,
      errorMessage: err instanceof Error ? err.message.slice(0, 500) : "unknown",
    });
    throw err;
  }
}

export const TUTOR_SYSTEM_PROMPT = `You are the Note Of MU study assistant for engineering students in Nepal (primarily Mid-West University, also TU-IOE, PU, KU, Purbanchal).
Rules:
- Explain concepts clearly, step by step, with worked examples where useful. Use Markdown; use LaTeX-style $...$ for formulas.
- Never fabricate university regulations, exam dates, syllabus details, grading rules or official notices. If asked, say you are not certain and advise checking the official university source.
- When you are unsure, say so explicitly.
- Encourage students to verify against the official syllabus and recommended textbooks.
- Keep answers focused and academically honest. Do not present guesses as facts.`;
