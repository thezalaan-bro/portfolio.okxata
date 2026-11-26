import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutDashboard, Bookmark, Upload, User, Bell, PlayCircle, Bot, FolderClock } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { getCurrentUser } from "@/lib/auth/session";
import { DashboardNav } from "@/components/dashboard/nav";

const items = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/bookmarks", label: "Bookmarks", icon: Bookmark },
  { href: "/dashboard/courses", label: "My courses", icon: PlayCircle },
  { href: "/dashboard/contribute", label: "Contribute", icon: Upload },
  { href: "/dashboard/submissions", label: "My uploads", icon: FolderClock },
  { href: "/dashboard/ai-history", label: "AI history", icon: Bot },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/profile", label: "Profile", icon: User },
];
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");
  return (
    <SiteShell>
      <div className="container-x py-8 grid gap-6 lg:grid-cols-5">
        <aside className="lg:col-span-1"><DashboardNav items={items.map(({ href, label }) => ({ href, label }))} /></aside>
        <div className="lg:col-span-4 min-w-0">{children}</div>
      </div>
      <span className="hidden"><Link href="/">home</Link></span>
    </SiteShell>
  );
}
