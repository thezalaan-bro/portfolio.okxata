import { NextRequest } from "next/server";
import { db } from "@/db";
import { resourceReports } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { reportSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/utils/rate-limit";
export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    rateLimit(`report:${user.id}`, 10, 3600_000);
    const data = reportSchema.parse(await req.json());
    await db.insert(resourceReports).values({ ...data, reporterId: user.id });
    return ok({ success: true });
  } catch (e) { return handleApiError(e); }
}
