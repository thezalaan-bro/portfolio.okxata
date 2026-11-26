import { NextRequest } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { academicPrograms, semesters, subjects } from "@/db/schema";
import { handleApiError, ok } from "@/lib/auth/api";
/** Cascading options for forms: programs for university+branch → semesters → subjects */
export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const universityId = sp.get("universityId");
    const branchId = sp.get("branchId");
    if (!universityId || !branchId) return ok({ programs: [] });
    const programs = await db.select().from(academicPrograms).where(and(eq(academicPrograms.universityId, universityId), eq(academicPrograms.branchId, branchId), eq(academicPrograms.isActive, true)));
    const out = [];
    for (const p of programs) {
      const sems = await db.select().from(semesters).where(eq(semesters.programId, p.id)).orderBy(asc(semesters.number));
      const semsOut = [];
      for (const s of sems) {
        const subs = await db.select({ id: subjects.id, name: subjects.name, code: subjects.code }).from(subjects).where(eq(subjects.semesterId, s.id)).orderBy(asc(subjects.name));
        semsOut.push({ id: s.id, number: s.number, name: s.name, subjects: subs });
      }
      out.push({ id: p.id, name: p.name, syllabusVersion: p.syllabusVersion, semesters: semsOut });
    }
    return ok({ programs: out });
  } catch (e) { return handleApiError(e); }
}
