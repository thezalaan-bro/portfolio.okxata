import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError } from "./session";

export function handleApiError(err: unknown) {
  if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
  if (err instanceof ZodError) {
    const first = err.issues[0];
    return NextResponse.json(
      { error: first ? `${first.path.join(".") || "input"}: ${first.message}` : "Invalid input", issues: err.issues },
      { status: 400 },
    );
  }
  if (err instanceof Error && err.name === "RateLimitError") return NextResponse.json({ error: err.message }, { status: 429 });
  console.error("[api]", err);
  const message = err instanceof Error ? err.message : "Unexpected server error";
  return NextResponse.json({ error: message }, { status: 500 });
}

export const ok = <T>(data: T, init?: ResponseInit) => NextResponse.json(data, init);
