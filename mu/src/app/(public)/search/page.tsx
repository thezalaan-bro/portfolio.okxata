import { Suspense } from "react";
import { SearchClient } from "@/components/layout/search-client";
import { PageHeader } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/db";
import { searchHistory } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
export const metadata = { title: "Search" };
export default async function SearchPage() {
  const user = await getCurrentUser();
  const history = user ? await db.selectDistinctOn([searchHistory.query], { q: searchHistory.query, at: searchHistory.createdAt }).from(searchHistory).where(eq(searchHistory.userId, user.id)).orderBy(searchHistory.query, desc(searchHistory.createdAt)).limit(8) : [];
  return (
    <div className="container-x py-10">
      <PageHeader eyebrow="Global search" title="Search everything" description="Notes, subjects, past questions, courses, notices and community posts." />
      <Suspense><SearchClient history={history.map((h) => h.q)} /></Suspense>
    </div>
  );
}
