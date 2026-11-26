"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Field, Input, Select, Textarea } from "@/components/ui";
import { apiFetch, useMutation } from "@/hooks/use-api";
import { useToast } from "@/components/ui/toast";
type Opt = { id: string; name: string };
type Program = { id: string; name: string; syllabusVersion: string; semesters: { id: string; name: string; subjects: { id: string; name: string; code: string | null }[] }[] };
export function AdminUploadForm({ universities, branches, categories }: { universities: Opt[]; branches: Opt[]; categories: Opt[] }) {
  const router = useRouter(); const toast = useToast();
  const [kind, setKind] = useState<"resource" | "past_question">("resource");
  const [u, setU] = useState(""); const [b, setB] = useState(""); const [programs, setPrograms] = useState<Program[]>([]); const [p, setP] = useState(""); const [s, setS] = useState("");
  useEffect(() => { if (!u || !b) return setPrograms([]); apiFetch<{ programs: Program[] }>(`/api/academic/semesters?universityId=${u}&branchId=${b}`).then((r) => { setPrograms(r.programs); setP(r.programs[0]?.id ?? ""); }); }, [u, b]);
  const prog = programs.find((x) => x.id === p); const sem = prog?.semesters.find((x) => x.id === s);
  const m = useMutation(async (fd: FormData) => apiFetch("/api/admin/resources", { method: "POST", body: fd }));
  return (
    <form className="card p-5 space-y-4" onSubmit={async (e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); fd.set("kind", kind); const r = await m.run(fd); if (r) { toast.push("Published", "success"); (e.target as HTMLFormElement).reset(); router.refresh(); } }}>
      <h2 className="font-semibold">Direct upload (published immediately)</h2>
      {m.error && <Alert tone="red">{m.error}</Alert>}
      <div className="flex gap-2">{(["resource", "past_question"] as const).map((k) => <button type="button" key={k} onClick={() => setKind(k)} className={`rounded-lg border px-3 py-1.5 text-sm ${kind === k ? "bg-primary text-white border-primary" : "border-[var(--line)]"}`}>{k === "resource" ? "Resource" : "Past question"}</button>)}</div>
      <Field label="Title" htmlFor="a-title"><Input id="a-title" name="title" required /></Field>
      <div className="grid gap-3 sm:grid-cols-3">
        <Select name="universityId" value={u} onChange={(e) => setU(e.target.value)} aria-label="University"><option value="">University</option>{universities.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select>
        <Select name="branchId" value={b} onChange={(e) => setB(e.target.value)} aria-label="Branch"><option value="">Branch</option>{branches.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select>
        <Select name="programId" value={p} onChange={(e) => { setP(e.target.value); setS(""); }} aria-label="Program"><option value="">Program</option>{programs.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.syllabusVersion})</option>)}</Select>
        <Select name="semesterId" value={s} onChange={(e) => setS(e.target.value)} aria-label="Semester"><option value="">Semester</option>{prog?.semesters.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select>
        <Select name="subjectId" aria-label="Subject"><option value="">Subject</option>{sem?.subjects.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select>
        {kind === "resource" ? <Select name="categoryId" aria-label="Category"><option value="">Category</option>{categories.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select> : <><Input name="examYear" type="number" placeholder="Exam year" defaultValue={new Date().getFullYear()} required /><Select name="examType" defaultValue="regular" aria-label="Exam type"><option value="regular">Regular</option><option value="back">Back</option><option value="internal">Internal</option><option value="model">Model</option><option value="practice">Practice</option></Select></>}
      </div>
      {kind === "resource" && <Textarea name="description" placeholder="Description" rows={2} />}
      <div className="flex flex-wrap items-center gap-4"><Input name="file" type="file" required accept=".pdf,.png,.jpg,.jpeg,.docx,.pptx" className="max-w-sm" aria-label="File" />{kind === "resource" && <label className="text-sm flex items-center gap-2"><input type="checkbox" name="isFeatured" />Feature on homepage</label>}</div>
      <Button type="submit" loading={m.loading}>Upload & publish</Button>
    </form>
  );
}
