import { AuthCard } from "@/components/auth/auth-card";
import { ResetForm } from "@/components/auth/auth-forms";
import { Alert } from "@/components/ui";
export const metadata = { title: "Set new password" };
export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <AuthCard title="Choose a new password">{token ? <ResetForm token={token} /> : <Alert tone="red">Missing reset token.</Alert>}</AuthCard>;
}
