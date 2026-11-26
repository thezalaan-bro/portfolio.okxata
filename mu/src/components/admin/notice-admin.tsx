"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import { Alert, Button, Field, Input, Select, Textarea, Badge, DemoBadge } from "@/components/ui";
import { apiFetch, useMutation } from "@/hooks/use-api";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/utils";
type N = { id: string; title: string; slug: string; category: string; priority: string; isPublished: boolean; isDemo: boolean; publishedAt: string; uni: string | null; sourceUrl: string | null };
export function NoticeAdmin({ notices, universities }: { notices: N[]; universities: { id: string; name: string }[] }) {
  const router = useRouter(); const toast = useToast();
  const m = useMutation(async (fd: FormData) => apiFetch("/api/admin/notices", { method: "POST", body: fd }));
  const toggle = async (n: N) => { await apiFetch("/api/admin/notices", { method: "PATCH", json: { id: n.id, isPublished: !n.isPublished } }); router.refresh(); };
  const del = async (n: N) => { if (!confirm("Delete notice?")) return; await apiFetch("/api/admin/notices", { method: "DELETE", json: { id: n.id } }); router.refresh(); };
  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <form className="card p-5 space-y-3 lg:col-span-2 h-fit" onSubmit={async (e) => { e.preventDefault(); const r = await m.run(new FormData(e.currentTarget)); if (r) { toast.push("Notice saved", "success"); (e.target as HTMLFormElement).reset(); router.refresh(); } }}>
        <h2 className="font-semibold">New notice</h2>
        {m.error && <Alert tone="red">{m.error}</Alert>}
        <Alert tone="amber">Only publish notices from official university channels and always include the source URL.</Alert>
        <Field label="Title" htmlFor="n-title"><Input id="n-title" name="title" required /></Field>
        <Field label="Description" htmlFor="n-desc"><Textarea id="n-desc" name="description" rows={4} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="University" htmlFor="n-uni"><Select id="n-uni" name="universityId"><option value="">All / general</option>{universities.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</Select></Field>
          <Field label="Category" htmlFor="n-cat"><Select id="n-cat" name="category" defaultValue="general">{["exam", "routine", "result", "admission", "calendar", "registration", "scholarship", "general"].map((c) => <option key={c} value={c}>{c}</option>)}</Select></Field>
          <Field label="Priority" htmlFor="n-pr"><Select id="n-pr" name="priority" defaultValue="normal">{["low", "normal", "high", "urgent"].map((c) => <option key={c} value={c}>{c}</option>)}</Select></Field>
          <Field label="Source URL" htmlFor="n-src"><Input id="n-src" name="sourceUrl" type="url" placeholder="https://…" /></Field>
          <Field label="Publication date" htmlFor="n-pub"><Input id="n-pub" name="publishedAt" type="date" /></Field>
          <Field label="Expiry date" htmlFor="n-exp"><Input id="n-exp" name="expiresAt" type="date" /></Field>
        </div>
        <Field label="Attachment (PDF/image)" htmlFor="n-att"><Input id="n-att" name="attachment" type="file" accept=".pdf,.png,.jpg,.jpeg" /></Field>
        <label className="text-sm flex items-center gap-2"><input type="checkbox" name="isPublished" />Publish immediately (high/urgent notices notify students)</label>
        <Button type="submit" loading={m.loading}>Save notice</Button>
      </form>
      <div className="card lg:col-span-3 divide-y divide-[var(--line)] h-fit">
        {notices.map((n) => <div key={n.id} className="p-4 flex items-start justify-between gap-3"><div className="min-w-0"><Link href={`/notices/${n.slug}`} className="font-medium text-sm hover:text-primary line-clamp-1">{n.title}</Link><p className="text-xs muted mt-0.5">{n.uni ?? "General"} · {n.category} · {n.priority} · {formatDate(n.publishedAt)}</p><div className="flex gap-1 mt-1">{n.isPublished ? <Badge tone="green">Published</Badge> : <Badge>Draft</Badge>}{n.isDemo && <DemoBadge />}{!n.sourceUrl && <Badge tone="amber">No source</Badge>}</div></div><div className="flex gap-1 shrink-0"><Button size="icon" variant="ghost" onClick={() => toggle(n)} aria-label="Toggle publish">{n.isPublished ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}</Button><Button size="icon" variant="ghost" className="text-red-600" onClick={() => del(n)} aria-label="Delete"><Trash2 className="h-4 w-4" /></Button></div></div>)}
        {!notices.length && <p className="p-6 text-sm muted text-center">No notices yet.</p>}
      </div>
    </div>
  );
}
