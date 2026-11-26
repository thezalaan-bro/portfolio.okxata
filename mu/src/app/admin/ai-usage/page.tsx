import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { aiUsageLogs, users } from "@/db/schema";
import { Alert, Badge, PageHeader, Stat } from "@/components/ui";
import { aiConfig, AI_DAILY_LIMIT } from "@/lib/ai/provider";
import { formatDate } from "@/lib/utils";
export default async function AiUsagePage() {
  const cfg = aiConfig();
  const [agg] = await db.select({ total: sql<number>`count(*)::int`, ok: sql<number>`count(*) filter (where success)::int`, tokens: sql<number>`coalesce(sum(prompt_tokens + completion_tokens),0)::int` }).from(aiUsageLogs);
  const byFeature = await db.select({ feature: aiUsageLogs.feature, c: sql<number>`count(*)::int` }).from(aiUsageLogs).groupBy(aiUsageLogs.feature);
  const recent = await db.select({ l: aiUsageLogs, user: users.displayName }).from(aiUsageLogs).leftJoin(users, eq(users.id, aiUsageLogs.userId)).orderBy(desc(aiUsageLogs.createdAt)).limit(50);
  return (
    <div className="space-y-6">
      <PageHeader title="AI usage monitoring" description={`Provider: ${cfg.providerLabel} · Model: ${cfg.configured ? cfg.model : "—"} · Per-user daily limit: ${AI_DAILY_LIMIT}`} />
      {!cfg.configured && <Alert tone="amber" title="AI provider not connected">Set <code>AI_API_KEY</code>, optionally <code>AI_BASE_URL</code> and <code>AI_MODEL</code>, in the server environment. See README.</Alert>}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4"><Stat label="Total requests" value={agg.total} /><Stat label="Successful" value={agg.ok} /><Stat label="Tokens used" value={agg.tokens.toLocaleString()} />{byFeature.map((f) => <Stat key={f.feature} label={`${f.feature} requests`} value={f.c} />)}</div>
      <div className="card overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase muted text-left"><tr><th className="p-3">Time</th><th className="p-3">User</th><th className="p-3">Feature</th><th className="p-3">Tokens</th><th className="p-3">Status</th></tr></thead><tbody>{recent.map(({ l, user }) => <tr key={l.id} className="border-t border-[var(--line)]"><td className="p-3 whitespace-nowrap">{formatDate(l.createdAt, { hour: "2-digit", minute: "2-digit" })}</td><td className="p-3">{user ?? "—"}</td><td className="p-3">{l.feature}</td><td className="p-3">{(l.promptTokens ?? 0) + (l.completionTokens ?? 0) || "—"}</td><td className="p-3">{l.success ? <Badge tone="green">ok</Badge> : <Badge tone="red" className="max-w-xs truncate">{l.errorMessage?.slice(0, 60)}</Badge>}</td></tr>)}{!recent.length && <tr><td colSpan={5} className="p-6 text-center muted">No AI requests yet.</td></tr>}</tbody></table></div>
    </div>
  );
}
