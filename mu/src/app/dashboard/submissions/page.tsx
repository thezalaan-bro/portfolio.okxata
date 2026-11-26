import Link from "next/link";
import { FolderClock } from "lucide-react";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { pastQuestions, resources } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { ButtonLink, EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/utils";
export default async function SubmissionsPage() {
  const user = await requireUser();
  const [r, q] = await Promise.all([db.select().from(resources).where(eq(resources.uploadedBy, user.id)).orderBy(desc(resources.createdAt)), db.select().from(pastQuestions).where(eq(pastQuestions.uploadedBy, user.id)).orderBy(desc(pastQuestions.createdAt))]);
  const items = [...r.map((x) => ({ id: x.id, title: x.title, href: `/notes/${x.slug}`, status: x.status, note: x.reviewNote, at: x.createdAt, kind: "Resource" })), ...q.map((x) => ({ id: x.id, title: x.title, href: `/past-questions/${x.id}`, status: x.status, note: null as string | null, at: x.createdAt, kind: "Past question" }))].sort((a, b) => b.at.getTime() - a.at.getTime());
  return (
    <div>
      <PageHeader title="My uploads" description="Track the review status of your contributions." action={<ButtonLink href="/dashboard/contribute">New upload</ButtonLink>} />
      {items.length ? <div className="card divide-y divide-[var(--line)]">{items.map((i) => <div key={i.id} className="p-4 flex items-start justify-between gap-3"><div className="min-w-0"><Link href={i.href} className="font-medium text-sm hover:text-primary line-clamp-1">{i.title}</Link><p className="text-xs muted mt-0.5">{i.kind} · {formatDate(i.at)}</p>{i.note && <p className="text-xs mt-1 rounded bg-amber-50 dark:bg-amber-500/10 px-2 py-1">Moderator note: {i.note}</p>}</div><StatusBadge status={i.status} /></div>)}</div> : <EmptyState icon={FolderClock} title="No uploads yet" action={<ButtonLink href="/dashboard/contribute">Contribute</ButtonLink>} />}
    </div>
  );
}
