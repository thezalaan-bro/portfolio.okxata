"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { CheckCircle2, Circle, PlayCircle, FileText, Link2, ClipboardList, BookOpen, Lock } from "lucide-react";
import { Alert, Badge, Button, DemoBadge } from "@/components/ui";
import { apiFetch, useMutation } from "@/hooks/use-api";
import { BookmarkButton } from "@/components/notes/bookmark-button";
import { cn } from "@/lib/utils";
import type { courseLessons, courseSections, courses } from "@/db/schema";

type Lesson = typeof courseLessons.$inferSelect;
type Section = typeof courseSections.$inferSelect & { lessons: Lesson[] };
const icons = { video: PlayCircle, text: BookOpen, pdf: FileText, link: Link2, assignment: ClipboardList };

function embed(url: string) {
  try { const u = new URL(url);
    if (u.hostname.includes("youtube.com") && u.searchParams.get("v")) return `https://www.youtube-nocookie.com/embed/${u.searchParams.get("v")}`;
    if (u.hostname === "youtu.be") return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}`;
    if (u.hostname.includes("vimeo.com")) return `https://player.vimeo.com/video/${u.pathname.split("/").filter(Boolean).pop()}`;
  } catch { /* ignore */ } return null;
}

export function CoursePlayer({ course, sections, enrolled, completed, loggedIn, bookmarked }: { course: typeof courses.$inferSelect; sections: Section[]; enrolled: boolean; completed: string[]; loggedIn: boolean; bookmarked: boolean }) {
  const router = useRouter();
  const all = useMemo(() => sections.flatMap((s) => s.lessons), [sections]);
  const [done, setDone] = useState(new Set(completed));
  const firstIncomplete = all.find((l) => !done.has(l.id)) ?? all[0];
  const [current, setCurrent] = useState<Lesson | undefined>(firstIncomplete);
  const [isEnrolled, setEnrolled] = useState(enrolled);
  const enroll = useMutation(async () => apiFetch("/api/courses/enroll", { method: "POST", json: { courseId: course.id } }));
  const complete = useMutation(async (lessonId: string) => apiFetch("/api/courses/progress", { method: "POST", json: { lessonId, courseId: course.id } }));
  const pct = all.length ? Math.round((done.size / all.length) * 100) : 0;

  const onEnroll = async () => { if (!loggedIn) return router.push(`/login?next=/courses/${course.slug}`); const r = await enroll.run(undefined); if (r) { setEnrolled(true); router.refresh(); } };
  const onComplete = async () => { if (!current) return; if (!isEnrolled) return onEnroll(); const r = await complete.run(current.id); if (r) { const n = new Set(done); n.add(current.id); setDone(n); const idx = all.findIndex((l) => l.id === current.id); if (all[idx + 1]) setCurrent(all[idx + 1]); } };

  return (
    <div className="container-x py-8">
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2 mb-2"><Badge tone="gray" className="capitalize">{course.difficulty}</Badge>{course.isDemo && <DemoBadge />}{!course.isPublished && <Badge tone="amber">Unpublished preview</Badge>}</div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{course.title}</h1>
        <p className="text-sm muted mt-1">{course.instructorName ?? "Instructor"} · {all.length} lessons{course.durationMinutes ? ` · ${course.durationMinutes} min` : ""}</p>
        {course.description && <p className="mt-3 text-sm muted max-w-3xl">{course.description}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {isEnrolled ? <div className="flex items-center gap-3"><div className="h-2 w-40 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"><div className="h-full bg-primary" style={{ width: `${pct}%` }} /></div><span className="text-sm font-medium">{pct}% complete</span></div> : <Button onClick={onEnroll} loading={enroll.loading}>{loggedIn ? "Enroll for free" : "Log in to enroll"}</Button>}
          <BookmarkButton targetType="course" targetId={course.id} initial={bookmarked} label className="border border-[var(--line)] h-10 px-3" />
        </div>
        {enroll.error && <p className="text-sm text-red-600 mt-2">{enroll.error}</p>}
      </div>
      {all.length === 0 ? <Alert tone="amber">This course has no lessons yet.</Alert> : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            {current && <LessonView lesson={current} />}
            <div className="flex items-center justify-between">
              <p className="text-xs muted">{current?.lessonType === "video" ? "Videos are embedded from their original hosting provider; respect their terms." : ""}</p>
              {current && (done.has(current.id) ? <span className="inline-flex items-center gap-1 text-sm text-emerald-600"><CheckCircle2 className="h-4 w-4" />Completed</span> : <Button onClick={onComplete} loading={complete.loading}>{isEnrolled ? "Mark complete & continue" : "Enroll to track progress"}</Button>)}
            </div>
            {complete.error && <p className="text-sm text-red-600">{complete.error}</p>}
          </div>
          <aside className="card p-3 h-fit lg:sticky lg:top-20">
            {sections.map((s) => (
              <div key={s.id} className="mb-3">
                <p className="px-2 py-1 text-xs font-semibold uppercase tracking-wide muted">{s.title}</p>
                {s.lessons.map((l) => { const I = icons[l.lessonType]; const active = current?.id === l.id; return (
                  <button key={l.id} onClick={() => setCurrent(l)} className={cn("flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800", active && "bg-primary-light text-primary dark:bg-primary/15")}>
                    {done.has(l.id) ? <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> : <Circle className="h-4 w-4 muted shrink-0" />}
                    <I className="h-4 w-4 shrink-0 muted" /><span className="flex-1 truncate">{l.title}</span>{l.durationMinutes ? <span className="text-xs muted">{l.durationMinutes}m</span> : null}{!l.isFreePreview && !isEnrolled && <Lock className="h-3 w-3 muted" />}
                  </button>
                ); })}
              </div>
            ))}
          </aside>
        </div>
      )}
    </div>
  );
}

function LessonView({ lesson }: { lesson: Lesson }) {
  const src = lesson.videoUrl ? embed(lesson.videoUrl) : null;
  return (
    <article className="card overflow-hidden">
      {lesson.lessonType === "video" && (src ? <div className="aspect-video bg-black"><iframe src={src} title={lesson.title} className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /></div> : lesson.videoUrl ? <div className="aspect-video bg-black"><video src={lesson.videoUrl} controls className="h-full w-full" /></div> : null)}
      {lesson.lessonType === "pdf" && lesson.fileKey && <iframe src={`/api/files/${lesson.fileKey}`} title={lesson.title} className="h-[60vh] w-full" />}
      <div className="p-5">
        <h2 className="text-lg font-semibold">{lesson.title}</h2>
        {lesson.externalUrl && <a href={lesson.externalUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-primary hover:underline"><Link2 className="h-4 w-4" />Open external resource</a>}
        {lesson.contentMarkdown && <div className="prose-md mt-3"><ReactMarkdown remarkPlugins={[remarkGfm]}>{lesson.contentMarkdown}</ReactMarkdown></div>}
      </div>
    </article>
  );
}
