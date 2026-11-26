import { PageHeader } from "@/components/ui";
import { Summarizer } from "@/components/ai/summarizer";
import { getCurrentUser } from "@/lib/auth/session";
import { aiConfig } from "@/lib/ai/provider";
export const metadata = { title: "AI Notes Summarizer" };
export default async function Page({ searchParams }: { searchParams: Promise<{ mode?: string; sourceTitle?: string }> }) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  return <div className="container-x py-10"><PageHeader eyebrow="AI tools" title="Notes Summarizer" description="Paste text from your notes and get short, detailed, exam-oriented or formula-focused summaries." /><Summarizer loggedIn={Boolean(user)} configured={aiConfig().configured} initial={sp} /></div>;
}
