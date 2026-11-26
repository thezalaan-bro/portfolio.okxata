"use client";
import { useRouter } from "next/navigation";
import { Alert, Button, Field, Input, Select, Textarea } from "@/components/ui";
import { apiFetch, useMutation } from "@/hooks/use-api";
import { useToast } from "@/components/ui/toast";
type Opt = { id: string; name: string };
export function ProfileForm({ user, universities, branches }: { user: { displayName: string; bio: string; universityId: string; branchId: string; semesterNumber: number | ""; email: string; avatarUrl: string | null }; universities: Opt[]; branches: Opt[] }) {
  const router = useRouter(); const toast = useToast();
  const m = useMutation(async (fd: FormData) => apiFetch("/api/profile", { method: "PATCH", json: { displayName: fd.get("displayName"), bio: fd.get("bio"), universityId: fd.get("universityId"), branchId: fd.get("branchId"), semesterNumber: fd.get("semesterNumber") ? Number(fd.get("semesterNumber")) : null } }));
  const av = useMutation(async (fd: FormData) => apiFetch("/api/profile", { method: "PATCH", body: fd }));
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form className="card p-6 space-y-4 lg:col-span-2" onSubmit={async (e) => { e.preventDefault(); const r = await m.run(new FormData(e.currentTarget)); if (r) { toast.push("Profile updated", "success"); router.refresh(); } }}>
        {m.error && <Alert tone="red">{m.error}</Alert>}
        <Field label="Display name" htmlFor="displayName"><Input id="displayName" name="displayName" defaultValue={user.displayName} required minLength={2} /></Field>
        <Field label="Email" htmlFor="email"><Input id="email" value={user.email} disabled /></Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="University" htmlFor="universityId"><Select id="universityId" name="universityId" defaultValue={user.universityId}><option value="">—</option>{universities.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</Select></Field>
          <Field label="Branch" htmlFor="branchId"><Select id="branchId" name="branchId" defaultValue={user.branchId}><option value="">—</option>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></Field>
          <Field label="Semester" htmlFor="semesterNumber"><Select id="semesterNumber" name="semesterNumber" defaultValue={String(user.semesterNumber)}><option value="">—</option>{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>Semester {n}</option>)}</Select></Field>
        </div>
        <Field label="Bio" htmlFor="bio"><Textarea id="bio" name="bio" defaultValue={user.bio} maxLength={400} rows={3} /></Field>
        <Button type="submit" loading={m.loading}>Save changes</Button>
      </form>
      <form className="card p-6 space-y-4 h-fit" onSubmit={async (e) => { e.preventDefault(); const r = await av.run(new FormData(e.currentTarget)); if (r) { toast.push("Avatar updated", "success"); router.refresh(); } }}>
        <p className="font-semibold text-sm">Profile picture</p>
        <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-primary text-white text-2xl font-bold">{user.avatarUrl ? <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" /> : user.displayName.charAt(0)}</div>
        <Field label="Upload PNG/JPG (max 2 MB)" htmlFor="avatar"><Input id="avatar" name="avatar" type="file" accept="image/png,image/jpeg" required /></Field>
        {av.error && <Alert tone="red">{av.error}</Alert>}
        <Button type="submit" variant="outline" loading={av.loading}>Upload</Button>
      </form>
    </div>
  );
}
