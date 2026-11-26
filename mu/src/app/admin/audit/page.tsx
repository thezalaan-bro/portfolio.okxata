import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs, users } from "@/db/schema";
import { PageHeader } from "@/components/ui";
import { formatDate } from "@/lib/utils";
export default async function AuditPage() {
  const rows = await db.select({ l: auditLogs, actor: users.displayName }).from(auditLogs).leftJoin(users, eq(users.id, auditLogs.actorId)).orderBy(desc(auditLogs.createdAt)).limit(300);
  return <div><PageHeader title="Audit logs" description="Every privileged action is recorded." /><div className="card overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase muted text-left"><tr><th className="p-3">Time</th><th className="p-3">Actor</th><th className="p-3">Action</th><th className="p-3">Target</th><th className="p-3">Metadata</th></tr></thead><tbody>{rows.map(({ l, actor }) => <tr key={l.id} className="border-t border-[var(--line)]"><td className="p-3 whitespace-nowrap">{formatDate(l.createdAt, { hour: "2-digit", minute: "2-digit" })}</td><td className="p-3">{actor ?? "system"}</td><td className="p-3"><code className="text-xs">{l.action}</code></td><td className="p-3 text-xs muted">{l.targetType} {l.targetId?.slice(0, 8)}</td><td className="p-3 text-xs muted max-w-xs truncate">{l.metadata ? JSON.stringify(l.metadata) : ""}</td></tr>)}{!rows.length && <tr><td colSpan={5} className="p-6 text-center muted">No log entries yet.</td></tr>}</tbody></table></div></div>;
}
