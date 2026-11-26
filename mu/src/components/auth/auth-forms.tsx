"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { Alert, Button, Field, Input, Select } from "@/components/ui";
import { apiFetch, useMutation } from "@/hooks/use-api";

type Opt = { id: string; name: string };

export function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp.get("next") ?? "/dashboard";
  const m = useMutation(async (fd: FormData) => apiFetch<{ role: string }>("/api/auth/login", { method: "POST", json: Object.fromEntries(fd) }));
  return (
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const r = await m.run(new FormData(e.currentTarget)); if (r) { router.push(next); router.refresh(); } }}>
      {m.error && <Alert tone="red">{m.error}</Alert>}
      <Field label="Email" htmlFor="email"><Input id="email" name="email" type="email" autoComplete="email" required /></Field>
      <Field label="Password" htmlFor="password"><Input id="password" name="password" type="password" autoComplete="current-password" required /></Field>
      <div className="flex justify-end -mt-2"><Link href="/forgot-password" className="text-xs text-primary hover:underline">Forgot password?</Link></div>
      <Button type="submit" className="w-full" loading={m.loading}>Log in</Button>
      <p className="text-center text-sm muted">New here? <Link href="/register" className="text-primary font-medium hover:underline">Create an account</Link></p>
    </form>
  );
}

export function RegisterForm({ universities, branches }: { universities: Opt[]; branches: Opt[] }) {
  const router = useRouter();
  const m = useMutation(async (fd: FormData) => apiFetch("/api/auth/register", { method: "POST", json: Object.fromEntries(fd) }));
  return (
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const r = await m.run(new FormData(e.currentTarget)); if (r) { router.push("/dashboard"); router.refresh(); } }}>
      {m.error && <Alert tone="red">{m.error}</Alert>}
      <Field label="Full name" htmlFor="displayName"><Input id="displayName" name="displayName" required minLength={2} /></Field>
      <Field label="Email" htmlFor="email"><Input id="email" name="email" type="email" autoComplete="email" required /></Field>
      <Field label="Password" htmlFor="password" hint="At least 8 characters"><Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="University" htmlFor="universityId"><Select id="universityId" name="universityId" defaultValue=""><option value="">Select later</option>{universities.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</Select></Field>
        <Field label="Branch" htmlFor="branchId"><Select id="branchId" name="branchId" defaultValue=""><option value="">Select later</option>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></Field>
      </div>
      <Field label="Current semester" htmlFor="semesterNumber"><Select id="semesterNumber" name="semesterNumber" defaultValue="">{["", 1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n === "" ? "Select later" : `Semester ${n}`}</option>)}</Select></Field>
      <Button type="submit" className="w-full" loading={m.loading}>Create account</Button>
      <p className="text-center text-sm muted">Already registered? <Link href="/login" className="text-primary font-medium hover:underline">Log in</Link></p>
    </form>
  );
}

export function ForgotForm() {
  const [done, setDone] = useState<{ emailConfigured: boolean } | null>(null);
  const m = useMutation(async (fd: FormData) => apiFetch<{ emailConfigured: boolean }>("/api/auth/forgot-password", { method: "POST", json: Object.fromEntries(fd) }));
  if (done)
    return (
      <Alert tone={done.emailConfigured ? "green" : "amber"} title={done.emailConfigured ? "Check your inbox" : "Email delivery not configured"}>
        {done.emailConfigured ? "If an account exists for that email, a reset link has been sent." : "A reset token was generated, but this deployment has no email provider configured yet. Please contact an administrator to complete the reset, or ask them to configure EMAIL_WEBHOOK_URL."}
      </Alert>
    );
  return (
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const r = await m.run(new FormData(e.currentTarget)); if (r) setDone(r); }}>
      {m.error && <Alert tone="red">{m.error}</Alert>}
      <Field label="Email" htmlFor="email"><Input id="email" name="email" type="email" required /></Field>
      <Button type="submit" className="w-full" loading={m.loading}>Send reset link</Button>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  const m = useMutation(async (fd: FormData) => apiFetch("/api/auth/reset-password", { method: "POST", json: { token, password: fd.get("password") } }));
  return (
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const r = await m.run(new FormData(e.currentTarget)); if (r) router.push("/login"); }}>
      {m.error && <Alert tone="red">{m.error}</Alert>}
      <Field label="New password" htmlFor="password"><Input id="password" name="password" type="password" minLength={8} required /></Field>
      <Button type="submit" className="w-full" loading={m.loading}>Update password</Button>
    </form>
  );
}
