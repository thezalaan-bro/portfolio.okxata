import Link from "next/link";
import { Bot, Calculator, FileText, Award, ListChecks } from "lucide-react";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { gradeScales, gradingSystems, savedGpaCalculations, universities } from "@/db/schema";
import { PageHeader } from "@/components/ui";
import { GpaCalculator } from "@/components/tools/gpa-calculator";
import { getCurrentUser } from "@/lib/auth/session";
export const metadata = { title: "Academic Tools — SGPA/CGPA Calculator" };
export default async function ToolsPage() {
  const user = await getCurrentUser();
  const [systems, scales, saved] = await Promise.all([
    db.select({ gs: gradingSystems, uni: { shortName: universities.shortName } }).from(gradingSystems).leftJoin(universities, eq(universities.id, gradingSystems.universityId)).orderBy(desc(gradingSystems.isDefault), asc(gradingSystems.name)),
    db.select().from(gradeScales).orderBy(asc(gradeScales.sortOrder)),
    user ? db.select().from(savedGpaCalculations).where(eq(savedGpaCalculations.userId, user.id)).orderBy(desc(savedGpaCalculations.createdAt)).limit(20) : Promise.resolve([]),
  ]);
  const sys = systems.map((s) => ({ id: s.gs.id, name: s.gs.name, description: s.gs.description, isVerified: s.gs.isVerified, universityShort: s.uni?.shortName ?? null, maxGradePoint: s.gs.maxGradePoint, scales: scales.filter((x) => x.gradingSystemId === s.gs.id).map((x) => ({ letter: x.letter, gradePoint: Number(x.gradePoint) })) }));
  return (
    <div className="container-x py-10">
      <PageHeader eyebrow="Academic tools" title="SGPA & CGPA Calculator" description="Grading systems differ between universities, so the calculator is fully configurable. Administrators maintain and verify each scale." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {[{ href: "/ai-tutor", icon: Bot, t: "AI Tutor" }, { href: "/academic-tools/summarizer", icon: FileText, t: "Notes Summarizer" }, { href: "/academic-tools/quiz", icon: ListChecks, t: "Quiz Generator" }, { href: "/nec", icon: Award, t: "NEC Preparation" }].map((i) => <Link key={i.href} href={i.href} className="card card-hover p-4 flex items-center gap-3 text-sm font-medium"><i.icon className="h-5 w-5 text-primary" />{i.t}</Link>)}
      </div>
      <h2 className="font-semibold text-lg mb-4 inline-flex items-center gap-2"><Calculator className="h-5 w-5 text-primary" />Calculator</h2>
      <GpaCalculator systems={sys} loggedIn={Boolean(user)} saved={saved.map((s) => ({ id: s.id, label: s.label, kind: s.kind, result: s.result, createdAt: s.createdAt.toISOString() }))} />
    </div>
  );
}
