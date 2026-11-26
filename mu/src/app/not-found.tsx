import { ButtonLink } from "@/components/ui";
import { Logo } from "@/components/layout/logo";
export default function NotFound() {
  return <div className="min-h-screen flex flex-col items-center justify-center text-center p-6"><Logo /><p className="mt-8 text-6xl font-bold text-primary">404</p><h1 className="mt-2 text-xl font-semibold">Page not found</h1><p className="muted text-sm mt-1 max-w-sm">The page may have been moved, unpublished, or you may not have permission to view it.</p><div className="mt-6 flex gap-2"><ButtonLink href="/">Go home</ButtonLink><ButtonLink href="/search" variant="outline">Search</ButtonLink></div></div>;
}
