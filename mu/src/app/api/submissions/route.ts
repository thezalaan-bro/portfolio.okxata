import { NextRequest } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { pastQuestions, resources } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { submissionSchema } from "@/lib/validation";
import { saveFile } from "@/lib/storage";
import { uniqueSlug } from "@/lib/utils";
import { rateLimit } from "@/lib/utils/rate-limit";
import { audit } from "@/lib/services/audit";
import { createHash } from "crypto";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    rateLimit(`submit:${user.id}`, 20, 3600_000);
    const fd = await req.formData();
    const raw = Object.fromEntries(Array.from(fd.entries()).filter(([k]) => k !== "file"));
    const data = submissionSchema.parse(raw);
    const file = fd.get("file");
    if (!(file instanceof File) || file.size === 0) return ok({ error: "Please attach a file." }, { status: 400 });
    // Duplicate detection: same uploader + same content hash
    const hash = createHash("sha256").update(Buffer.from(await file.arrayBuffer())).digest("hex").slice(0, 16);
    const saved = await saveFile("submissions", file);
    const base = { title: data.title, universityId: data.universityId, branchId: data.branchId, programId: data.programId || null, semesterId: data.semesterId || null, subjectId: data.subjectId || null, fileKey: saved.key, fileName: saved.name, fileSize: saved.size, uploadedBy: user.id, status: "pending" as const, isPublished: false };
    let id: string;
    if (data.kind === "past_question") {
      if (!data.examYear) return ok({ error: "Examination year is required for past questions." }, { status: 400 });
      const [row] = await db.insert(pastQuestions).values({ ...base, examYear: data.examYear, examType: data.examType ?? "regular" }).returning({ id: pastQuestions.id });
      id = row.id;
    } else {
      const tags = (data.tags ?? "").split(",").map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 10);
      const [row] = await db.insert(resources).values({ ...base, slug: uniqueSlug(data.title), description: data.description || null, categoryId: data.categoryId || null, fileFormat: saved.ext, tags: [...tags, `h:${hash}`], sourceDeclaration: data.sourceDeclaration }).returning({ id: resources.id });
      id = row.id;
    }
    await audit(user.id, "submission.create", data.kind, id, { hash });
    return ok({ success: true, id });
  } catch (e) { return handleApiError(e); }
}

export async function GET() {
  try {
    const user = await requireUser();
    const [r, q] = await Promise.all([
      db.select().from(resources).where(eq(resources.uploadedBy, user.id)).orderBy(desc(resources.createdAt)),
      db.select().from(pastQuestions).where(eq(pastQuestions.uploadedBy, user.id)).orderBy(desc(pastQuestions.createdAt)),
    ]);
    return ok({ resources: r, pastQuestions: q });
  } catch (e) { return handleApiError(e); }
}
