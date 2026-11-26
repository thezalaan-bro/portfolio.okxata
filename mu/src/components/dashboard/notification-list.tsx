"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";
import { Button, EmptyState } from "@/components/ui";
import { apiFetch } from "@/hooks/use-api";
import { cn, timeAgo } from "@/lib/utils";
type N = { id: string; title: string; body: string | null; link: string | null; isRead: boolean; createdAt: string; type: string };
export function NotificationList({ items }: { items: N[] }) {
  const router = useRouter();
  const markAll = async () => { await apiFetch("/api/notifications", { method: "PATCH", json: {} }); router.refresh(); };
  const markOne = async (id: string) => { await apiFetch("/api/notifications", { method: "PATCH", json: { id } }); router.refresh(); };
  if (!items.length) return <EmptyState icon={Bell} title="You're all caught up" description="Approvals, replies and announcements will appear here." />;
  return (
    <div>
      <div className="flex justify-end mb-3"><Button variant="outline" size="sm" onClick={markAll}><CheckCheck className="h-4 w-4" />Mark all as read</Button></div>
      <div className="card divide-y divide-[var(--line)]">
        {items.map((n) => (
          <div key={n.id} className={cn("flex items-start gap-3 p-4", !n.isRead && "bg-primary-light/50 dark:bg-primary/10")} onClick={() => !n.isRead && markOne(n.id)}>
            <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.isRead ? "bg-transparent" : "bg-primary")} />
            <div className="min-w-0 flex-1"><p className="text-sm font-medium">{n.link ? <Link href={n.link} className="hover:text-primary">{n.title}</Link> : n.title}</p>{n.body && <p className="text-sm muted mt-0.5">{n.body}</p>}<p className="text-xs muted mt-1">{timeAgo(n.createdAt)}</p></div>
          </div>
        ))}
      </div>
    </div>
  );
}
