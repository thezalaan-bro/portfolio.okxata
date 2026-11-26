import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { gradeScales, gradingSystems, universities } from "@/db/schema";
import { Alert, PageHeader } from "@/components/ui";
import { GradingAdmin } from "@/components/admin/grading-admin";
import { listUniversities } from "@/lib/services/academic";
import { aiConfig } from "@/lib/ai/provider";
export default async function SettingsPage() {
  const [sys, scales, unis] = await Promise.all([db.select({ gs: gradingSystems, uni: universities.shortName }).from(gradingSystems).leftJoin(universities, eq(universities.id, gradingSystems.universityId)).orderBy(asc(gradingSystems.name)), db.select().from(gradeScales).orderBy(asc(gradeScales.sortOrder)), listUniversities()]);
  const cfg = aiConfig();
  return (
    <div className="space-y-6">
      <PageHeader title="Grading systems & site settings" description="Configure grade-point mappings per university. Nothing is assumed to be universal." />
      <div className="grid gap-3 sm:grid-cols-3 text-sm">
        <div className="card p-4"><p className="text-xs uppercase muted">AI provider</p><p className="font-semibold mt-1">{cfg.configured ? `${cfg.providerLabel} (${cfg.model})` : "Not connected"}</p></div>
        <div className="card p-4"><p className="text-xs uppercase muted">Email delivery</p><p className="font-semibold mt-1">{process.env.EMAIL_WEBHOOK_URL ? "Configured" : "Not configured"}</p></div>
        <div className="card p-4"><p className="text-xs uppercase muted">File storage</p><p className="font-semibold mt-1">Local disk ({process.env.STORAGE_ROOT ?? "./storage"})</p></div>
      </div>
      <Alert tone="blue">Secrets (AI keys, email tokens) are read from server environment variables only and are never stored in the database or exposed to the browser. See README for all variables.</Alert>
      <GradingAdmin systems={sys.map(({ gs, uni }) => ({ id: gs.id, name: gs.name, isVerified: gs.isVerified, uni, scales: scales.filter((s) => s.gradingSystemId === gs.id).map((s) => ({ letter: s.letter, gradePoint: Number(s.gradePoint) })) }))} universities={unis.map((u) => ({ id: u.id, name: u.name }))} />
    </div>
  );
}
