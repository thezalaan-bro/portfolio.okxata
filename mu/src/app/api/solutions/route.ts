import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { questionSolutions } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { saveFile } from "@/lib/storage";
import { rateLimit } from "@/lib/utils/rate-limit";
export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    rateLimit(`solution:${user.id}`, 10, 3600_000);
    const fd = await req.formData();
    const data = z.object({ pastQuestionId: z.string().uuid(), title: z.string().trim().min(5).max(140), contentMarkdown: z.string().max(20000).optional() }).parse({ pastQuestionId: fd.get("pastQuestionId"), title: fd.get("title"), contentMarkdown: fd.get("contentMarkdown") ?? "" });
    const file = fd.get("file");
    let fileKey: string | undefined, fileName: string | undefined;
    if (file instanceof File && file.size > 0) { const s = await saveFile("submissions", file); fileKey = s.key; fileName = s.name; }
    if (!data.contentMarkdown?.trim() && !fileKey) return ok({ error: "Provide solution text or attach a PDF." }, { status: 400 });
    await db.insert(questionSolutions).values({ ...data, fileKey, fileName, contributedBy: user.id, solutionType: "student", status: "pending", isPublished: false });
    return ok({ success: true });
  } catch (e) { return handleApiError(e); }
}
