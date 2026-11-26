import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { resourceReports, users } from "@/db/schema";
import { PageHeader } from "@/components/ui";
import { ReportList } from "@/components/admin/report-list";
export default async function AdminReports() {
  const rows = await db.select({ r: resourceReports, reporter: users.displayName }).from(resourceReports).leftJoin(users, eq(users.id, resourceReports.reporterId)).orderBy(desc(resourceReports.createdAt)).limit(200);
  const href = (t: string, id: string) => t === "past_question" ? `/past-questions/${id}` : t === "forum_post" ? `/community/${id}` : t === "resource" ? `/admin/resources` : null;
  return <div><PageHeader title="Reports & moderation" description="Content flagged by students. Dismiss, mark reviewed, or remove the content." /><ReportList reports={rows.map(({ r, reporter }) => ({ id: r.id, targetType: r.targetType, targetId: r.targetId, reason: r.reason, status: r.status, reporter, createdAt: r.createdAt.toISOString(), href: href(r.targetType, r.targetId) }))} /></div>;
}
