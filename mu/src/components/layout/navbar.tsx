"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X, Search, Bell, LayoutDashboard, LogOut, Shield, User as UserIcon, Home, BookOpen, FileQuestion, Bot, MessageSquare } from "lucide-react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui";

const links = [
  { href: "/universities", label: "Universities" },
  { href: "/notes", label: "Notes" },
  { href: "/past-questions", label: "Past Questions" },
  { href: "/courses", label: "Courses" },
  { href: "/ai-tutor", label: "AI Tutor" },
  { href: "/academic-tools", label: "Tools" },
  { href: "/community", label: "Community" },
];

export type NavUser = { id: string; displayName: string; role: string; avatarUrl?: string | null; unread: number } | null;

export function Navbar({ user }: { user: NavUser }) {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const isAdmin = user?.role === "admin" || user?.role === "super_admin";

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--surface)]/90 backdrop-blur supports-[backdrop-filter]:bg-[var(--surface)]/75">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={cn("rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-slate-100 dark:hover:bg-slate-800", pathname.startsWith(l.href) ? "text-primary" : "muted")}>{l.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <Link href="/search" aria-label="Search" className="inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><Search className="h-4 w-4" /></Link>
          <ThemeToggle />
          {user ? (
            <>
              <Link href="/dashboard/notifications" aria-label="Notifications" className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <Bell className="h-4 w-4" />
                {user.unread > 0 && <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500" />}
              </Link>
              <div className="relative">
                <button onClick={() => setMenu((m) => !m)} aria-haspopup="menu" aria-expanded={menu} className="ml-1 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white text-sm font-semibold">
                  {user.displayName.charAt(0).toUpperCase()}
                </button>
                {menu && (
                  <div role="menu" className="card absolute right-0 mt-2 w-56 p-1.5 shadow-lg" onMouseLeave={() => setMenu(false)}>
                    <div className="px-3 py-2 border-b border-[var(--line)] mb-1"><p className="text-sm font-semibold truncate">{user.displayName}</p><p className="text-xs muted capitalize">{user.role.replace("_", " ")}</p></div>
                    <MenuItem href="/dashboard" icon={LayoutDashboard} label="Dashboard" onClick={() => setMenu(false)} />
                    <MenuItem href="/dashboard/profile" icon={UserIcon} label="Profile" onClick={() => setMenu(false)} />
                    {isAdmin && <MenuItem href="/admin" icon={Shield} label="Admin panel" onClick={() => setMenu(false)} />}
                    <button role="menuitem" onClick={logout} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"><LogOut className="h-4 w-4" />Log out</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2 ml-1">
              <ButtonLink href="/login" variant="ghost" size="sm">Login</ButtonLink>
              <ButtonLink href="/register" size="sm">Get Started</ButtonLink>
            </div>
          )}
          <button className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" onClick={() => setOpen((o) => !o)} aria-label="Toggle navigation" aria-expanded={open}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="lg:hidden border-t border-[var(--line)] bg-[var(--surface)]">
          <nav className="container-x py-3 grid gap-1" aria-label="Mobile">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={cn("rounded-lg px-3 py-2.5 text-sm font-medium", pathname.startsWith(l.href) ? "bg-primary-light text-primary dark:bg-primary/15" : "")}>{l.label}</Link>
            ))}
            <Link href="/notices" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium">Notices</Link>
            <Link href="/nec" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium">NEC Preparation</Link>
            {!user && (
              <div className="flex gap-2 pt-2">
                <ButtonLink href="/login" variant="outline" className="flex-1">Login</ButtonLink>
                <ButtonLink href="/register" className="flex-1">Get Started</ButtonLink>
              </div>
            )}
          </nav>
        </div>
      )}
      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 border-t border-[var(--line)] bg-[var(--surface)] sm:hidden" aria-label="Quick navigation">
        {[{ href: "/", icon: Home, label: "Home" }, { href: "/notes", icon: BookOpen, label: "Notes" }, { href: "/past-questions", icon: FileQuestion, label: "Papers" }, { href: "/ai-tutor", icon: Bot, label: "AI" }, { href: "/community", icon: MessageSquare, label: "Forum" }].map((i) => (
          <Link key={i.href} href={i.href} className={cn("flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium", (i.href === "/" ? pathname === "/" : pathname.startsWith(i.href)) ? "text-primary" : "muted")}>
            <i.icon className="h-5 w-5" />{i.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
function MenuItem({ href, icon: Icon, label, onClick }: { href: string; icon: React.ComponentType<{ className?: string }>; label: string; onClick: () => void }) {
  return <Link role="menuitem" href={href} onClick={onClick} className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"><Icon className="h-4 w-4" />{label}</Link>;
}
