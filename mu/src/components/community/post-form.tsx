"use client";
import { useRouter } from "next/navigation";
import { Alert, Button, Field, Input, Select, Textarea } from "@/components/ui";
import { apiFetch, useMutation } from "@/hooks/use-api";
export function PostForm({ categories }: { categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const m = useMutation(async (fd: FormData) => apiFetch<{ id: string }>("/api/forum/posts", { method: "POST", json: { title: fd.get("title"), body: fd.get("body"), categoryId: fd.get("categoryId"), isQuestion: fd.get("isQuestion") === "on" } }));
  return (
    <form className="card p-6 space-y-4" onSubmit={async (e) => { e.preventDefault(); const r = await m.run(new FormData(e.currentTarget)); if (r) router.push(`/community/${r.id}`); }}>
      {m.error && <Alert tone="red">{m.error}</Alert>}
      <Field label="Title" htmlFor="title"><Input id="title" name="title" required minLength={8} maxLength={160} placeholder="Be specific — e.g. How to derive the bending moment equation for a cantilever?" /></Field>
      <Field label="Category" htmlFor="categoryId"><Select id="categoryId" name="categoryId" required>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
      <Field label="Details" htmlFor="body" hint="Markdown is supported. Minimum 20 characters."><Textarea id="body" name="body" rows={8} required minLength={20} /></Field>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isQuestion" defaultChecked className="h-4 w-4 rounded border-[var(--line)]" />This is a question (answers can be marked as accepted)</label>
      <Button type="submit" loading={m.loading}>Publish post</Button>
    </form>
  );
}
