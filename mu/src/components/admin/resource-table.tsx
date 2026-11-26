"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Star, Eye, EyeOff, Trash2 } from "lucide-react";
import { Button, Input, StatusBadge, Badge, DemoBadge } from "@/components/ui";
import { apiFetch } from "@/hooks/use-api";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/utils";
export type Row = { kind: "resource" | "past_question"; id: string; title: string; href: string; status: string; isPublished: boolean; isFeatured: boolean; isDemo: boolean; meta: string; uploader: string; at: string; downloads: number };
export function ResourceTable({ rows }: { rows: Row[] }) {
  const router = useRouter(); const toast = useToast();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Set<string>>(new Set());
  const list = rows.filter((r) => r.title.toLowerCase().includes(q.toLowerCase()) || r.meta.toLowerCase().includes(q.toLowerCase()));
  const patch = async (r: Row, body: Record<string, unknown>) => { try { await apiFetch("/api/admin/resources", { method: "PATCH", json: { kind: r.kind, id: r.id, ...body } }); router.refresh(); } catch (e) { toast.push(e instanceof Error ? e.message : "Failed", "error"); } };
  const del = async (r: Row) => { if (!confirm(`Delete "${r.title}"?`)) return; await apiFetch("/api/admin/resources", { method: "DELETE", json: { kind: r.kind, id: r.id } }); router.refresh(); };
  const bulk = async (isPublished: boolean) => { for (const r of rows.filter((x) => sel.has(x.id))) await apiFetch("/api/admin/resources", { method: "PATCH", json: { kind: r.kind, id: r.id, isPublished } }); setSel(new Set()); router.refresh(); toast.push("Updated", "success"); };
  return (
    <div className="card overflow-hidden">
      <div className="p-3 flex flex-wrap gap-2 items-center border-b border-[var(--line)]"><Input placeholder="Filter…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" aria-label="Filter" />{sel.size > 0 && <><span className="text-sm muted">{sel.size} selected</span><Button size="sm" variant="outline" onClick={() => bulk(true)}>Publish</Button><Button size="sm" variant="outline" onClick={() => bulk(false)}>Unpublish</Button></>}</div>
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase muted text-left"><tr><th className="p-3 w-8"><input type="checkbox" aria-label="Select all" onChange={(e) => setSel(e.target.checked ? new Set(list.map((r) => r.id)) : new Set())} /></th><th className="p-3">Title</th><th className="p-3">Status</th><th className="p-3">Uploader</th><th className="p-3">Downloads</th><th className="p-3">Date</th><th className="p-3 text-right">Actions</th></tr></thead>
        <tbody>{list.map((r) => <tr key={r.id} className="border-t border-[var(--line)]">
          <td className="p-3"><input type="checkbox" checked={sel.has(r.id)} onChange={(e) => { const n = new Set(sel); if (e.target.checked) n.add(r.id); else n.delete(r.id); setSel(n); }} aria-label="Select" /></td>
          <td className="p-3 max-w-xs"><Link href={r.href} className="font-medium hover:text-primary line-clamp-1">{r.title}</Link><p className="text-xs muted line-clamp-1">{r.meta}</p><div className="flex gap-1 mt-1"><Badge>{r.kind.replace("_", " ")}</Badge>{r.isDemo && <DemoBadge />}{r.isFeatured && <Badge tone="amber">Featured</Badge>}</div></td>
          <td className="p-3"><StatusBadge status={r.status} />{!r.isPublished && r.status === "approved" && <p className="text-[10px] muted">unpublished</p>}</td><td className="p-3 whitespace-nowrap">{r.uploader}</td><td className="p-3">{r.downloads}</td><td className="p-3 whitespace-nowrap">{formatDate(r.at)}</td>
          <td className="p-3"><div className="flex justify-end gap-1">{r.kind === "resource" && <Button size="icon" variant="ghost" aria-label="Toggle featured" onClick={() => patch(r, { isFeatured: !r.isFeatured })}><Star className={`h-4 w-4 ${r.isFeatured ? "fill-amber-400 text-amber-400" : ""}`} /></Button>}<Button size="icon" variant="ghost" aria-label={r.isPublished ? "Unpublish" : "Publish"} onClick={() => patch(r, { isPublished: !r.isPublished })}>{r.isPublished ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}</Button><Button size="icon" variant="ghost" aria-label="Delete" className="text-red-600" onClick={() => del(r)}><Trash2 className="h-4 w-4" /></Button></div></td>
        </tr>)}{!list.length && <tr><td colSpan={7} className="p-6 text-center muted">No items.</td></tr>}</tbody></table></div>
    </div>
  );
}
