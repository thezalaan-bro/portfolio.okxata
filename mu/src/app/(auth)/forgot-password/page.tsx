import { AuthCard } from "@/components/auth/auth-card";
import { ForgotForm } from "@/components/auth/auth-forms";
export const metadata = { title: "Forgot password" };
export default function Page() {
  return <AuthCard title="Reset your password" subtitle="Enter your account email."><ForgotForm /></AuthCard>;
}
