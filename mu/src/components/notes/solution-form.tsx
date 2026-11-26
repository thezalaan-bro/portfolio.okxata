"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Field, Input, Textarea } from "@/components/ui";
import { apiFetch, useMutation } from "@/hooks/use-api";

export function SolutionForm({ pastQuestionId }: { pastQuestionId: string }) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const router = useRouter();
  const m = useMutation(async (fd: FormData) => apiFetch("/api/solutions", { method: "POST", body: fd }));
  if (done) return <Alert tone="green" className="mt-4" title="Solution submitted">Thanks! A moderator will review it before it appears publicly.</Alert>;
  if (!open) return <Button variant="outline" className="mt-4" onClick={() => setOpen(true)}>Contribute a solution</Button>;
  return (
    <form className="card p-5 mt-4 space-y-4" onSubmit={async (e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); fd.set("pastQuestionId", pastQuestionId); const r = await m.run(fd); if (r) { setDone(true); router.refresh(); } }}>
      <h3 className="font-semibold">Submit a solution</h3>
      {m.error && <Alert tone="red">{m.error}</Alert>}
      <Field label="Title" htmlFor="s-title"><Input id="s-title" name="title" required minLength={5} placeholder="e.g. Full solution — Q1 to Q8" /></Field>
      <Field label="Solution (Markdown supported)" htmlFor="s-body" hint="Optional if you attach a PDF"><Textarea id="s-body" name="contentMarkdown" rows={8} /></Field>
      <Field label="Attach PDF (optional)" htmlFor="s-file"><Input id="s-file" name="file" type="file" accept="application/pdf" /></Field>
      <p className="text-xs muted">By submitting you confirm this is your own work or you have the right to share it. It will be labelled as <strong>student-contributed</strong>.</p>
      <div className="flex gap-2"><Button type="submit" loading={m.loading}>Submit for review</Button><Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button></div>
    </form>
  );
}
