"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge, Button, Input, Select } from "@/components/ui";
import { apiFetch } from "@/hooks/use-api";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/utils";
type U = { id: string; email: string; displayName: string; role: string; isSuspended: boolean; uni: string | null; createdAt: string; lastLoginAt: string | null; uploads: number; posts: number };
export function UserTable({ users, actorRole }: { users: U[]; actorRole: string }) {
  const router = useRouter(); const toast = useToast();
  const [q, setQ] = useState("");
  const list = users.filter((u) => `${u.email} ${u.displayName}`.toLowerCase().includes(q.toLowerCase()));
  const update = async (id: string, body: Record<string, unknown>) => { try { await apiFetch("/api/admin/users", { method: "PATCH", json: { id, ...body } }); toast.push("Updated", "success"); router.refresh(); } catch (e) { toast.push(e instanceof Error ? e.message : "Failed", "error"); } };
  return (
    <div className="card overflow-hidden">
      <div className="p-3 border-b border-[var(--line)]"><Input placeholder="Search name or email…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-sm" aria-label="Search users" /></div>
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase muted text-left"><tr><th className="p-3">User</th><th className="p-3">University</th><th className="p-3">Role</th><th className="p-3">Activity</th><th className="p-3">Joined</th><th className="p-3">Status</th></tr></thead>
        <tbody>{list.map((u) => <tr key={u.id} className="border-t border-[var(--line)]">
          <td className="p-3"><p className="font-medium">{u.displayName}</p><p className="text-xs muted">{u.email}</p></td><td className="p-3">{u.uni ?? "—"}</td>
          <td className="p-3"><Select value={u.role} onChange={(e) => update(u.id, { role: e.target.value })} className="h-8 text-xs w-36" aria-label="Role" disabled={(u.role === "admin" || u.role === "super_admin") && actorRole !== "super_admin"}><option value="student">Student</option><option value="contributor">Contributor</option>{actorRole === "super_admin" && <><option value="admin">Admin</option><option value="super_admin">Super admin</option></>}</Select></td>
          <td className="p-3 text-xs muted">{u.uploads} uploads · {u.posts} posts<br />Last login {u.lastLoginAt ? formatDate(u.lastLoginAt) : "never"}</td><td className="p-3 whitespace-nowrap">{formatDate(u.createdAt)}</td>
          <td className="p-3">{u.isSuspended ? <div className="flex items-center gap-2"><Badge tone="red">Suspended</Badge><Button size="sm" variant="outline" onClick={() => update(u.id, { isSuspended: false })}>Unsuspend</Button></div> : <Button size="sm" variant="ghost" className="text-red-600" onClick={() => { const r = prompt("Reason for suspension:"); if (r !== null) update(u.id, { isSuspended: true, suspensionReason: r }); }}>Suspend</Button>}</td>
        </tr>)}</tbody></table></div>
    </div>
  );
}
