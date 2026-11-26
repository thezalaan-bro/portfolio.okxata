import { NextRequest } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { savedGpaCalculations } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { gpaSaveSchema } from "@/lib/validation";
import { calculateSgpa } from "@/lib/utils/gpa";
export async function GET() {
  try { const user = await requireUser(); return ok({ items: await db.select().from(savedGpaCalculations).where(eq(savedGpaCalculations.userId, user.id)).orderBy(desc(savedGpaCalculations.createdAt)).limit(30) }); } catch (e) { return handleApiError(e); }
}
export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const data = gpaSaveSchema.parse(await req.json());
    const result = calculateSgpa(data.entries);
    const [row] = await db.insert(savedGpaCalculations).values({ userId: user.id, label: data.label, kind: data.kind, gradingSystemId: data.gradingSystemId ?? null, entries: data.entries, result: String(result) }).returning();
    return ok({ item: row });
  } catch (e) { return handleApiError(e); }
}
export async function DELETE(req: NextRequest) {
  try { const user = await requireUser(); const { id } = z.object({ id: z.string().uuid() }).parse(await req.json()); await db.delete(savedGpaCalculations).where(and(eq(savedGpaCalculations.id, id), eq(savedGpaCalculations.userId, user.id))); return ok({ success: true }); } catch (e) { return handleApiError(e); }
}
