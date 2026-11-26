import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { necCategories, necOptions, necQuestions } from "@/db/schema";
import { PageHeader } from "@/components/ui";
import { NecTest } from "@/components/tools/nec-test";
import { getCurrentUser } from "@/lib/auth/session";
export default async function NecCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [cat] = await db.select().from(necCategories).where(eq(necCategories.slug, slug));
  if (!cat) notFound();
  const qs = await db.select().from(necQuestions).where(and(eq(necQuestions.categoryId, cat.id), eq(necQuestions.isPublished, true))).orderBy(asc(necQuestions.createdAt)).limit(40);
  const opts = qs.length ? await db.select({ id: necOptions.id, questionId: necOptions.questionId, label: necOptions.label }).from(necOptions).where(inArray(necOptions.questionId, qs.map((q) => q.id))).orderBy(asc(necOptions.sortOrder)) : [];
  const user = await getCurrentUser();
  return (
    <div className="container-x py-10">
      <nav className="text-xs muted mb-4"><Link href="/nec" className="hover:text-primary">NEC Preparation</Link> / {cat.name}</nav>
      <PageHeader eyebrow={cat.discipline} title={cat.name} description={cat.description ?? undefined} />
      <NecTest categoryId={cat.id} loggedIn={Boolean(user)} questions={qs.map((q) => ({ id: q.id, prompt: q.prompt, isOfficial: q.isOfficial, sourceNote: q.sourceNote, options: opts.filter((o) => o.questionId === q.id).map((o) => ({ id: o.id, label: o.label })) }))} />
    </div>
  );
}
