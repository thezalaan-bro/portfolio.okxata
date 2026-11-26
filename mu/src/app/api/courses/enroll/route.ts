import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { courseEnrollments } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const { courseId } = z.object({ courseId: z.string().uuid() }).parse(await req.json());
    await db.insert(courseEnrollments).values({ courseId, userId: user.id }).onConflictDoNothing();
    return ok({ success: true });
  } catch (e) { return handleApiError(e); }
}
