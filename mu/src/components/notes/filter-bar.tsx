"use client";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Search, X } from "lucide-react";
import { Input, Select, Button } from "@/components/ui";

type Opt = { value: string; label: string };
export function FilterBar({ universities, branches, categories, subjects, years, examTypes, showSort = true }: { universities: Opt[]; branches: Opt[]; categories?: Opt[]; subjects?: (Opt & { semesterNumber: number; universityId: string; branchId: string })[]; years?: Opt[]; examTypes?: Opt[]; showSort?: boolean }) {
  const router = useRouter();
  const sp = useSearchParams();
  const pathname = usePathname();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [, start] = useTransition();

  const set = (k: string, v: string) => {
    const p = new URLSearchParams(sp.toString());
    if (v) p.set(k, v); else p.delete(k);
    p.delete("page");
    start(() => router.push(`${pathname}?${p.toString()}`));
  };
  useEffect(() => {
    const t = setTimeout(() => { if ((sp.get("q") ?? "") !== q) set("q", q); }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);
  const semester = sp.get("semester") ?? "";
  const filteredSubjects = subjects?.filter((s) => (!semester || s.semesterNumber === Number(semester)));
  const hasFilters = Array.from(sp.keys()).some((k) => k !== "page");

  return (
    <div className="card p-4 mb-6">
      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-4"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 muted" /><Input aria-label="Search" placeholder="Search by title or subject…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" /></div>
        <Select aria-label="University" className="md:col-span-2" value={sp.get("university") ?? ""} onChange={(e) => set("university", e.target.value)}><option value="">All universities</option>{universities.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</Select>
        <Select aria-label="Branch" className="md:col-span-2" value={sp.get("branch") ?? ""} onChange={(e) => set("branch", e.target.value)}><option value="">All branches</option>{branches.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</Select>
        <Select aria-label="Semester" className="md:col-span-2" value={semester} onChange={(e) => set("semester", e.target.value)}><option value="">All semesters</option>{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>Semester {n}</option>)}</Select>
        {categories && <Select aria-label="Category" className="md:col-span-2" value={sp.get("category") ?? ""} onChange={(e) => set("category", e.target.value)}><option value="">All types</option>{categories.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</Select>}
        {years && <Select aria-label="Year" className="md:col-span-1" value={sp.get("year") ?? ""} onChange={(e) => set("year", e.target.value)}><option value="">Year</option>{years.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</Select>}
        {examTypes && <Select aria-label="Exam type" className="md:col-span-1" value={sp.get("examType") ?? ""} onChange={(e) => set("examType", e.target.value)}><option value="">Type</option>{examTypes.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</Select>}
        {filteredSubjects && <Select aria-label="Subject" className="md:col-span-4" value={sp.get("subject") ?? ""} onChange={(e) => set("subject", e.target.value)}><option value="">All subjects</option>{filteredSubjects.map((o) => <option key={o.value} value={o.value}>Sem {o.semesterNumber} · {o.label}</option>)}</Select>}
        {showSort && <Select aria-label="Sort" className="md:col-span-2" value={sp.get("sort") ?? "newest"} onChange={(e) => set("sort", e.target.value)}><option value="newest">Newest</option><option value="popular">Most viewed</option><option value="downloads">Most downloaded</option></Select>}
        {hasFilters && <Button variant="ghost" size="sm" className="md:col-span-2" onClick={() => { setQ(""); start(() => router.push(pathname)); }}><X className="h-4 w-4" />Clear filters</Button>}
      </div>
    </div>
  );
}
