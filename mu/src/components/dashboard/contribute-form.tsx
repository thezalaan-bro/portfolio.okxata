"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Field, Input, Select, Textarea } from "@/components/ui";
import { apiFetch, useMutation } from "@/hooks/use-api";

type Opt = { id: string; name: string };
type Program = { id: string; name: string; syllabusVersion: string; semesters: { id: string; number: number; name: string; subjects: { id: string; name: string; code: string | null }[] }[] };

export function ContributeForm({ kind: initialKind, universities, branches, categories, defaults }: { kind: "resource" | "past_question"; universities: Opt[]; branches: Opt[]; categories: Opt[]; defaults: { universityId: string; branchId: string } }) {
  const router = useRouter();
  const [kind, setKind] = useState(initialKind);
  const [universityId, setU] = useState(defaults.universityId);
  const [branchId, setB] = useState(defaults.branchId);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [programId, setP] = useState("");
  const [semesterId, setS] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => { if (!universityId || !branchId) { setPrograms([]); return; } apiFetch<{ programs: Program[] }>(`/api/academic/semesters?universityId=${universityId}&branchId=${branchId}`).then((r) => { setPrograms(r.programs); setP(r.programs[0]?.id ?? ""); setS(""); }).catch(() => setPrograms([])); }, [universityId, branchId]);
  const program = programs.find((p) => p.id === programId);
  const semester = program?.semesters.find((s) => s.id === semesterId);
  const m = useMutation(async (fd: FormData) => apiFetch<{ id: string }>("/api/submissions", { method: "POST", body: fd }));
  if (done) return <Alert tone="green" title="Submitted for review">Thank you! A moderator will review your upload. You'll receive a notification when it is approved or if changes are needed. <button className="underline" onClick={() => router.push("/dashboard/submissions")}>View my uploads</button>.</Alert>;
  return (
    <form className="card p-6 space-y-5" onSubmit={async (e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); fd.set("kind", kind); const r = await m.run(fd); if (r) { setDone(true); router.refresh(); } }}>
      {m.error && <Alert tone="red">{m.error}</Alert>}
      <div className="flex gap-2">{(["resource", "past_question"] as const).map((k) => <button type="button" key={k} onClick={() => setKind(k)} className={`rounded-lg border px-4 py-2 text-sm font-medium ${kind === k ? "bg-primary text-white border-primary" : "border-[var(--line)]"}`}>{k === "resource" ? "Notes / material" : "Past question paper"}</button>)}</div>
      <Field label="Title" htmlFor="title"><Input id="title" name="title" required minLength={5} maxLength={140} placeholder={kind === "resource" ? "e.g. Fluid Mechanics — Unit 3 handwritten notes" : "e.g. Engineering Mathematics I — Regular 2023"} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="University" htmlFor="universityId"><Select id="universityId" name="universityId" required value={universityId} onChange={(e) => setU(e.target.value)}><option value="">Select</option>{universities.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</Select></Field>
        <Field label="Engineering branch" htmlFor="branchId"><Select id="branchId" name="branchId" required value={branchId} onChange={(e) => setB(e.target.value)}><option value="">Select</option>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></Field>
        <Field label="Program / syllabus" htmlFor="programId" hint={universityId && branchId && !programs.length ? "No program configured for this combination yet — you can still submit." : undefined}><Select id="programId" name="programId" value={programId} onChange={(e) => { setP(e.target.value); setS(""); }}><option value="">—</option>{programs.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.syllabusVersion})</option>)}</Select></Field>
        <Field label="Semester" htmlFor="semesterId"><Select id="semesterId" name="semesterId" value={semesterId} onChange={(e) => setS(e.target.value)} disabled={!program}><option value="">—</option>{program?.semesters.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></Field>
        <Field label="Subject" htmlFor="subjectId"><Select id="subjectId" name="subjectId" disabled={!semester}><option value="">—</option>{semester?.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}{s.code ? ` (${s.code})` : ""}</option>)}</Select></Field>
        {kind === "resource" ? <Field label="Resource category" htmlFor="categoryId"><Select id="categoryId" name="categoryId"><option value="">—</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field> : (
          <><Field label="Examination year" htmlFor="examYear"><Input id="examYear" name="examYear" type="number" min={2000} max={2100} required defaultValue={new Date().getFullYear()} /></Field><Field label="Examination type" htmlFor="examType"><Select id="examType" name="examType" defaultValue="regular"><option value="regular">Regular</option><option value="back">Back</option><option value="internal">Internal assessment</option><option value="model">Model question</option><option value="practice">Practice</option></Select></Field></>
        )}
      </div>
      {kind === "resource" && <><Field label="Description" htmlFor="description"><Textarea id="description" name="description" rows={3} maxLength={2000} /></Field><Field label="Tags" htmlFor="tags" hint="Comma-separated"><Input id="tags" name="tags" placeholder="unit-3, bernoulli, handwritten" /></Field></>}
      <Field label="File" htmlFor="file" hint="PDF, PNG, JPG, DOCX or PPTX · max 25 MB"><Input id="file" name="file" type="file" required accept=".pdf,.png,.jpg,.jpeg,.docx,.pptx,application/pdf,image/png,image/jpeg" /></Field>
      <Field label="Source / ownership declaration" htmlFor="sourceDeclaration" hint="Who created this? e.g. 'My own handwritten notes', 'Class notes shared by lecturer X with permission'."><Textarea id="sourceDeclaration" name="sourceDeclaration" rows={2} required minLength={10} maxLength={500} /></Field>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="copyrightConfirmed" required className="mt-1 h-4 w-4" /><span>I confirm I have the right to share this file, it does not infringe copyright, and I accept that it will be reviewed and may be rejected or removed by moderators.</span></label>
      <Button type="submit" loading={m.loading}>Submit for review</Button>
    </form>
  );
}
