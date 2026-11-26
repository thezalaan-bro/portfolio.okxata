"use client";
import { useEffect } from "react";
export function ViewTracker({ targetType, targetId }: { targetType: string; targetId: string }) {
  useEffect(() => {
    fetch("/api/views", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ targetType, targetId }), keepalive: true }).catch(() => null);
  }, [targetType, targetId]);
  return null;
}
