"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
export function DashboardNav({ items, title }: { items: { href: string; label: string }[]; title?: string }) {
  const p = usePathname();
  return (
    <nav className="card p-2 flex lg:flex-col gap-1 overflow-x-auto" aria-label={title ?? "Dashboard"}>
      {title && <p className="hidden lg:block px-3 py-2 text-xs font-semibold uppercase tracking-wide muted">{title}</p>}
      {items.map((i) => { const active = i.href === p || (i.href !== "/dashboard" && i.href !== "/admin" && p.startsWith(i.href)); return <Link key={i.href} href={i.href} className={cn("shrink-0 rounded-md px-3 py-2 text-sm font-medium", active ? "bg-primary-light text-primary dark:bg-primary/15" : "hover:bg-slate-100 dark:hover:bg-slate-800")}>{i.label}</Link>; })}
    </nav>
  );
}
