import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { RegisterForm } from "@/components/auth/auth-forms";
import { getCurrentUser } from "@/lib/auth/session";
import { listBranches, listUniversities } from "@/lib/services/academic";
export const metadata = { title: "Create account" };
export default async function RegisterPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  const [u, b] = await Promise.all([listUniversities(), listBranches()]);
  return (
    <AuthCard title="Create your account" subtitle="Free for every engineering student in Nepal.">
      <RegisterForm universities={u.map((x) => ({ id: x.id, name: x.name }))} branches={b.map((x) => ({ id: x.id, name: x.name }))} />
    </AuthCard>
  );
}
