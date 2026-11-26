"use client";
import { Bookmark } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/hooks/use-api";
import { useToast } from "@/components/ui/toast";

export function BookmarkButton({ targetType, targetId, initial = false, className, label }: { targetType: string; targetId: string; initial?: boolean; className?: string; label?: boolean }) {
  const [on, setOn] = useState(initial);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const toast = useToast();
  const toggle = async () => {
    setBusy(true);
    try {
      const r = await apiFetch<{ bookmarked: boolean }>("/api/bookmarks", { method: "POST", json: { targetType, targetId } });
      setOn(r.bookmarked);
      toast.push(r.bookmarked ? "Saved to bookmarks" : "Removed from bookmarks", "success");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed";
      if (msg.toLowerCase().includes("log in")) router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      else toast.push(msg, "error");
    } finally {
      setBusy(false);
    }
  };
  return (
    <button onClick={toggle} disabled={busy} aria-pressed={on} aria-label={on ? "Remove bookmark" : "Bookmark"} className={cn("inline-flex items-center gap-1.5 rounded-lg p-1.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-800", on ? "text-primary" : "muted", className)}>
      <Bookmark className={cn("h-4 w-4", on && "fill-current")} />{label && (on ? "Saved" : "Save")}
    </button>
  );
}
