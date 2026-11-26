import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { academicPrograms, semesters } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { audit } from "@/lib/services/audit";
import { ordinal, slugify } from "@/lib/utils";
/** Create a program with N semesters for a university+branch (supports syllabus versions). */
export async function POST(req: NextRequest) {
  try {
    const admin = await requireRole("admin");
    const d = z.object({ universityId: z.string().uuid(), branchId: z.string().uuid(), name: z.string().min(3).max(160), semesterCount: z.coerce.number().int().min(1).max(12).default(8), syllabusVersion: z.string().min(1).max(30).default("current"), degreeLevel: z.string().max(30).default("bachelor") }).parse(await req.json());
    const [p] = await db.insert(academicPrograms).values({ ...d, slug: slugify(d.name) }).returning();
    await db.insert(semesters).values(Array.from({ length: d.semesterCount }, (_, i) => ({ programId: p.id, number: i + 1, name: `${ordinal(i + 1)} Semester` })));
    await audit(admin.id, "program.create", "program", p.id);
    return ok({ id: p.id });
  } catch (e) { return handleApiError(e); }
}
