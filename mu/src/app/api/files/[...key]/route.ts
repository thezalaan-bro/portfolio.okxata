import { NextRequest, NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { notices, pastQuestions, questionSolutions, resources } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth/session";
import { isAdmin } from "@/lib/permissions";
import { mimeFor, readFile } from "@/lib/storage";

/**
 * Authorised file delivery. Every file key must be referenced by a DB row that is either
 * published/approved, owned by the requester, or the requester is an admin.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ key: string[] }> }) {
  const { key: parts } = await params;
  const key = parts.join("/");
  const sp = req.nextUrl.searchParams;
  const user = await getCurrentUser();
  const admin = isAdmin(user?.role);
  const download = sp.get("download") === "1";

  let allowed = false;
  let filename = key.split("/").pop() ?? "file";

  if (sp.get("resource")) {
    const [r] = await db.select().from(resources).where(eq(resources.id, sp.get("resource")!));
    if (r && r.fileKey === key && !r.deletedAt && ((r.status === "approved" && r.isPublished) || admin || (user && user.id === r.uploadedBy))) {
      allowed = true;
      filename = r.fileName ?? filename;
      if (download) await db.update(resources).set({ downloadCount: sql`${resources.downloadCount} + 1` }).where(eq(resources.id, r.id));
    }
  } else if (sp.get("question")) {
    const [q] = await db.select().from(pastQuestions).where(eq(pastQuestions.id, sp.get("question")!));
    if (q && q.fileKey === key && !q.deletedAt && ((q.status === "approved" && q.isPublished) || admin || (user && user.id === q.uploadedBy))) {
      allowed = true;
      filename = q.fileName ?? filename;
      if (download) await db.update(pastQuestions).set({ downloadCount: sql`${pastQuestions.downloadCount} + 1` }).where(eq(pastQuestions.id, q.id));
    }
  } else if (sp.get("solution")) {
    const [s] = await db.select().from(questionSolutions).where(eq(questionSolutions.id, sp.get("solution")!));
    if (s && s.fileKey === key && ((s.status === "approved" && s.isPublished) || admin || (user && user.id === s.contributedBy))) { allowed = true; filename = s.fileName ?? filename; }
  } else if (sp.get("notice")) {
    const [n] = await db.select().from(notices).where(eq(notices.id, sp.get("notice")!));
    if (n && n.attachmentKey === key && (n.isPublished || admin)) { allowed = true; filename = n.attachmentName ?? filename; }
  }

  if (!allowed) return NextResponse.json({ error: user ? "You do not have access to this file." : "Please log in." }, { status: user ? 403 : 401 });
  try {
    const buf = await readFile(key);
    const ext = key.split(".").pop();
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        "Content-Type": mimeFor(ext),
        "Content-Length": String(buf.length),
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${encodeURIComponent(filename)}"`,
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "File not found on storage." }, { status: 404 });
  }
}
