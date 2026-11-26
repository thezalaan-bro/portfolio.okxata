import { asc } from "drizzle-orm";
import { db } from "@/db";
import { semesters, subjects, universities } from "@/db/schema";
import { PageHeader } from "@/components/ui";
import { AcademicAdmin } from "@/components/admin/academic-admin";
import { listAllPrograms, listBranches } from "@/lib/services/academic";
export default async function AcademicPage() {
  const [unis, branches, programs, sems, subs] = await Promise.all([db.select().from(universities).orderBy(asc(universities.sortOrder)), listBranches(), listAllPrograms(), db.select().from(semesters).orderBy(asc(semesters.number)), db.select().from(subjects).orderBy(asc(subjects.name))]);
  return <div><PageHeader title="Academic structure" description="Universities → programs (with syllabus versions) → semesters → subjects. Each university is configured independently." /><AcademicAdmin universities={unis.map((u) => ({ id: u.id, name: u.name, isActive: u.isActive, isFeatured: u.isFeatured }))} branches={branches.map((b) => ({ id: b.id, name: b.name }))} programs={programs.map(({ program, branch }) => ({ id: program.id, name: program.name, syllabusVersion: program.syllabusVersion, isCurrent: program.isCurrent, universityId: program.universityId, branchName: branch.name, semesters: sems.filter((s) => s.programId === program.id).map((s) => ({ id: s.id, number: s.number, name: s.name, subjects: subs.filter((x) => x.semesterId === s.id).map((x) => ({ id: x.id, name: x.name, code: x.code, creditHours: x.creditHours, isElective: x.isElective })) })) }))} /></div>;
}
