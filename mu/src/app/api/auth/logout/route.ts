import { destroySession } from "@/lib/auth/session";
import { ok } from "@/lib/auth/api";
export async function POST() {
  await destroySession();
  return ok({ success: true });
}
