import { NextRequest, NextResponse } from "next/server";
import { mimeFor, readFile } from "@/lib/storage";
export async function GET(_: NextRequest, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[\w.-]+$/.test(name)) return new NextResponse("Bad request", { status: 400 });
  try {
    const buf = await readFile(`avatars/${name}`);
    return new NextResponse(new Uint8Array(buf), { headers: { "Content-Type": mimeFor(name.split(".").pop()), "Cache-Control": "public, max-age=86400" } });
  } catch { return new NextResponse("Not found", { status: 404 }); }
}
