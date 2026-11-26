import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { profileSchema } from "@/lib/validation";
import { saveFile } from "@/lib/storage";

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireUser();
    const ct = req.headers.get("content-type") ?? "";
    if (ct.includes("multipart/form-data")) {
      const fd = await req.formData();
      const file = fd.get("avatar");
      if (file instanceof File && file.size > 0) {
        if (!["image/png", "image/jpeg"].includes(file.type) || file.size > 2 * 1024 * 1024) return ok({ error: "Avatar must be PNG/JPG under 2 MB." }, { status: 400 });
        const s = await saveFile("avatars", file);
        await db.update(users).set({ avatarUrl: `/api/avatars/${s.key.split("/").pop()}` }).where(eq(users.id, user.id));
      }
      return ok({ success: true });
    }
    const data = profileSchema.parse(await req.json());
    await db.update(users).set({ displayName: data.displayName, bio: data.bio || null, universityId: data.universityId || null, branchId: data.branchId || null, programId: data.programId || null, semesterNumber: data.semesterNumber ?? null, updatedAt: new Date() }).where(eq(users.id, user.id));
    return ok({ success: true });
  } catch (e) { return handleApiError(e); }
}
