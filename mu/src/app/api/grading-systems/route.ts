import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { gradeScales, gradingSystems, universities } from "@/db/schema";
import { handleApiError, ok } from "@/lib/auth/api";
export async function GET() {
  try {
    const systems = await db.select({ gs: gradingSystems, uni: { shortName: universities.shortName } }).from(gradingSystems).leftJoin(universities, eq(universities.id, gradingSystems.universityId)).orderBy(asc(gradingSystems.name));
    const scales = await db.select().from(gradeScales).orderBy(asc(gradeScales.sortOrder));
    return ok({ systems: systems.map((s) => ({ ...s.gs, universityShort: s.uni?.shortName ?? null, scales: scales.filter((x) => x.gradingSystemId === s.gs.id).map((x) => ({ letter: x.letter, gradePoint: Number(x.gradePoint), minPercent: x.minPercent ? Number(x.minPercent) : null, maxPercent: x.maxPercent ? Number(x.maxPercent) : null })) })) });
  } catch (e) { return handleApiError(e); }
}
