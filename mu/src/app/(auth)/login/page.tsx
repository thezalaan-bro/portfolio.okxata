import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/auth-forms";
import { getCurrentUser } from "@/lib/auth/session";
export const metadata = { title: "Log in" };
export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <AuthCard title="Welcome back" subtitle="Log in to access your dashboard, bookmarks and AI tools.">
      <Suspense><LoginForm /></Suspense>
    </AuthCard>
  );
}
