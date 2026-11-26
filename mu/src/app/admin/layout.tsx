import { redirect } from "next/navigation";
import { SiteShell } from "@/components/layout/site-shell";
import { getCurrentUser } from "@/lib/auth/session";
import { isAdmin } from "@/lib/permissions";
import { DashboardNav } from "@/components/dashboard/nav";
const items = [
  { href: "/admin", label: "Dashboard" }, { href: "/admin/submissions", label: "Submissions" }, { href: "/admin/resources", label: "Resources & papers" }, { href: "/admin/academic", label: "Academic structure" }, { href: "/admin/courses", label: "Courses" }, { href: "/admin/notices", label: "Notices" }, { href: "/admin/users", label: "Users" }, { href: "/admin/reports", label: "Reports" }, { href: "/admin/ai-usage", label: "AI usage" }, { href: "/admin/settings", label: "Grading & settings" }, { href: "/admin/audit", label: "Audit logs" },
];
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (!isAdmin(user.role)) redirect("/dashboard");
  return (
    <SiteShell>
      <div className="container-x py-8 grid gap-6 lg:grid-cols-6">
        <aside className="lg:col-span-1"><DashboardNav title="Admin" items={items} /></aside>
        <div className="lg:col-span-5 min-w-0">{children}</div>
      </div>
    </SiteShell>
  );
}
