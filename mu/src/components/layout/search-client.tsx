"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, BookOpen, FileQuestion, PlayCircle, Bell, MessageSquare, Layers, History } from "lucide-react";
import { Input, Badge, Skeleton, EmptyState } from "@/components/ui";
import { cn } from "@/lib/utils";

type Hit = { type: string; id: string; title: string; subtitle: string | null; href: string };
const icons: Record<string, React.ComponentType<{ className?: string }>> = { resource: BookOpen, past_question: FileQuestion, course: PlayCircle, notice: Bell, forum_post: MessageSquare, subject: Layers };
const types = [["", "All"], ["resource", "Notes"], ["subject", "Subjects"], ["past_question", "Past questions"], ["course", "Courses"], ["notice", "Notices"], ["forum_post", "Community"]];

export function SearchClient({ history }: { history: string[] }) {
  const sp = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [type, setType] = useState(sp.get("type") ?? "");
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (q.trim().length < 2) { setHits(null); return; }
    setLoading(true);
    const t = setTimeout(async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}${type ? `&type=${type}` : ""}&record=1`);
      const data = await res.json();
      setHits(data.hits ?? []);
      setLoading(false);
      router.replace(`/search?q=${encodeURIComponent(q)}${type ? `&type=${type}` : ""}`, { scroll: false });
    }, 350);
    return () => clearTimeout(t);
  }, [q, type, router]);

  return (
    <div>
      <div className="relative"><Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 muted" /><Input autoFocus aria-label="Search" placeholder="Try “data structures”, “fluid mechanics 2022”, “MTH 101”…" value={q} onChange={(e) => setQ(e.target.value)} className="h-12 pl-12 text-base" /></div>
      <div className="flex gap-2 mt-3 overflow-x-auto pb-1">{types.map(([v, l]) => <button key={v} onClick={() => setType(v)} className={cn("shrink-0 rounded-full border px-3 py-1 text-xs font-medium", type === v ? "border-primary bg-primary text-white" : "border-[var(--line)] hover:border-primary")}>{l}</button>)}</div>
      {q.trim().length < 2 && history.length > 0 && (
        <div className="mt-6"><p className="text-xs font-semibold uppercase muted mb-2 inline-flex items-center gap-1"><History className="h-3 w-3" />Recent searches</p><div className="flex flex-wrap gap-2">{history.map((h) => <button key={h} onClick={() => setQ(h)} className="rounded-md border border-[var(--line)] px-2.5 py-1 text-sm hover:border-primary">{h}</button>)}</div></div>
      )}
      <div className="mt-6 space-y-2">
        {loading && [0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}
        {!loading && hits && hits.length === 0 && <EmptyState icon={Search} title="No results" description="Try another keyword, a subject code, or fewer filters." />}
        {!loading && hits?.map((h) => { const I = icons[h.type] ?? Search; return (
          <Link key={`${h.type}-${h.id}`} href={h.href} className="card card-hover flex items-center gap-3 p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary dark:bg-primary/15"><I className="h-4 w-4" /></span>
            <span className="min-w-0 flex-1"><span className="block font-medium text-sm truncate">{h.title}</span>{h.subtitle && <span className="block text-xs muted truncate">{h.subtitle}</span>}</span>
            <Badge>{h.type.replace("_", " ")}</Badge>
          </Link>
        ); })}
      </div>
    </div>
  );
}
