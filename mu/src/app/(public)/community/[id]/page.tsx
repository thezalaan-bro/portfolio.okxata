import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Badge } from "@/components/ui";
import { getPost } from "@/lib/services/forum";
import { getCurrentUser } from "@/lib/auth/session";
import { PostInteractions } from "@/components/community/post-interactions";
import { ViewTracker } from "@/components/notes/view-tracker";
import { ReportButton } from "@/components/notes/report-button";
import { BookmarkButton } from "@/components/notes/bookmark-button";
import { isBookmarked } from "@/lib/services/bookmarks";
import { timeAgo } from "@/lib/utils";
import { isAdmin } from "@/lib/permissions";

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const user = await getCurrentUser();
  const d = await getPost(id, user?.id);
  if (!d) notFound();
  const bm = await isBookmarked(user?.id, "forum_post", id);
  const canModerate = Boolean(user && (isAdmin(user.role) || user.id === d.author.id));
  return (
    <div className="container-x py-10 max-w-3xl">
      <ViewTracker targetType="forum_post" targetId={id} />
      <nav className="text-xs muted mb-4"><Link href="/community" className="hover:text-primary">Community</Link>{d.category && <> / <Link href={`/community?category=${d.category.slug}`} className="hover:text-primary">{d.category.name}</Link></>}</nav>
      <article className="card p-6">
        <div className="flex flex-wrap items-center gap-2 mb-3">{d.post.isQuestion && <Badge tone="blue">Question</Badge>}{d.post.isPinned && <Badge tone="amber">Pinned</Badge>}{d.post.isLocked && <Badge tone="red">Locked</Badge>}</div>
        <h1 className="text-2xl font-bold tracking-tight">{d.post.title}</h1>
        <p className="text-xs muted mt-2">by <span className="font-medium text-[var(--ink)]">{d.author.displayName}</span>{d.author.role !== "student" && <Badge className="ml-1 capitalize">{d.author.role.replace("_", " ")}</Badge>} · {timeAgo(d.post.createdAt)} · {d.post.viewCount} views</p>
        <div className="prose-md mt-5"><ReactMarkdown remarkPlugins={[remarkGfm]}>{d.post.body}</ReactMarkdown></div>
        <div className="mt-5 flex items-center gap-2 border-t border-[var(--line)] pt-4"><BookmarkButton targetType="forum_post" targetId={id} initial={bm} label /><ReportButton targetType="forum_post" targetId={id} /></div>
      </article>
      <PostInteractions postId={id} initialLikes={d.likes} initiallyLiked={d.liked.has(id)} comments={d.comments.map((c) => ({ id: c.comment.id, parentId: c.comment.parentId, body: c.comment.body, author: c.author.displayName, authorId: c.author.id, createdAt: c.comment.createdAt.toISOString(), likes: c.likes, liked: d.liked.has(c.comment.id), isAccepted: c.comment.isAccepted }))} loggedIn={Boolean(user)} locked={d.post.isLocked} canAccept={Boolean(user && (user.id === d.author.id || isAdmin(user.role)))} canModerate={canModerate} isQuestion={d.post.isQuestion} />
    </div>
  );
}
