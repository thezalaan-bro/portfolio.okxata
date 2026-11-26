import Link from "next/link";
import { ArrowRight, BookOpen, Bot, Building2, Calculator, FileQuestion, GraduationCap, Layers, MessageSquare, PlayCircle, ShieldCheck, Sparkles, Award } from "lucide-react";
import { ButtonLink, Badge, DemoBadge } from "@/components/ui";
import { listBranches, listUniversities, platformStats } from "@/lib/services/academic";
import { listResources, listPastQuestions } from "@/lib/services/resources";
import { ResourceCard } from "@/components/notes/resource-card";
import { db } from "@/db";
import { courses, forumPosts, users } from "@/db/schema";
import { and, desc, eq, isNull } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth/session";
import { getBookmarkSet } from "@/lib/services/bookmarks";

export default async function HomePage() {
  const user = await getCurrentUser();
  const [unis, branches, stats, recent, popularPq, featuredCourses, posts] = await Promise.all([
    listUniversities(),
    listBranches(),
    platformStats(),
    listResources({ sort: "newest" }),
    listPastQuestions({ sort: "popular" }),
    db.select().from(courses).where(and(eq(courses.isPublished, true), isNull(courses.deletedAt))).orderBy(desc(courses.isFeatured), desc(courses.createdAt)).limit(3),
    db.select({ post: forumPosts, author: users.displayName }).from(forumPosts).innerJoin(users, eq(users.id, forumPosts.authorId)).where(isNull(forumPosts.deletedAt)).orderBy(desc(forumPosts.createdAt)).limit(3),
  ]);
  const bookmarks = user ? await getBookmarkSet(user.id, "resource") : new Set<string>();
  const featured = unis.find((u) => u.isFeatured);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="absolute inset-0 -z-0 bg-[radial-gradient(60%_50%_at_80%_0%,rgba(37,99,235,0.10),transparent)]" />
        <div className="container-x relative grid gap-10 py-16 sm:py-24 lg:grid-cols-2 lg:items-center">
          <div>
            <Badge tone="blue" className="mb-4">Built for Mid-West University · Open to all Nepali engineering students</Badge>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1]">Your Complete Engineering Learning Hub</h1>
            <p className="mt-5 text-base sm:text-lg muted max-w-xl">Access engineering notes, past questions, study resources, courses, and AI-powered learning tools — all in one place.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/notes" size="lg">Explore Study Materials <ArrowRight className="h-4 w-4" /></ButtonLink>
              <ButtonLink href={user ? "/dashboard" : "/register"} size="lg" variant="outline">Start Learning</ButtonLink>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm muted">
              <li className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-600" />Moderator-reviewed uploads</li>
              <li className="inline-flex items-center gap-1.5"><Layers className="h-4 w-4 text-primary" />Semester-wise organisation</li>
              <li className="inline-flex items-center gap-1.5"><Sparkles className="h-4 w-4 text-amber-500" />AI study assistant</li>
            </ul>
          </div>
          <DashboardPreview stats={stats} />
        </div>
      </section>

      {/* Quick entry */}
      <section className="container-x -mt-8 relative z-10">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: "/notes", icon: BookOpen, title: "Notes & Materials", desc: "Lecture notes, books, lab reports" },
            { href: "/past-questions", icon: FileQuestion, title: "Past Questions", desc: "Year-wise papers with solutions" },
            { href: "/ai-tutor", icon: Bot, title: "AI Tutor", desc: "Explain concepts step by step" },
            { href: "/academic-tools", icon: Calculator, title: "GPA Calculator", desc: "Configurable grading scales" },
          ].map((i) => (
            <Link key={i.href} href={i.href} className="card card-hover flex items-center gap-4 p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary dark:bg-primary/15"><i.icon className="h-5 w-5" /></span>
              <span><span className="block font-semibold text-sm">{i.title}</span><span className="block text-xs muted">{i.desc}</span></span>
            </Link>
          ))}
        </div>
      </section>

      {/* Universities */}
      <Section title="Browse by university" description="Each university keeps its own programs, semester structure and grading system." href="/universities">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {unis.map((u) => (
            <Link key={u.id} href={`/universities/${u.slug}`} className="card card-hover p-5 flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy text-white font-bold text-sm">{u.shortName.slice(0, 3)}</span>
              <span className="min-w-0">
                <span className="flex items-center gap-2"><span className="font-semibold truncate">{u.name}</span>{u.isFeatured && <Badge tone="blue">Primary</Badge>}</span>
                <span className="block text-xs muted mt-1 line-clamp-2">{u.description ?? u.location}</span>
              </span>
            </Link>
          ))}
        </div>
      </Section>

      {/* Branches */}
      <Section title="Browse by engineering branch" description="Civil and Computer Engineering are fully structured first; more branches are configurable by admins.">
        <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {branches.map((b) => (
            <Link key={b.id} href={`/notes?branch=${b.slug}`} className="card card-hover p-4 text-center">
              <span className="block font-medium text-sm">{b.name}</span>
              {b.isPriority ? <Badge tone="green" className="mt-2">Structured</Badge> : <span className="block text-[11px] muted mt-2">Configurable</span>}
            </Link>
          ))}
        </div>
      </Section>

      {/* Semesters */}
      {featured && (
        <Section title={`Explore by semester — ${featured.shortName}`} description="Jump straight to your semester's subjects, notes and past questions." href={`/universities/${featured.slug}`}>
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-4 lg:grid-cols-8">
            {Array.from({ length: 8 }, (_, i) => i + 1).map((n) => (
              <Link key={n} href={`/notes?university=${featured.slug}&semester=${n}`} className="card card-hover p-4 text-center">
                <span className="block text-2xl font-bold text-primary">{n}</span>
                <span className="block text-xs muted">Semester</span>
              </Link>
            ))}
          </div>
        </Section>
      )}

      {/* Recent notes */}
      <Section title="Recently uploaded notes" description="Approved by moderators. Demo records are labelled until real content is added." href="/notes">
        {recent.items.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{recent.items.slice(0, 4).map((r) => <ResourceCard key={r.resource.id} row={r} bookmarked={bookmarks.has(r.resource.id)} />)}</div>
        ) : (
          <EmptyRow text="No notes have been published yet. Be the first to contribute." href="/dashboard/contribute" cta="Contribute notes" />
        )}
      </Section>

      {/* Past questions */}
      <Section title="Popular past questions" href="/past-questions">
        {popularPq.items.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {popularPq.items.slice(0, 6).map((p) => (
              <Link key={p.pq.id} href={`/past-questions/${p.pq.id}`} className="card card-hover p-4 flex items-start gap-3">
                <span className="rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300 px-2.5 py-1 text-sm font-bold">{p.pq.examYear}</span>
                <span className="min-w-0"><span className="block font-medium text-sm line-clamp-2">{p.pq.title}</span><span className="block text-xs muted mt-0.5">{p.subject?.name ?? "—"} · {p.university?.shortName ?? ""} · {p.pq.examType}</span>{p.pq.isDemo && <DemoBadge />}</span>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyRow text="No past question papers published yet." href="/dashboard/contribute" cta="Upload a paper" />
        )}
      </Section>

      {/* Courses */}
      <Section title="Featured courses" href="/courses">
        {featuredCourses.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCourses.map((c) => (
              <Link key={c.id} href={`/courses/${c.slug}`} className="card card-hover overflow-hidden">
                <div className="h-28 bg-gradient-to-br from-navy to-primary flex items-center justify-center text-white"><PlayCircle className="h-10 w-10 opacity-80" /></div>
                <div className="p-4"><div className="flex items-center gap-2 mb-1"><Badge tone="gray" className="capitalize">{c.difficulty}</Badge>{c.isDemo && <DemoBadge />}</div><p className="font-semibold line-clamp-2">{c.title}</p><p className="text-xs muted mt-1">{c.instructorName ?? "Instructor"}</p></div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyRow text="No courses published yet." href="/courses" cta="View courses" />
        )}
      </Section>

      {/* AI + tools */}
      <section className="container-x mt-20 grid gap-6 lg:grid-cols-2">
        <div className="card p-6 sm:p-8 bg-navy text-white border-navy">
          <Bot className="h-8 w-8 text-blue-300" />
          <h2 className="mt-4 text-2xl font-bold">AI study assistant</h2>
          <p className="mt-2 text-sm text-blue-100/90">Ask engineering questions, get step-by-step solutions, summaries of your notes and auto-generated MCQs. Answers are clearly marked as AI-generated and never replace the official syllabus.</p>
          <div className="mt-6 flex flex-wrap gap-2"><ButtonLink href="/ai-tutor" variant="primary">Open AI Tutor</ButtonLink><ButtonLink href="/academic-tools/quiz" variant="ghost" className="text-white hover:bg-white/10">Generate a quiz</ButtonLink></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { href: "/academic-tools", icon: Calculator, t: "SGPA / CGPA calculator", d: "Configurable grading scales per university." },
            { href: "/nec", icon: Award, t: "NEC licence prep", d: "Discipline-wise practice MCQs with explanations." },
            { href: "/notices", icon: GraduationCap, t: "Notices & routines", d: "Exam routines, results and deadlines with sources." },
            { href: "/community", icon: MessageSquare, t: "Student community", d: "Ask and answer academic questions." },
          ].map((i) => (
            <Link key={i.href} href={i.href} className="card card-hover p-5"><i.icon className="h-6 w-6 text-primary" /><p className="mt-3 font-semibold text-sm">{i.t}</p><p className="text-xs muted mt-1">{i.d}</p></Link>
          ))}
        </div>
      </section>

      {/* Community preview */}
      <Section title="From the community" href="/community">
        {posts.length ? (
          <div className="grid gap-3 lg:grid-cols-3">
            {posts.map((p) => (
              <Link key={p.post.id} href={`/community/${p.post.id}`} className="card card-hover p-4"><p className="font-medium text-sm line-clamp-2">{p.post.title}</p><p className="text-xs muted mt-2">by {p.author}</p></Link>
            ))}
          </div>
        ) : (
          <EmptyRow text="No discussions yet. Start the first conversation." href="/community" cta="Go to community" />
        )}
      </Section>

      {/* Stats (real values) */}
      <section className="container-x mt-20">
        <div className="card grid grid-cols-2 md:grid-cols-4 divide-x divide-[var(--line)]">
          {[["Universities", stats.universities], ["Subjects mapped", stats.subjects], ["Published resources", stats.resources + stats.questions], ["Registered students", stats.students]].map(([l, v]) => (
            <div key={String(l)} className="p-6 text-center"><p className="text-3xl font-bold text-primary">{v}</p><p className="text-xs muted mt-1">{l}</p></div>
          ))}
        </div>
        <p className="text-center text-xs muted mt-3 inline-flex w-full justify-center items-center gap-1"><Building2 className="h-3 w-3" />Live figures from the database — nothing is fabricated.</p>
      </section>
    </>
  );
}

