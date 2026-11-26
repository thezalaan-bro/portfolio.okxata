import { redirect } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { PostForm } from "@/components/community/post-form";
import { listForumCategories } from "@/lib/services/forum";
import { getCurrentUser } from "@/lib/auth/session";
export const metadata = { title: "New post" };
export default async function NewPostPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/community/new");
  const cats = await listForumCategories();
  return <div className="container-x py-10 max-w-2xl"><PageHeader title="Create a post" description="Ask a question or start a discussion." /><PostForm categories={cats.map((c) => ({ id: c.id, name: c.name }))} /></div>;
}
