import Link from "next/link";
import { Bookmark } from "lucide-react";
import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { courses, forumPosts, pastQuestions, resources, userBookmarks, necQuestions } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { Badge, EmptyState, PageHeader } from "@/components/ui";
import { BookmarkButton } from "@/components/notes/bookmark-button";
export default async function BookmarksPage() {
  const user = await requireUser();
  const bms = await db.select().from(userBookmarks).where(eq(userBookmarks.userId, user.id)).orderBy(desc(userBookmarks.createdAt));
  const ids = (t: string) => bms.filter((b) => b.targetType === t).map((b) => b.targetId);
  const [res, pqs, crs, posts, necs] = await Promise.all([
    ids("resource").length ? db.select().from(resources).where(inArray(resources.id, ids("resource"))) : [],
    ids("past_question").length ? db.select().from(pastQuestions).where(inArray(pastQuestions.id, ids("past_question"))) : [],
    ids("course").length ? db.select().from(courses).where(inArray(courses.id, ids("course"))) : [],
    ids("forum_post").length ? db.select().from(forumPosts).where(inArray(forumPosts.id, ids("forum_post"))) : [],
    ids("nec_question").length ? db.select().from(necQuestions).where(inArray(necQuestions.id, ids("nec_question"))) : [],
  ]);
  const groups = [
    { label: "Notes & materials", items: res.map((r) => ({ id: r.id, title: r.title, href: `/notes/${r.slug}`, type: "resource" })) },
    { label: "Past questions", items: pqs.map((p) => ({ id: p.id, title: `${p.examYear} · ${p.title}`, href: `/past-questions/${p.id}`, type: "past_question" })) },
    { label: "Courses", items: crs.map((c) => ({ id: c.id, title: c.title, href: `/courses/${c.slug}`, type: "course" })) },
    { label: "Discussions", items: posts.map((p) => ({ id: p.id, title: p.title, href: `/community/${p.id}`, type: "forum_post" })) },
    { label: "NEC questions", items: necs.map((q) => ({ id: q.id, title: q.prompt, href: `/nec`, type: "nec_question" })) },
  ].filter((g) => g.items.length);
  return (
    <div>
      <PageHeader title="Bookmarks" description="Everything you've saved, in one place." />
      {groups.length ? groups.map((g) => (
        <section key={g.label} className="mb-6"><h2 className="font-semibold mb-2 flex items-center gap-2">{g.label}<Badge>{g.items.length}</Badge></h2>
          <div className="card divide-y divide-[var(--line)]">{g.items.map((i) => <div key={i.id} className="flex items-center justify-between gap-3 p-3"><Link href={i.href} className="text-sm hover:text-primary line-clamp-1">{i.title}</Link><BookmarkButton targetType={i.type} targetId={i.id} initial /></div>)}</div></section>
      )) : <EmptyState icon={Bookmark} title="No bookmarks yet" description="Tap the bookmark icon on any note, paper, course or discussion to save it here." />}
    </div>
  );
}
