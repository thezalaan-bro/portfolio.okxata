import Link from "next/link";
import { Award, ChevronRight } from "lucide-react";
import { asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { necAttempts, necCategories, necQuestions } from "@/db/schema";
import { Alert, Badge, EmptyState, PageHeader } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils";
export const metadata = { title: "NEC Licence Preparation" };
export default async function NecPage() {
  const user = await getCurrentUser();
  const cats = await db.select({ c: necCategories, count: sql<number>`(select count(*)::int from nec_questions q where q.category_id = ${necCategories.id} and q.is_published)` }).from(necCategories).orderBy(asc(necCategories.sortOrder));
  const attempts = user ? await db.select({ a: necAttempts, cat: necCategories.name }).from(necAttempts).leftJoin(necCategories, eq(necCategories.id, necAttempts.categoryId)).where(eq(necAttempts.userId, user.id)).orderBy(desc(necAttempts.completedAt)).limit(10) : [];
  const avg = attempts.length ? Math.round((attempts.reduce((s, a) => s + a.a.score / Math.max(1, a.a.total), 0) / attempts.length) * 100) : null;
  void necQuestions;
  return (
    <div className="container-x py-10">
      <PageHeader eyebrow="Licence exam" title="NEC Licence Preparation" description="Discipline-wise practice MCQs with explanations, test history and performance analytics." />
      <Alert tone="amber" className="mb-6" title="About this content">Practice questions here are <strong>community-created</strong> unless explicitly marked <em>Official</em>. They are not actual Nepal Engineering Council examination papers and do not imply any affiliation with NEC.</Alert>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {cats.length ? <div className="grid gap-4 sm:grid-cols-2">{cats.map(({ c, count }) => <Link key={c.id} href={`/nec/${c.slug}`} className="card card-hover p-5 flex items-start justify-between gap-3"><div><Badge tone="blue" className="capitalize mb-2">{c.discipline}</Badge><p className="font-semibold">{c.name}</p><p className="text-xs muted mt-1">{c.description}</p><p className="text-xs muted mt-2">{count} practice question{count === 1 ? "" : "s"}</p></div><ChevronRight className="h-5 w-5 muted shrink-0" /></Link>)}</div> : <EmptyState icon={Award} title="No NEC categories yet" />}
        </div>
        <aside className="space-y-4">
          <div className="card p-5"><p className="text-xs uppercase muted">Your average score</p><p className="text-4xl font-bold text-primary mt-1">{avg === null ? "—" : `${avg}%`}</p><p className="text-xs muted mt-1">{attempts.length} test{attempts.length === 1 ? "" : "s"} taken</p></div>
          <div className="card p-4"><p className="text-sm font-semibold mb-2">Test history</p>{attempts.length ? <ul className="space-y-1 text-sm">{attempts.map(({ a, cat }) => <li key={a.id} className="flex justify-between rounded px-2 py-1.5 bg-background dark:bg-slate-800/50"><span className="truncate">{cat ?? "Mixed"} <span className="muted text-xs">· {formatDate(a.completedAt)}</span></span><span className="font-semibold">{a.score}/{a.total}</span></li>)}</ul> : <p className="text-xs muted">{user ? "No tests yet." : "Log in to track your tests."}</p>}</div>
        </aside>
      </div>
    </div>
  );
}
