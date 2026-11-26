import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { notices, universities } from "@/db/schema";
import { PageHeader } from "@/components/ui";
import { NoticeAdmin } from "@/components/admin/notice-admin";
import { listUniversities } from "@/lib/services/academic";
export default async function AdminNotices() {
  const [rows, unis] = await Promise.all([db.select({ n: notices, uni: universities.shortName }).from(notices).leftJoin(universities, eq(universities.id, notices.universityId)).orderBy(desc(notices.publishedAt)).limit(200), listUniversities()]);
  return <div><PageHeader title="Notices & routines" description="Publish examination notices, routines, results and announcements with their official source." /><NoticeAdmin notices={rows.map(({ n, uni }) => ({ id: n.id, title: n.title, slug: n.slug, category: n.category, priority: n.priority, isPublished: n.isPublished, isDemo: n.isDemo, publishedAt: n.publishedAt.toISOString(), uni, sourceUrl: n.sourceUrl }))} universities={unis.map((u) => ({ id: u.id, name: u.name }))} /></div>;
}
