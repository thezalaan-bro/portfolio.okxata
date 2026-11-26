import Link from "next/link";
import { PlayCircle, Clock } from "lucide-react";
import { Badge, DemoBadge, EmptyState, PageHeader } from "@/components/ui";
import { listCourses } from "@/lib/services/courses";
export const metadata = { title: "Courses & Video Lectures" };
export default async function CoursesPage() {
  const list = await listCourses();
  return (
    <div className="container-x py-10">
      <PageHeader eyebrow="Learn" title="Courses & Video Lectures" description="Structured courses with video, text and PDF lessons. Track your progress and resume where you left off." />
      {list.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map(({ course: c, university, branch, subject }) => (
            <Link key={c.id} href={`/courses/${c.slug}`} className="card card-hover overflow-hidden flex flex-col">
              <div className="h-36 bg-gradient-to-br from-navy to-primary flex items-center justify-center text-white"><PlayCircle className="h-12 w-12 opacity-80" /></div>
              <div className="p-5 flex flex-col flex-1">
                <div className="flex flex-wrap gap-1.5 mb-2"><Badge tone="gray" className="capitalize">{c.difficulty}</Badge>{university && <Badge tone="blue">{university.shortName}</Badge>}{c.isDemo && <DemoBadge />}</div>
                <h2 className="font-semibold leading-snug line-clamp-2">{c.title}</h2>
                <p className="text-xs muted mt-1">{subject?.name ?? branch?.name ?? "General"} · {c.instructorName ?? "Instructor"}</p>
                <p className="text-sm muted mt-2 line-clamp-2">{c.description}</p>
                <p className="mt-auto pt-3 text-xs muted inline-flex items-center gap-1"><Clock className="h-3 w-3" />{c.durationMinutes ? `${c.durationMinutes} min` : "Self-paced"}</p>
              </div>
            </Link>
          ))}
        </div>
      ) : <EmptyState icon={PlayCircle} title="No courses published yet" description="Administrators and instructors can create courses from the admin panel." />}
    </div>
  );
}
