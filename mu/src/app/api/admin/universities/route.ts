import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { universities } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { audit } from "@/lib/services/audit";
import { slugify } from "@/lib/utils";
const schema = z.object({ name: z.string().min(3).max(160), shortName: z.string().min(1).max(20), description: z.string().max(1000).optional().or(z.literal("")), websiteUrl: z.string().url().optional().or(z.literal("")), location: z.string().max(120).optional().or(z.literal("")) });
export async function POST(req: NextRequest) {
  try { const admin = await requireRole("admin"); const d = schema.parse(await req.json()); const [u] = await db.insert(universities).values({ ...d, slug: slugify(d.name), description: d.description || null, websiteUrl: d.websiteUrl || null, location: d.location || null }).returning(); await audit(admin.id, "university.create", "university", u.id); return ok({ id: u.id }); } catch (e) { return handleApiError(e); }
}
export async function PATCH(req: NextRequest) {
  try { const admin = await requireRole("admin"); const { id, ...d } = z.object({ id: z.string().uuid(), isActive: z.boolean().optional(), isFeatured: z.boolean().optional() }).parse(await req.json()); await db.update(universities).set({ ...d, updatedAt: new Date() }).where(eq(universities.id, id)); await audit(admin.id, "university.update", "university", id, d); return ok({ success: true }); } catch (e) { return handleApiError(e); }
}
