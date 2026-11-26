"use client";
import { Flag } from "lucide-react";
import { useState } from "react";
import { Button, Textarea } from "@/components/ui";
import { apiFetch, useMutation } from "@/hooks/use-api";
import { useToast } from "@/components/ui/toast";

export function ReportButton({ targetType, targetId }: { targetType: string; targetId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const toast = useToast();
  const m = useMutation(async () => apiFetch("/api/reports", { method: "POST", json: { targetType, targetId, reason } }));
  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}><Flag className="h-4 w-4" />Report</Button>
      {open && (
        <div role="dialog" aria-modal="true" aria-labelledby="report-title" className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/40 p-4" onClick={() => setOpen(false)}>
          <div className="card w-full max-w-md p-5" onClick={(e) => e.stopPropagation()}>
            <h3 id="report-title" className="font-semibold">Report this content</h3>
            <p className="text-xs muted mt-1 mb-3">Tell moderators what is wrong (copyright, incorrect document, inappropriate content…).</p>
            <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Describe the issue" minLength={5} />
            {m.error && <p className="text-xs text-red-600 mt-2">{m.error}</p>}
            <div className="mt-4 flex justify-end gap-2"><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button loading={m.loading} onClick={async () => { const r = await m.run(undefined); if (r) { toast.push("Report submitted. Thank you.", "success"); setOpen(false); setReason(""); } }}>Submit report</Button></div>
          </div>
        </div>
      )}
    </>
  );
}
