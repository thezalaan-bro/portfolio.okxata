"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ThumbsUp, Reply, CheckCircle2, Trash2 } from "lucide-react";
import { Alert, Button, Textarea, Badge } from "@/components/ui";
import { apiFetch, useMutation } from "@/hooks/use-api";
import { cn, timeAgo } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";

type C = { id: string; parentId: string | null; body: string; author: string; authorId: string; createdAt: string; likes: number; liked: boolean; isAccepted: boolean };

export function PostInteractions({ postId, initialLikes, initiallyLiked, comments, loggedIn, locked, canAccept, canModerate, isQuestion }: { postId: string; initialLikes: number; initiallyLiked: boolean; comments: C[]; loggedIn: boolean; locked: boolean; canAccept: boolean; canModerate: boolean; isQuestion: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(initiallyLiked);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [body, setBody] = useState("");
  const gate = () => { if (!loggedIn) { router.push(`/login?next=/community/${postId}`); return false; } return true; };
  const like = async (targetType: "post" | "comment", targetId: string) => { if (!gate()) return; try { const r = await apiFetch<{ liked: boolean }>("/api/forum/likes", { method: "POST", json: { targetType, targetId } }); if (targetType === "post") { setLiked(r.liked); setLikes((l) => l + (r.liked ? 1 : -1)); } else router.refresh(); } catch (e) { toast.push(e instanceof Error ? e.message : "Failed", "error"); } };
  const post = useMutation(async () => apiFetch("/api/forum/comments", { method: "POST", json: { postId, parentId: replyTo, body } }));
  const submit = async () => { if (!gate()) return; const r = await post.run(undefined); if (r) { setBody(""); setReplyTo(null); toast.push("Comment posted", "success"); router.refresh(); } };
  const accept = async (id: string) => { await apiFetch("/api/forum/comments", { method: "PATCH", json: { id, action: "accept" } }); router.refresh(); };
  const remove = async (id: string) => { if (!confirm("Delete this comment?")) return; await apiFetch("/api/forum/comments", { method: "PATCH", json: { id, action: "delete" } }); router.refresh(); };
  const deletePost = async () => { if (!confirm("Delete this post?")) return; await apiFetch("/api/forum/posts", { method: "DELETE", json: { id: postId } }); router.push("/community"); router.refresh(); };

  const roots = comments.filter((c) => !c.parentId);
  const children = (id: string) => comments.filter((c) => c.parentId === id);

  const Comment = ({ c, depth }: { c: C; depth: number }) => (
    <div className={cn("py-4", depth > 0 && "ml-6 sm:ml-10 border-l-2 border-[var(--line)] pl-4")}>
      <div className="flex items-center gap-2 text-xs muted"><span className="font-medium text-[var(--ink)]">{c.author}</span><span>{timeAgo(c.createdAt)}</span>{c.isAccepted && <Badge tone="green"><CheckCircle2 className="h-3 w-3 mr-1" />Accepted answer</Badge>}</div>
      <div className="prose-md mt-1"><ReactMarkdown remarkPlugins={[remarkGfm]}>{c.body}</ReactMarkdown></div>
      <div className="mt-1 flex items-center gap-1">
        <button onClick={() => like("comment", c.id)} className={cn("inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs hover:bg-slate-100 dark:hover:bg-slate-800", c.liked && "text-primary")}><ThumbsUp className="h-3.5 w-3.5" />{c.likes}</button>
        {!locked && <button onClick={() => { if (gate()) setReplyTo(c.id); }} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs hover:bg-slate-100 dark:hover:bg-slate-800"><Reply className="h-3.5 w-3.5" />Reply</button>}
        {isQuestion && canAccept && !c.isAccepted && depth === 0 && <button onClick={() => accept(c.id)} className="rounded-md px-2 py-1 text-xs text-emerald-700 hover:bg-emerald-50">Mark as accepted</button>}
        {canModerate && <button onClick={() => remove(c.id)} className="rounded-md px-2 py-1 text-xs text-red-600 hover:bg-red-50" aria-label="Delete comment"><Trash2 className="h-3.5 w-3.5" /></button>}
      </div>
      {children(c.id).map((k) => <Comment key={k.id} c={k} depth={depth + 1} />)}
    </div>
  );

  return (
    <div className="mt-4">
      <div className="flex items-center gap-2">
        <Button variant={liked ? "primary" : "outline"} size="sm" onClick={() => like("post", postId)}><ThumbsUp className="h-4 w-4" />{likes}</Button>
        <span className="text-sm muted">{comments.length} comment{comments.length === 1 ? "" : "s"}</span>
        {canModerate && <Button variant="ghost" size="sm" className="ml-auto text-red-600" onClick={deletePost}><Trash2 className="h-4 w-4" />Delete post</Button>}
      </div>
      <div className="card mt-4 px-5 divide-y divide-[var(--line)]">{roots.length ? roots.map((c) => <Comment key={c.id} c={c} depth={0} />) : <p className="py-6 text-sm muted text-center">No comments yet.</p>}</div>
      {locked ? <Alert tone="amber" className="mt-4">This discussion is locked.</Alert> : (
        <div className="card mt-4 p-4">
          {replyTo && <p className="text-xs muted mb-2">Replying to a comment · <button className="text-primary" onClick={() => setReplyTo(null)}>cancel</button></p>}
          <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder={loggedIn ? "Write a helpful answer… (Markdown supported)" : "Log in to comment"} rows={4} />
          {post.error && <p className="text-xs text-red-600 mt-2">{post.error}</p>}
          <div className="mt-3 flex justify-end"><Button onClick={submit} loading={post.loading} disabled={body.trim().length < 2}>Post comment</Button></div>
        </div>
      )}
    </div>
  );
}
