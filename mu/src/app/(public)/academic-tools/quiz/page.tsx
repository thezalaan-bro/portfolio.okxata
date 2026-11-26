import { PageHeader } from "@/components/ui";
import { QuizGenerator } from "@/components/ai/quiz-generator";
import { getCurrentUser } from "@/lib/auth/session";
import { aiConfig } from "@/lib/ai/provider";
export const metadata = { title: "AI Quiz Generator" };
export default async function Page({ searchParams }: { searchParams: Promise<{ subject?: string; topic?: string }> }) {
  const sp = await searchParams; const user = await getCurrentUser();
  return <div className="container-x py-10"><PageHeader eyebrow="AI tools" title="Quiz & MCQ Generator" description="Generate practice tests by subject, chapter and difficulty — or from your own notes. All questions are clearly marked AI-generated." /><QuizGenerator loggedIn={Boolean(user)} configured={aiConfig().configured} initial={sp} /></div>;
}
