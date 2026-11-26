import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5 font-semibold", className)} aria-label="Note Of MU — Home">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-white dark:bg-primary">
        <GraduationCap className="h-5 w-5" />
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className="block text-[15px] tracking-tight">Note Of MU</span>
          <span className="block text-[10px] font-medium uppercase tracking-widest muted">Engineering Learning Hub</span>
        </span>
      )}
    </Link>
  );
}
