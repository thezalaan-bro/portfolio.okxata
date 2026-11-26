"use client";
import { Button, ButtonLink } from "@/components/ui";
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6"><h1 className="text-xl font-semibold">Something went wrong</h1><p className="muted text-sm mt-1 max-w-md">{error.message || "An unexpected error occurred."}</p>{error.digest && <p className="text-xs muted mt-1">Ref: {error.digest}</p>}<div className="mt-6 flex gap-2"><Button onClick={reset}>Try again</Button><ButtonLink href="/" variant="outline">Go home</ButtonLink></div></div>;
}
