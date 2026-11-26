"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Trash2, Star, Plus } from "lucide-react";
import { Alert, Button, Field, Input, Select, Textarea, Badge, DemoBadge } from "@/components/ui";
import { apiFetch, useMutation } from "@/hooks/use-api";
import { useToast } from "@/components/ui/toast";
type Opt = { id: string; name: string };
type C = { id: string; title: string; slug: string; isPublished: boolean; isFeatured: boolean; isDemo: boolean; lessons: { id: string; title: string; section: string; type: string }[] };
export function CourseAdmin({ courses, universities, branches }: { courses: C[]; universities: Opt[]; branches: Opt[] }) {
  const router = useRouter(); const toast = useToast();
  const [lessonFor, setLessonFor] = useState<string | null>(null);
  const create = useMutation(async (fd: FormData) => apiFetch("/api/admin/courses", { method: "POST", json: { ...Object.fromEntries(fd), isPublished: fd.get("isPublished") === "on" } }));
  const lesson = useMutation(async (fd: FormData) => apiFetch("/api/admin/lessons", { method: "POST", json: { ...Object.fromEntries(fd), courseId: lessonFor, durationMinutes: fd.get("durationMinutes") ? Number(fd.get("durationMinutes")) : undefined } }));
  const patch = async (id: string, body: Record<string, unknown>) => { await apiFetch("/api/admin/courses", { method: "PATCH", json: { id, ...body } }); router.refresh(); };
  const del = async (id: string) => { if (!confirm("Delete course?")) return; await apiFetch("/api/admin/courses", { method: "DELETE", json: { id } }); router.refresh(); };
  const delLesson = async (id: string) => { if (!confirm("Delete lesson?")) return; await apiFetch("/api/admin/lessons", { method: "DELETE", json: { id } }); router.refresh(); };
  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <form className="card p-5 space-y-3 lg:col-span-2 h-fit" onSubmit={async (e) => { e.preventDefault(); const r = await create.run(new FormData(e.currentTarget)); if (r) { toast.push("Course created", "success"); (e.target as HTMLFormElement).reset(); router.refresh(); } }}>
        <h2 className="font-semibold">New course</h2>{create.error && <Alert tone="red">{create.error}</Alert>}
        <Field label="Title" htmlFor="c-title"><Input id="c-title" name="title" required minLength={5} /></Field>
        <Field label="Description" htmlFor="c-desc"><Textarea id="c-desc" name="description" rows={3} /></Field>
        <Field label="Instructor name" htmlFor="c-inst"><Input id="c-inst" name="instructorName" /></Field>
        <div className="grid grid-cols-2 gap-3"><Select name="universityId" aria-label="University"><option value="">University</option>{universities.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</Select><Select name="branchId" aria-label="Branch"><option value="">Branch</option>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select><Select name="difficulty" defaultValue="beginner" aria-label="Difficulty"><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></Select></div>
        <label className="text-sm flex items-center gap-2"><input type="checkbox" name="isPublished" />Publish now</label>
        <Button type="submit" loading={create.loading}>Create course</Button>
      </form>
      <div className="lg:col-span-3 space-y-3">
        {courses.map((c) => (
          <div key={c.id} className="card p-4">
            <div className="flex items-start justify-between gap-3"><div><Link href={`/courses/${c.slug}`} className="font-semibold hover:text-primary">{c.title}</Link><div className="flex gap-1 mt-1">{c.isPublished ? <Badge tone="green">Published</Badge> : <Badge>Draft</Badge>}{c.isFeatured && <Badge tone="amber">Featured</Badge>}{c.isDemo && <DemoBadge />}<Badge>{c.lessons.length} lessons</Badge></div></div>
              <div className="flex gap-1"><Button size="icon" variant="ghost" aria-label="Feature" onClick={() => patch(c.id, { isFeatured: !c.isFeatured })}><Star className={`h-4 w-4 ${c.isFeatured ? "fill-amber-400 text-amber-400" : ""}`} /></Button><Button size="icon" variant="ghost" aria-label="Publish toggle" onClick={() => patch(c.id, { isPublished: !c.isPublished })}>{c.isPublished ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}</Button><Button size="icon" variant="ghost" className="text-red-600" aria-label="Delete" onClick={() => del(c.id)}><Trash2 className="h-4 w-4" /></Button></div></div>
            <ul className="mt-3 space-y-1">{c.lessons.map((l) => <li key={l.id} className="flex items-center justify-between text-sm rounded px-2 py-1 bg-background dark:bg-slate-800/50"><span><span className="muted text-xs">{l.section} ·</span> {l.title} <Badge>{l.type}</Badge></span><button onClick={() => delLesson(l.id)} className="muted hover:text-red-600" aria-label="Delete lesson"><Trash2 className="h-3.5 w-3.5" /></button></li>)}</ul>
            {lessonFor === c.id ? (
              <form className="mt-3 grid gap-2 sm:grid-cols-2 border-t border-[var(--line)] pt-3" onSubmit={async (e) => { e.preventDefault(); const r = await lesson.run(new FormData(e.currentTarget)); if (r) { toast.push("Lesson added", "success"); setLessonFor(null); router.refresh(); } }}>
                <Input name="sectionTitle" placeholder="Section title (e.g. Unit 1)" required /><Input name="title" placeholder="Lesson title" required />
                <Select name="lessonType" defaultValue="video" aria-label="Lesson type"><option value="video">Video (YouTube/Vimeo/MP4 URL)</option><option value="text">Text</option><option value="link">External link</option><option value="assignment">Assignment</option></Select><Input name="durationMinutes" type="number" placeholder="Duration (min)" />
                <Input name="videoUrl" placeholder="Video URL (authorised content only)" className="sm:col-span-2" /><Input name="externalUrl" placeholder="External URL" className="sm:col-span-2" /><Textarea name="contentMarkdown" placeholder="Lesson text (Markdown)" rows={3} className="sm:col-span-2" />
                {lesson.error && <p className="text-xs text-red-600 sm:col-span-2">{lesson.error}</p>}
                <div className="flex gap-2 sm:col-span-2"><Button type="submit" size="sm" loading={lesson.loading}>Add lesson</Button><Button type="button" size="sm" variant="ghost" onClick={() => setLessonFor(null)}>Cancel</Button></div>
              </form>
            ) : <Button size="sm" variant="outline" className="mt-3" onClick={() => setLessonFor(c.id)}><Plus className="h-4 w-4" />Add lesson</Button>}
          </div>
        ))}
        {!courses.length && <p className="card p-6 text-sm muted text-center">No courses yet.</p>}
      </div>
    </div>
  );
}
