"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Flag } from "lucide-react";
import { Badge, Button, EmptyState, StatusBadge } from "@/components/ui";
import { apiFetch } from "@/hooks/use-api";
import { timeAgo } from "@/lib/utils";
type R = { id: string; targetType: string; targetId: string; reason: string; status: string; reporter: string | null; createdAt: string; href: string | null };
export function ReportList({ reports }: { reports: R[] }) {
  const router = useRouter();
  const act = async (id: string, action: string) => { if (action === "remove_content" && !confirm("Remove the reported content?")) return; await apiFetch("/api/admin/reports", { method: "PATCH", json: { id, action } }); router.refresh(); };
  if (!reports.length) return <EmptyState icon={Flag} title="No reports" />;
  return <div className="card divide-y divide-[var(--line)]">{reports.map((r) => <div key={r.id} className="p-4 flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><div className="flex items-center gap-2"><Badge tone="blue">{r.targetType.replace("_", " ")}</Badge><StatusBadge status={r.status} />{r.href && <Link href={r.href} className="text-xs text-primary hover:underline">Open</Link>}</div><p className="text-sm mt-1">{r.reason}</p><p className="text-xs muted mt-1">by {r.reporter ?? "anonymous"} · {timeAgo(r.createdAt)}</p></div>{r.status === "open" && <div className="flex gap-1"><Button size="sm" variant="outline" onClick={() => act(r.id, "dismiss")}>Dismiss</Button><Button size="sm" variant="outline" onClick={() => act(r.id, "reviewed")}>Mark reviewed</Button><Button size="sm" variant="danger" onClick={() => act(r.id, "remove_content")}>Remove content</Button></div>}</div>)}</div>;
}
