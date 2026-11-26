"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Pencil, Plus } from "lucide-react";
import { Alert, Badge, Button, Input, Select } from "@/components/ui";
import { apiFetch, useMutation } from "@/hooks/use-api";
import { useToast } from "@/components/ui/toast";
type Subject = { id: string; name: string; code: string | null; creditHours: string | null; isElective: boolean };
type Sem = { id: string; number: number; name: string; subjects: Subject[] };
type Prog = { id: string; name: string; syllabusVersion: string; isCurrent: boolean; universityId: string; branchName: string; semesters: Sem[] };
type Opt = { id: string; name: string; isActive?: boolean; isFeatured?: boolean };
export function AcademicAdmin({ universities, branches, programs }: { universities: Opt[]; branches: Opt[]; programs: Prog[] }) {
  const router = useRouter(); const toast = useToast();
  const [uni, setUni] = useState(universities[0]?.id ?? "");
  const [progId, setProgId] = useState("");
  const list = programs.filter((p) => p.universityId === uni);
  const prog = list.find((p) => p.id === progId) ?? list[0];
  const addUni = useMutation(async (fd: FormData) => apiFetch("/api/admin/universities", { method: "POST", json: Object.fromEntries(fd) }));
  const addProg = useMutation(async (fd: FormData) => apiFetch("/api/admin/programs", { method: "POST", json: { ...Object.fromEntries(fd), universityId: uni } }));
  const addSub = useMutation(async (fd: FormData) => apiFetch("/api/admin/subjects", { method: "POST", json: { ...Object.fromEntries(fd), isElective: fd.get("isElective") === "on" } }));
  const edit = async (s: Subject) => { const name = prompt("Subject name", s.name); if (name === null) return; const code = prompt("Subject code", s.code ?? "") ?? ""; const credit = prompt("Credit hours", s.creditHours ?? "3") ?? ""; await apiFetch("/api/admin/subjects", { method: "PATCH", json: { id: s.id, name, code, creditHours: Number(credit) } }); router.refresh(); };
  const del = async (s: Subject) => { if (!confirm(`Delete "${s.name}"? Linked resources will keep their other context.`)) return; await apiFetch("/api/admin/subjects", { method: "DELETE", json: { id: s.id } }); router.refresh(); };
  return (
    <div className="space-y-6">
      <Alert tone="amber" title="Data quality">Seeded subject lists are indicative. Verify every subject name, code and credit against the official syllabus, then edit here. Use syllabus versions (e.g. "2076", "2080") to keep old and new curricula side by side.</Alert>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-4 space-y-3"><p className="font-semibold text-sm">University</p><Select value={uni} onChange={(e) => { setUni(e.target.value); setProgId(""); }} aria-label="University">{universities.map((u) => <option key={u.id} value={u.id}>{u.name}{u.isActive === false ? " (inactive)" : ""}</option>)}</Select>
          <form className="space-y-2 border-t border-[var(--line)] pt-3" onSubmit={async (e) => { e.preventDefault(); const r = await addUni.run(new FormData(e.currentTarget)); if (r) { toast.push("University added", "success"); router.refresh(); } }}><p className="text-xs font-semibold muted uppercase">Add university</p><Input name="name" placeholder="Full name" required /><Input name="shortName" placeholder="Short name" required /><Input name="websiteUrl" placeholder="https://…" type="url" /><Input name="location" placeholder="Location" />{addUni.error && <p className="text-xs text-red-600">{addUni.error}</p>}<Button size="sm" type="submit" loading={addUni.loading}><Plus className="h-4 w-4" />Add</Button></form></div>
        <div className="card p-4 space-y-3"><p className="font-semibold text-sm">Program / syllabus version</p>{list.length ? <Select value={prog?.id ?? ""} onChange={(e) => setProgId(e.target.value)} aria-label="Program">{list.map((p) => <option key={p.id} value={p.id}>{p.branchName} — {p.name} ({p.syllabusVersion})</option>)}</Select> : <p className="text-xs muted">No programs for this university yet.</p>}
          <form className="space-y-2 border-t border-[var(--line)] pt-3" onSubmit={async (e) => { e.preventDefault(); const r = await addProg.run(new FormData(e.currentTarget)); if (r) { toast.push("Program created with semesters", "success"); router.refresh(); } }}><p className="text-xs font-semibold muted uppercase">Add program</p><Select name="branchId" required aria-label="Branch">{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select><Input name="name" placeholder="e.g. Bachelor of Engineering in Civil Engineering" required /><div className="grid grid-cols-2 gap-2"><Input name="semesterCount" type="number" min={1} max={12} defaultValue={8} aria-label="Semester count" /><Input name="syllabusVersion" placeholder="Syllabus version" defaultValue="current" /></div>{addProg.error && <p className="text-xs text-red-600">{addProg.error}</p>}<Button size="sm" type="submit" loading={addProg.loading}><Plus className="h-4 w-4" />Create</Button></form></div>
        <div className="card p-4 space-y-3"><p className="font-semibold text-sm">Add subject</p>{prog ? <form className="space-y-2" onSubmit={async (e) => { e.preventDefault(); const r = await addSub.run(new FormData(e.currentTarget)); if (r) { toast.push("Subject added", "success"); (e.target as HTMLFormElement).reset(); router.refresh(); } }}><Select name="semesterId" required aria-label="Semester">{prog.semesters.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select><Input name="name" placeholder="Subject name" required /><div className="grid grid-cols-2 gap-2"><Input name="code" placeholder="Code" /><Input name="creditHours" type="number" step={0.5} min={0} placeholder="Credits" /></div><label className="text-xs flex items-center gap-2"><input type="checkbox" name="isElective" />Elective</label>{addSub.error && <p className="text-xs text-red-600">{addSub.error}</p>}<Button size="sm" type="submit" loading={addSub.loading}><Plus className="h-4 w-4" />Add subject</Button></form> : <p className="text-xs muted">Select a program first.</p>}</div>
      </div>
      {prog && <div className="grid gap-4 md:grid-cols-2">{prog.semesters.map((s) => <div key={s.id} className="card p-4"><p className="font-semibold text-sm mb-2">{s.name} <Badge>{s.subjects.length}</Badge></p><ul className="space-y-1">{s.subjects.map((x) => <li key={x.id} className="flex items-center justify-between text-sm rounded px-2 py-1 bg-background dark:bg-slate-800/50"><span className="truncate">{x.name} <span className="text-xs muted">{x.code} · {x.creditHours ?? "—"} cr</span>{x.isElective && <Badge tone="amber" className="ml-1">E</Badge>}</span><span className="flex gap-1 shrink-0"><button onClick={() => edit(x)} aria-label="Edit" className="muted hover:text-primary"><Pencil className="h-3.5 w-3.5" /></button><button onClick={() => del(x)} aria-label="Delete" className="muted hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button></span></li>)}{!s.subjects.length && <li className="text-xs muted">No subjects.</li>}</ul></div>)}</div>}
    </div>
  );
}