function Section({ title, description, href, children }: { title: string; description?: string; href?: string; children: React.ReactNode }) {
  return (
    <section className="container-x mt-20">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div><h2 className="text-xl sm:text-2xl font-bold tracking-tight">{title}</h2>{description && <p className="text-sm muted mt-1 max-w-2xl">{description}</p>}</div>
        {href && <Link href={href} className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1 shrink-0">View all <ArrowRight className="h-4 w-4" /></Link>}
      </div>
      {children}
    </section>
  );
}
function EmptyRow({ text, href, cta }: { text: string; href: string; cta: string }) {
  return <div className="card p-8 text-center"><p className="text-sm muted">{text}</p><ButtonLink href={href} variant="outline" size="sm" className="mt-4">{cta}</ButtonLink></div>;
}
function DashboardPreview({ stats }: { stats: { resources: number; questions: number; subjects: number; courses: number } }) {
  return (
    <div className="card p-4 sm:p-5 shadow-xl lg:ml-auto w-full max-w-md" aria-hidden>
      <div className="flex items-center justify-between mb-4"><span className="text-sm font-semibold">Semester overview</span><Badge tone="green">Live</Badge></div>
      <div className="grid grid-cols-2 gap-3">
        {[["Resources", stats.resources, BookOpen], ["Past papers", stats.questions, FileQuestion], ["Subjects", stats.subjects, Layers], ["Courses", stats.courses, PlayCircle]].map(([l, v, I]) => {
          const Icon = I as React.ComponentType<{ className?: string }>;
          return <div key={String(l)} className="rounded-lg border border-[var(--line)] p-3"><Icon className="h-4 w-4 text-primary" /><p className="mt-2 text-xl font-bold">{v as number}</p><p className="text-xs muted">{l as string}</p></div>;
        })}
      </div>
      <div className="mt-4 space-y-2">
        {["Data Structures & Algorithms", "Strength of Materials", "Engineering Mathematics III"].map((s, i) => (
          <div key={s} className="flex items-center gap-3 rounded-lg bg-background dark:bg-slate-800/50 px-3 py-2"><span className="h-2 w-2 rounded-full bg-primary" /><span className="text-xs flex-1 truncate">{s}</span><span className="h-1.5 w-16 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"><span className="block h-full bg-primary" style={{ width: `${[72, 45, 90][i]}%` }} /></span></div>
        ))}
      </div>
    </div>
  );
}
