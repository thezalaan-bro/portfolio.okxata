"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Save, RotateCcw } from "lucide-react";
import { Alert, Badge, Button, Field, Input, Select } from "@/components/ui";
import { calculateCgpa, calculateSgpa } from "@/lib/utils/gpa";
import { apiFetch, useMutation } from "@/hooks/use-api";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/utils";

type Scale = { letter: string; gradePoint: number };
type System = { id: string; name: string; description: string | null; isVerified: boolean; universityShort: string | null; maxGradePoint: string; scales: Scale[] };
type Row = { name: string; credits: number; grade: string };
type Saved = { id: string; label: string; kind: string; result: string; createdAt: string };

export function GpaCalculator({ systems, loggedIn, saved: initialSaved }: { systems: System[]; loggedIn: boolean; saved: Saved[] }) {
  const router = useRouter();
  const toast = useToast();
  const [tab, setTab] = useState<"sgpa" | "cgpa">("sgpa");
  const [sysId, setSysId] = useState(systems[0]?.id ?? "");
  const sys = systems.find((s) => s.id === sysId);
  const [rows, setRows] = useState<Row[]>([{ name: "", credits: 3, grade: sys?.scales[0]?.letter ?? "" }, { name: "", credits: 3, grade: sys?.scales[0]?.letter ?? "" }]);
  const [sems, setSems] = useState<{ credits: number; sgpa: number }[]>([{ credits: 18, sgpa: 3 }, { credits: 18, sgpa: 3 }]);
  const [label, setLabel] = useState("");
  const [saved, setSaved] = useState(initialSaved);
  useEffect(() => { setRows((r) => r.map((x) => ({ ...x, grade: sys?.scales.find((s) => s.letter === x.grade) ? x.grade : (sys?.scales[0]?.letter ?? "") }))); }, [sysId, sys]);

  const gp = (letter: string) => sys?.scales.find((s) => s.letter === letter)?.gradePoint ?? 0;
  const entries = rows.map((r) => ({ name: r.name, credits: Number(r.credits) || 0, gradePoint: gp(r.grade) }));
  const sgpa = calculateSgpa(entries);
  const cgpa = calculateCgpa(sems.map((s) => ({ credits: Number(s.credits) || 0, sgpa: Number(s.sgpa) || 0 })));
  const totalCredits = entries.reduce((s, e) => s + e.credits, 0);

  const save = useMutation(async () => apiFetch<{ item: Saved }>("/api/gpa", { method: "POST", json: tab === "sgpa" ? { label: label || `SGPA ${new Date().toLocaleDateString()}`, kind: "sgpa", gradingSystemId: sysId || null, entries } : { label: label || `CGPA ${new Date().toLocaleDateString()}`, kind: "cgpa", entries: sems.map((s, i) => ({ name: `Semester ${i + 1}`, credits: Number(s.credits) || 0, gradePoint: Number(s.sgpa) || 0 })) } }));
  const onSave = async () => { if (!loggedIn) return router.push("/login?next=/academic-tools"); const r = await save.run(undefined); if (r) { setSaved((s) => [r.item, ...s]); toast.push("Calculation saved", "success"); } };
  const del = async (id: string) => { await apiFetch("/api/gpa", { method: "DELETE", json: { id } }); setSaved((s) => s.filter((x) => x.id !== id)); };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-4">
        <div className="flex gap-2">{(["sgpa", "cgpa"] as const).map((t) => <button key={t} onClick={() => setTab(t)} className={`rounded-lg px-4 py-2 text-sm font-medium border ${tab === t ? "bg-primary text-white border-primary" : "border-[var(--line)] hover:border-primary"}`}>{t.toUpperCase()} calculator</button>)}</div>
        {tab === "sgpa" ? (
          <div className="card p-5 space-y-4">
            <Field label="Grading system" htmlFor="sys" hint={sys?.description ?? undefined}>
              <Select id="sys" value={sysId} onChange={(e) => setSysId(e.target.value)}>{systems.map((s) => <option key={s.id} value={s.id}>{s.universityShort ? `${s.universityShort} — ` : ""}{s.name}{s.isVerified ? "" : " (unverified)"}</option>)}</Select>
            </Field>
            {sys && !sys.isVerified && <Alert tone="amber">This grading scale has <strong>not been verified</strong> by an administrator against official university regulations. Compare it with your university's published grade table before relying on the result.</Alert>}
            <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs uppercase muted"><th className="pb-2">Subject</th><th className="pb-2 w-24">Credits</th><th className="pb-2 w-28">Grade</th><th className="pb-2 w-16">GP</th><th className="w-10" /></tr></thead><tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-t border-[var(--line)]">
                  <td className="py-2 pr-2"><Input aria-label={`Subject ${i + 1} name`} value={r.name} onChange={(e) => setRows(rows.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} placeholder={`Subject ${i + 1}`} /></td>
                  <td className="py-2 pr-2"><Input aria-label="Credits" type="number" min={0} max={30} step={0.5} value={r.credits} onChange={(e) => setRows(rows.map((x, j) => j === i ? { ...x, credits: Number(e.target.value) } : x))} /></td>
                  <td className="py-2 pr-2"><Select aria-label="Grade" value={r.grade} onChange={(e) => setRows(rows.map((x, j) => j === i ? { ...x, grade: e.target.value } : x))}>{sys?.scales.map((s) => <option key={s.letter} value={s.letter}>{s.letter}</option>)}</Select></td>
                  <td className="py-2 text-center font-medium">{gp(r.grade).toFixed(1)}</td>
                  <td className="py-2 text-right"><button onClick={() => setRows(rows.filter((_, j) => j !== i))} aria-label="Remove subject" className="muted hover:text-red-600"><Trash2 className="h-4 w-4" /></button></td>
                </tr>
              ))}
            </tbody></table></div>
            <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => setRows([...rows, { name: "", credits: 3, grade: sys?.scales[0]?.letter ?? "" }])}><Plus className="h-4 w-4" />Add subject</Button><Button variant="ghost" size="sm" onClick={() => setRows([{ name: "", credits: 3, grade: sys?.scales[0]?.letter ?? "" }])}><RotateCcw className="h-4 w-4" />Reset</Button></div>
          </div>
        ) : (
          <div className="card p-5 space-y-4">
            <table className="w-full text-sm"><thead><tr className="text-left text-xs uppercase muted"><th className="pb-2">Semester</th><th className="pb-2 w-32">Total credits</th><th className="pb-2 w-32">SGPA</th><th className="w-10" /></tr></thead><tbody>
              {sems.map((s, i) => <tr key={i} className="border-t border-[var(--line)]"><td className="py-2 font-medium">Semester {i + 1}</td><td className="py-2 pr-2"><Input aria-label="Credits" type="number" min={0} value={s.credits} onChange={(e) => setSems(sems.map((x, j) => j === i ? { ...x, credits: Number(e.target.value) } : x))} /></td><td className="py-2 pr-2"><Input aria-label="SGPA" type="number" min={0} max={10} step={0.01} value={s.sgpa} onChange={(e) => setSems(sems.map((x, j) => j === i ? { ...x, sgpa: Number(e.target.value) } : x))} /></td><td className="text-right"><button onClick={() => setSems(sems.filter((_, j) => j !== i))} aria-label="Remove" className="muted hover:text-red-600"><Trash2 className="h-4 w-4" /></button></td></tr>)}
            </tbody></table>
            <Button variant="outline" size="sm" onClick={() => setSems([...sems, { credits: 18, sgpa: 3 }])}><Plus className="h-4 w-4" />Add semester</Button>
          </div>
        )}
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase muted">Formula used</p>
          {tab === "sgpa" ? <p className="text-sm mt-1">SGPA = Σ (credit hours × grade point) ÷ Σ credit hours. Grade points come from the selected grading system.</p> : <p className="text-sm mt-1">CGPA = Σ (semester credit hours × semester SGPA) ÷ Σ semester credit hours.</p>}
        </div>
      </div>
      <aside className="space-y-4">
        <div className="card p-6 text-center">
          <p className="text-xs uppercase muted">{tab.toUpperCase()}</p>
          <p className="text-5xl font-bold text-primary mt-2">{(tab === "sgpa" ? sgpa : cgpa).toFixed(2)}</p>
          <p className="text-xs muted mt-1">{tab === "sgpa" ? `${totalCredits} credit hours · max ${Number(sys?.maxGradePoint ?? 4).toFixed(1)}` : `${sems.length} semesters`}</p>
          <div className="mt-4 flex gap-2"><Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Label (e.g. Sem 3)" className="h-9" /><Button size="sm" onClick={onSave} loading={save.loading}><Save className="h-4 w-4" />Save</Button></div>
          {save.error && <p className="text-xs text-red-600 mt-2">{save.error}</p>}
        </div>
        {sys && tab === "sgpa" && <div className="card p-4"><p className="text-sm font-semibold mb-2">Grade table {sys.isVerified ? <Badge tone="green">Verified</Badge> : <Badge tone="amber">Unverified</Badge>}</p><ul className="grid grid-cols-2 gap-1 text-sm">{sys.scales.map((s) => <li key={s.letter} className="flex justify-between rounded px-2 py-1 bg-background dark:bg-slate-800/50"><span>{s.letter}</span><span className="font-medium">{s.gradePoint.toFixed(1)}</span></li>)}</ul></div>}
        <div className="card p-4"><p className="text-sm font-semibold mb-2">Saved calculations</p>{saved.length ? <ul className="space-y-1">{saved.map((s) => <li key={s.id} className="flex items-center justify-between text-sm rounded px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/50"><span className="truncate"><span className="font-medium">{s.label}</span> <span className="muted text-xs">· {s.kind.toUpperCase()} · {formatDate(s.createdAt)}</span></span><span className="flex items-center gap-2"><span className="font-bold text-primary">{Number(s.result).toFixed(2)}</span><button onClick={() => del(s.id)} aria-label="Delete" className="muted hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button></span></li>)}</ul> : <p className="text-xs muted">{loggedIn ? "No saved calculations yet." : "Log in to save your history."}</p>}</div>
      </aside>
    </div>
  );
}
