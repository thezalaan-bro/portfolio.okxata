import { NextRequest } from "next/server";
import { db } from "@/db";
import { searchHistory } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/auth/api";
import { globalSearch } from "@/lib/services/search";
export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get("q") ?? "";
    const type = req.nextUrl.searchParams.get("type") ?? undefined;
    const hits = await globalSearch(q, 30, type);
    const user = await getCurrentUser();
    if (user && q.trim().length >= 3 && req.nextUrl.searchParams.get("record") === "1") await db.insert(searchHistory).values({ userId: user.id, query: q.trim() });
    return ok({ hits });
  } catch (e) { return handleApiError(e); }
}
