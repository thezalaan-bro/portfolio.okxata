import { TutorChat } from "@/components/ai/tutor-chat";
import { getCurrentUser } from "@/lib/auth/session";
import { aiConfig } from "@/lib/ai/provider";
export const metadata = { title: "AI Tutor", description: "AI-powered engineering study assistant." };
export default async function AiTutorPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  const cfg = aiConfig();
  return (
    <div className="container-x py-6">
      <TutorChat loggedIn={Boolean(user)} initialContext={{ university: sp.university, branch: sp.branch, semester: sp.semester, subject: sp.subject }} status={{ configured: cfg.configured, provider: cfg.providerLabel, model: cfg.configured ? cfg.model : null }} />
    </div>
  );
}
