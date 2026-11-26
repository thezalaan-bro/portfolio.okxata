"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Alert, Badge, Button, Field, Input, Select } from "@/components/ui";
import { apiFetch, useMutation } from "@/hooks/use-api";
import { useToast } from "@/components/ui/toast";
type Sys = { id: string; name: string; isVerified: boolean; uni: string | null; scales: { letter: string; gradePoint: number }[] };
export function GradingAdmin({ systems, universities }: { systems: Sys[]; universities: { id: string; name: string }[] }) {
  const router = useRouter(); const toast = useToast();
  const [rows, setRows] = useState([{ letter: "A", gradePoint: 4, minPercent: 90, maxPercent: 100 }, { letter: "B", gradePoint: 3, minPercent: 80, maxPercent: 89.99 }]);
  const m = useMutation(async (fd: FormData) => apiFetch("/api/admin/grading-systems", { method: "POST", json: { name: fd.get("name"), universityId: fd.get("universityId"), description: fd.get("description"), maxGradePoint: Number(fd.get("maxGradePoint")), isVerified: fd.get("isVerified") === "on", scales: rows } }));
  const verify = async (s: Sys) => { await apiFetch("/api/admin/grading-systems", { method: "PATCH", json: { id: s.id, isVerified: !s.isVerified } }); router.refresh(); };
  const del = async (s: Sys) => { if (!confirm("Delete grading system?")) return; await apiFetch("/api/admin/grading-systems", { method: "DELETE", json: { id: s.id } }); router.refresh(); };
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form className="card p-5 space-y-3" onSubmit={async (e) => { e.preventDefault(); const r = await m.run(new FormData(e.currentTarget)); if (r) { toast.push("Grading system saved", "success"); router.refresh(); } }}>
        <h2 className="font-semibold">New grading system</h2>{m.error && <Alert tone="red">{m.error}</Alert>}
        <Field label="Name" htmlFor="g-name"><Input id="g-name" name="name" required /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="University" htmlFor="g-uni"><Select id="g-uni" name="universityId"><option value="">Generic</option>{universities.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</Select></Field><Field label="Max grade point" htmlFor="g-max"><Input id="g-max" name="maxGradePoint" type="number" step={0.1} defaultValue={4} /></Field></div>
        <Field label="Description / source" htmlFor="g-desc"><Input id="g-desc" name="description" placeholder="e.g. Per MU examination regulation 20XX, section Y" /></Field>
        <table className="w-full text-sm"><thead className="text-xs muted uppercase text-left"><tr><th>Letter</th><th>GP</th><th>Min %</th><th>Max %</th><th /></tr></thead><tbody>{rows.map((r, i) => <tr key={i}><td className="pr-1 py-1"><Input value={r.letter} onChange={(e) => setRows(rows.map((x, j) => j === i ? { ...x, letter: e.target.value } : x))} aria-label="Letter" /></td><td className="pr-1"><Input type="number" step={0.1} value={r.gradePoint} onChange={(e) => setRows(rows.map((x, j) => j === i ? { ...x, gradePoint: Number(e.target.value) } : x))} aria-label="Grade point" /></td><td className="pr-1"><Input type="number" value={r.minPercent} onChange={(e) => setRows(rows.map((x, j) => j === i ? { ...x, minPercent: Number(e.target.value) } : x))} aria-label="Min percent" /></td><td className="pr-1"><Input type="number" value={r.maxPercent} onChange={(e) => setRows(rows.map((x, j) => j === i ? { ...x, maxPercent: Number(e.target.value) } : x))} aria-label="Max percent" /></td><td><button type="button" onClick={() => setRows(rows.filter((_, j) => j !== i))} className="muted hover:text-red-600" aria-label="Remove"><Trash2 className="h-4 w-4" /></button></td></tr>)}</tbody></table>
        <Button type="button" size="sm" variant="outline" onClick={() => setRows([...rows, { letter: "", gradePoint: 0, minPercent: 0, maxPercent: 0 }])}><Plus className="h-4 w-4" />Add grade</Button>
        <label className="text-sm flex items-center gap-2"><input type="checkbox" name="isVerified" />I have verified this scale against official regulations</label>
        <Button type="submit" loading={m.loading}>Save grading system</Button>
      </form>
      <div className="space-y-3">{systems.map((s) => <div key={s.id} className="card p-4"><div className="flex items-start justify-between gap-2"><div><p className="font-semibold text-sm">{s.uni ? `${s.uni} — ` : ""}{s.name}</p><div className="mt-1">{s.isVerified ? <Badge tone="green">Verified</Badge> : <Badge tone="amber">Unverified</Badge>}</div></div><div className="flex gap-1"><Button size="sm" variant="outline" onClick={() => verify(s)}>{s.isVerified ? "Mark unverified" : "Mark verified"}</Button><Button size="icon" variant="ghost" className="text-red-600" onClick={() => del(s)} aria-label="Delete"><Trash2 className="h-4 w-4" /></Button></div></div><p className="text-xs muted mt-2">{s.scales.map((x) => `${x.letter}=${x.gradePoint}`).join(" · ")}</p></div>)}</div>
    </div>
  );
}
