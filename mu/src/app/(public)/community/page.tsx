import Link from "next/link";
import { MessageSquare, ThumbsUp, Pin } from "lucide-react";
import { Badge, ButtonLink, EmptyState, PageHeader, Pagination, Input } from "@/components/ui";
import { listForumCategories, listPosts } from "@/lib/services/forum";
import { timeAgo } from "@/lib/utils";
import { getCurrentUser } from "@/lib/auth/session";
export const metadata = { title: "Student Community" };
export default async function CommunityPage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string; page?: string }> }) {
  const sp = await searchParams;
  const [cats, data, user] = await Promise.all([listForumCategories(), listPosts({ category: sp.category, q: sp.q, page: Number(sp.page ?? 1) }), getCurrentUser()]);
  return (
    <div className="container-x py-10">
      <PageHeader eyebrow="Community" title="Student Discussion Forum" description="Ask academic questions, share answers and help classmates. Be respectful, credit sources, no exam malpractice." action={<ButtonLink href={user ? "/community/new" : "/login?next=/community/new"}>Create post</ButtonLink>} />
      <div className="grid gap-6 lg:grid-cols-4">
        <aside className="lg:col-span-1 space-y-4">
          <form action="/community" className="card p-3"><Input name="q" placeholder="Search discussions…" defaultValue={sp.q ?? ""} aria-label="Search discussions" /></form>
          <nav className="card p-2" aria-label="Categories">
            <Link href="/community" className={`block rounded-md px-3 py-2 text-sm ${!sp.category ? "bg-primary-light text-primary dark:bg-primary/15 font-medium" : "hover:bg-slate-100 dark:hover:bg-slate-800"}`}>All topics</Link>
            {cats.map((c) => <Link key={c.id} href={`/community?category=${c.slug}`} className={`block rounded-md px-3 py-2 text-sm ${sp.category === c.slug ? "bg-primary-light text-primary dark:bg-primary/15 font-medium" : "hover:bg-slate-100 dark:hover:bg-slate-800"}`}>{c.name}</Link>)}
          </nav>
          <div className="card p-4 text-xs muted"><p className="font-semibold text-[var(--ink)] mb-1">Community guidelines</p><ul className="list-disc pl-4 space-y-1"><li>Be respectful and constructive.</li><li>No plagiarism; credit your sources.</li><li>No spam, ads or exam malpractice.</li><li>Report content that breaks the rules.</li></ul></div>
        </aside>
        <div className="lg:col-span-3">
          {data.items.length ? (
            <div className="card divide-y divide-[var(--line)]">
              {data.items.map(({ post, author, category, comments, likes }) => (
                <div key={post.id} className="flex gap-4 p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy text-white text-sm font-semibold">{author.displayName.charAt(0)}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">{post.isPinned && <Pin className="h-3.5 w-3.5 text-primary" />}<Link href={`/community/${post.id}`} className="font-semibold hover:text-primary line-clamp-1">{post.title}</Link>{post.isQuestion && <Badge tone="blue">Question</Badge>}</div>
                    <p className="text-sm muted mt-1 line-clamp-2">{post.body}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs muted"><span>{author.displayName}</span><span>{timeAgo(post.createdAt)}</span>{category && <Badge>{category.name}</Badge>}<span className="inline-flex items-center gap-1"><MessageSquare className="h-3 w-3" />{comments}</span><span className="inline-flex items-center gap-1"><ThumbsUp className="h-3 w-3" />{likes}</span></div>
                  </div>
                </div>
              ))}
            </div>
          ) : <EmptyState icon={MessageSquare} title="No discussions yet" description="Start the first conversation in this category." action={<ButtonLink href={user ? "/community/new" : "/login?next=/community/new"}>Create post</ButtonLink>} />}
          <Pagination page={data.page} totalPages={data.totalPages} hrefFor={(p) => { const u = new URLSearchParams(sp as Record<string, string>); u.set("page", String(p)); return `/community?${u}`; }} />
        </div>
      </div>
    </div>
  );
}
