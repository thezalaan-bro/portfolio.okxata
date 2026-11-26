import Link from "next/link";
import { Bookmark, BookOpen, PlayCircle, Upload, Bot, Bell, ArrowRight } from "lucide-react";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { aiConversations, courseEnrollments, courses, engineeringBranches, forumPosts, recentViews, resources, universities, userBookmarks, userNotifications } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { Badge, ButtonLink, Stat } from "@/components/ui";
import { listResources } from "@/lib/services/resources";
import { ResourceCard } from "@/components/notes/resource-card";
import { timeAgo } from "@/lib/utils";

export default async function DashboardPage() {
  const user = await requireUser();
  const [uni] = user.universityId ? await db.select().from(universities).where(eq(universities.id, user.universityId)) : [];
  const [branch] = user.branchId ? await db.select().from(engineeringBranches).where(eq(engineeringBranches.id, user.branchId)) : [];
  const [[bm], [enr], [unread], [convs], recent, myPosts, submissions] = await Promise.all([
    db.select({ c: sql<number>`count(*)::int` }).from(userBookmarks).where(eq(userBookmarks.userId, user.id)),
    db.select({ c: sql<number>`count(*)::int` }).from(courseEnrollments).where(eq(courseEnrollments.userId, user.id)),
    db.select({ c: sql<number>`count(*)::int` }).from(userNotifications).where(and(eq(userNotifications.userId, user.id), eq(userNotifications.isRead, false))),
    db.select({ c: sql<number>`count(*)::int` }).from(aiConversations).where(eq(aiConversations.userId, user.id)),
    db.select().from(recentViews).where(and(eq(recentViews.userId, user.id), eq(recentViews.targetType, "resource"))).orderBy(desc(recentViews.viewedAt)).limit(4),
    db.select().from(forumPosts).where(eq(forumPosts.authorId, user.id)).orderBy(desc(forumPosts.createdAt)).limit(3),
    db.select({ status: resources.status, c: sql<number>`count(*)::int` }).from(resources).where(eq(resources.uploadedBy, user.id)).groupBy(resources.status),
  ]);
  const recentRes = recent.length ? await db.select().from(resources).where(inArray(resources.id, recent.map((r) => r.targetId))) : [];
  const recommended = await listResources({ university: uni?.slug, branch: branch?.slug, semester: user.semesterNumber ? String(user.semesterNumber) : undefined, sort: "popular" });
  const enrolled = await db.select({ c: courses, e: courseEnrollments }).from(courseEnrollments).innerJoin(courses, eq(courses.id, courseEnrollments.courseId)).where(eq(courseEnrollments.userId, user.id)).orderBy(desc(courseEnrollments.enrolledAt)).limit(3);
  const pending = submissions.find((s) => s.status === "pending")?.c ?? 0;

  return (
    <div className="space-y-8">
      <div className="card p-6 bg-navy text-white border-navy">
        <p className="text-blue-200 text-sm">Welcome back,</p>
        <h1 className="text-2xl font-bold">{user.displayName}</h1>
        <p className="text-sm text-blue-100/80 mt-1">{uni ? uni.name : "No university selected"}{branch ? ` · ${branch.name}` : ""}{user.semesterNumber ? ` · Semester ${user.semesterNumber}` : ""}{!uni && <> — <Link href="/dashboard/profile" className="underline">complete your profile</Link> for personalised recommendations.</>}</p>
      </div>
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Stat label="Bookmarks" value={bm.c} icon={Bookmark} /><Stat label="Enrolled courses" value={enr.c} icon={PlayCircle} /><Stat label="AI conversations" value={convs.c} icon={Bot} /><Stat label="Unread notifications" value={unread.c} icon={Bell} />
      </div>
      {pending > 0 && <div className="card p-4 flex items-center justify-between gap-3 border-amber-300"><p className="text-sm"><Upload className="inline h-4 w-4 mr-1 text-amber-600" />You have <strong>{pending}</strong> upload{pending === 1 ? "" : "s"} awaiting moderator review.</p><ButtonLink href="/dashboard/submissions" variant="outline" size="sm">View uploads</ButtonLink></div>}

      <section>
        <div className="flex items-center justify-between mb-3"><h2 className="font-semibold text-lg">Recommended for you</h2><Link href={`/notes?${new URLSearchParams({ ...(uni ? { university: uni.slug } : {}), ...(branch ? { branch: branch.slug } : {}), ...(user.semesterNumber ? { semester: String(user.semesterNumber) } : {}) })}`} className="text-sm text-primary inline-flex items-center gap-1">Browse <ArrowRight className="h-4 w-4" /></Link></div>
        {recommended.items.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{recommended.items.slice(0, 4).map((r) => <ResourceCard key={r.resource.id} row={r} />)}</div> : <p className="card p-6 text-sm muted">No resources match your profile yet. <Link href="/notes" className="text-primary">Browse all notes</Link>.</p>}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5"><h2 className="font-semibold mb-3 inline-flex items-center gap-2"><BookOpen className="h-4 w-4 text-primary" />Recently viewed</h2>{recentRes.length ? <ul className="space-y-2">{recentRes.map((r) => <li key={r.id}><Link href={`/notes/${r.slug}`} className="text-sm hover:text-primary line-clamp-1">{r.title}</Link></li>)}</ul> : <p className="text-sm muted">Materials you open will appear here.</p>}</section>
        <section className="card p-5"><h2 className="font-semibold mb-3 inline-flex items-center gap-2"><PlayCircle className="h-4 w-4 text-primary" />Continue learning</h2>{enrolled.length ? <ul className="space-y-2">{enrolled.map(({ c }) => <li key={c.id} className="flex items-center justify-between gap-2"><Link href={`/courses/${c.slug}`} className="text-sm hover:text-primary line-clamp-1">{c.title}</Link><Badge tone="blue">Resume</Badge></li>)}</ul> : <p className="text-sm muted">You haven't enrolled in any course. <Link href="/courses" className="text-primary">Explore courses</Link>.</p>}</section>
        <section className="card p-5"><h2 className="font-semibold mb-3">Your recent discussions</h2>{myPosts.length ? <ul className="space-y-2">{myPosts.map((p) => <li key={p.id}><Link href={`/community/${p.id}`} className="text-sm hover:text-primary line-clamp-1">{p.title}</Link><span className="text-xs muted"> · {timeAgo(p.createdAt)}</span></li>)}</ul> : <p className="text-sm muted">No posts yet. <Link href="/community/new" className="text-primary">Ask a question</Link>.</p>}</section>
        <section className="card p-5"><h2 className="font-semibold mb-3">Quick actions</h2><div className="grid grid-cols-2 gap-2"><ButtonLink href="/dashboard/contribute" variant="outline" size="sm">Upload notes</ButtonLink><ButtonLink href="/ai-tutor" variant="outline" size="sm">Ask AI tutor</ButtonLink><ButtonLink href="/academic-tools" variant="outline" size="sm">GPA calculator</ButtonLink><ButtonLink href="/academic-tools/quiz" variant="outline" size="sm">Practice quiz</ButtonLink></div></section>
      </div>
    </div>
  );
}
