"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, ExternalLink, Inbox } from "lucide-react";
import { Badge, Button, EmptyState, Textarea } from "@/components/ui";
import { apiFetch } from "@/hooks/use-api";
import { useToast } from "@/components/ui/toast";
import { timeAgo } from "@/lib/utils";
type Item = { kind: "resource" | "past_question" | "solution"; id: string; title: string; meta: string; uploader: string; declaration: string | null; fileHref: string | null; href: string; at: string };
export function ReviewQueue({ items }: { items: Item[] }) {
  const router = useRouter(); const toast = useToast();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const act = async (i: Item, action: "approve" | "reject") => {
    if (action === "reject" && !(notes[i.id] ?? "").trim() && !confirm("Reject without feedback for the student?")) return;
    setBusy(i.id);
    try { await apiFetch("/api/admin/review", { method: "POST", json: { kind: i.kind, id: i.id, action, note: notes[i.id] ?? "" } }); toast.push(action === "approve" ? "Approved and published" : "Rejected", "success"); router.refresh(); }
    catch (e) { toast.push(e instanceof Error ? e.message : "Failed", "error"); } finally { setBusy(null); }
  };
  if (!items.length) return <EmptyState icon={Inbox} title="Queue is empty" description="No pending submissions." />;
  return (
    <div className="space-y-4">
      {items.map((i) => (
        <div key={i.id} className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0"><div className="flex items-center gap-2 flex-wrap"><Badge tone="blue">{i.kind.replace("_", " ")}</Badge><Link href={i.href} className="font-semibold hover:text-primary">{i.title}</Link></div><p className="text-xs muted mt-1">{i.meta} · by {i.uploader} · {timeAgo(i.at)}</p>{i.declaration && <p className="text-xs mt-2 rounded bg-background dark:bg-slate-800/50 p-2"><span className="font-semibold">Declaration:</span> {i.declaration}</p>}</div>
            {i.fileHref && <a href={i.fileHref} target="_blank" rel="noopener noreferrer" className="text-sm text-primary inline-flex items-center gap-1 hover:underline"><ExternalLink className="h-4 w-4" />Open file</a>}
          </div>
          <Textarea className="mt-3 min-h-[60px]" placeholder="Feedback for the student (optional for approval, recommended for rejection)" value={notes[i.id] ?? ""} onChange={(e) => setNotes({ ...notes, [i.id]: e.target.value })} />
          <div className="mt-3 flex gap-2"><Button variant="success" size="sm" loading={busy === i.id} onClick={() => act(i, "approve")}><CheckCircle2 className="h-4 w-4" />Approve & publish</Button><Button variant="danger" size="sm" loading={busy === i.id} onClick={() => act(i, "reject")}><XCircle className="h-4 w-4" />Reject</Button></div>
        </div>
      ))}
    </div>
  );
}
