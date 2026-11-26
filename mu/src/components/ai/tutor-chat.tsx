"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot, Send, Plus, Trash2, Copy, RefreshCw, User, Sparkles, MessageSquare } from "lucide-react";
import { Alert, Button, Textarea, Badge, Input } from "@/components/ui";
import { apiFetch } from "@/hooks/use-api";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";

type Msg = { id: string; role: string; content: string };
type Conv = { id: string; title: string; updatedAt: string };
type Ctx = { university?: string; branch?: string; semester?: string; subject?: string };

const suggestions = ["Explain Newton's second law with a worked numerical example", "Derive the bending moment equation for a simply supported beam", "Difference between stack and queue with C code", "Solve: ∫ x·e^x dx step by step", "Explain Kirchhoff's laws with a circuit example", "Give me a 7-day revision plan for Engineering Mathematics II"];

export function TutorChat({ loggedIn, initialContext, status }: { loggedIn: boolean; initialContext: Ctx; status: { configured: boolean; provider: string; model: string | null } }) {
  const router = useRouter();
  const toast = useToast();
  const [convs, setConvs] = useState<Conv[]>([]);
  const [convId, setConvId] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [ctx, setCtx] = useState<Ctx>(initialContext);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => { if (loggedIn) apiFetch<{ conversations: Conv[] }>("/api/ai/conversations").then((r) => setConvs(r.conversations)).catch(() => null); }, [loggedIn]);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);

  const open = async (id: string) => { const r = await apiFetch<{ messages: Msg[] }>(`/api/ai/conversations/${id}`); setConvId(id); setMsgs(r.messages); setErr(null); };
  const fresh = () => { setConvId(null); setMsgs([]); setErr(null); };
  const remove = async (id: string) => { await apiFetch(`/api/ai/conversations/${id}`, { method: "DELETE" }); setConvs((c) => c.filter((x) => x.id !== id)); if (convId === id) fresh(); };

  const send = async (text: string) => {
    if (!loggedIn) return router.push("/login?next=/ai-tutor");
    const t = text.trim(); if (!t || busy) return;
    setErr(null); setBusy(true); setInput("");
    setMsgs((m) => [...m, { id: `tmp-${Date.now()}`, role: "user", content: t }]);
    try {
      const r = await apiFetch<{ conversationId: string; message: Msg }>("/api/ai/chat", { method: "POST", json: { conversationId: convId, message: t, context: ctx } });
      setMsgs((m) => [...m, r.message]);
      if (!convId) { setConvId(r.conversationId); setConvs((c) => [{ id: r.conversationId, title: t.slice(0, 60), updatedAt: new Date().toISOString() }, ...c]); }
    } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); }
    finally { setBusy(false); }
  };
  const regenerate = () => { const last = [...msgs].reverse().find((m) => m.role === "user"); if (last) { setMsgs((m) => m.slice(0, m.map((x) => x.role).lastIndexOf("assistant"))); send(last.content); } };

  return (
    <div className="grid gap-4 lg:grid-cols-4 lg:h-[calc(100vh-11rem)]">
      <aside className="card p-3 flex flex-col lg:col-span-1 max-h-72 lg:max-h-none">
        <Button variant="outline" size="sm" onClick={fresh} className="w-full"><Plus className="h-4 w-4" />New chat</Button>
        <div className="mt-3 space-y-1 overflow-y-auto flex-1">
          {convs.length === 0 && <p className="text-xs muted px-2 py-4 text-center">{loggedIn ? "No conversations yet." : "Log in to save conversation history."}</p>}
          {convs.map((c) => (
            <div key={c.id} className={cn("group flex items-center gap-1 rounded-md px-2 py-1.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-800", convId === c.id && "bg-primary-light text-primary dark:bg-primary/15")}>
              <button onClick={() => open(c.id)} className="flex-1 truncate text-left inline-flex items-center gap-2"><MessageSquare className="h-3.5 w-3.5 shrink-0" />{c.title}</button>
              <button onClick={() => remove(c.id)} aria-label="Delete conversation" className="opacity-0 group-hover:opacity-100 muted hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          ))}
        </div>
        <div className="mt-3 border-t border-[var(--line)] pt-3 space-y-2">
          <p className="text-xs font-semibold muted uppercase">Academic context</p>
          {(["university", "branch", "semester", "subject"] as const).map((k) => <Input key={k} value={ctx[k] ?? ""} onChange={(e) => setCtx({ ...ctx, [k]: e.target.value })} placeholder={k[0].toUpperCase() + k.slice(1)} className="h-8 text-xs" aria-label={k} />)}
        </div>
      </aside>
      <section className="card flex flex-col lg:col-span-3 min-h-[60vh]">
        <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3">
          <div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-white"><Bot className="h-4 w-4" /></span><div><p className="text-sm font-semibold">AI Study Assistant</p><p className="text-[11px] muted">{status.configured ? `${status.provider} · ${status.model}` : "Not connected"}</p></div></div>
          <div className="flex items-center gap-2">{status.configured ? <Badge tone="green">Connected</Badge> : <Badge tone="amber">Not configured</Badge>}{msgs.length > 0 && <Button variant="ghost" size="sm" onClick={fresh}>Clear</Button>}</div>
        </div>
        {!status.configured && <Alert tone="amber" className="m-4 mb-0" title="AI provider not connected">An administrator must set <code>AI_API_KEY</code> (and optionally <code>AI_BASE_URL</code>, <code>AI_MODEL</code>) on the server. The interface is ready; responses will work once configured.</Alert>}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {msgs.length === 0 && (
            <div className="py-6 text-center">
              <Sparkles className="h-8 w-8 mx-auto text-primary" /><h2 className="mt-3 font-semibold">What would you like to understand today?</h2><p className="text-sm muted mt-1">Answers are AI-generated study aids — verify against your syllabus and textbooks.</p>
              <div className="mt-5 grid gap-2 sm:grid-cols-2 text-left">{suggestions.map((s) => <button key={s} onClick={() => send(s)} className="card card-hover p-3 text-sm">{s}</button>)}</div>
            </div>
          )}
          {msgs.map((m) => (
            <div key={m.id} className={cn("flex gap-3", m.role === "user" && "flex-row-reverse")}>
              <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", m.role === "user" ? "bg-primary text-white" : "bg-navy text-white")}>{m.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}</span>
              <div className={cn("max-w-[85%] rounded-xl px-4 py-3 text-sm", m.role === "user" ? "bg-primary text-white" : "bg-slate-50 dark:bg-slate-800/60")}>
                {m.role === "user" ? <p className="whitespace-pre-wrap">{m.content}</p> : <div className="prose-md"><ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown></div>}
                {m.role === "assistant" && <div className="mt-2 flex items-center gap-1 border-t border-[var(--line)] pt-2"><Badge tone="purple">AI-generated</Badge><button onClick={() => { navigator.clipboard.writeText(m.content); toast.push("Copied", "success"); }} className="ml-auto inline-flex items-center gap-1 text-xs muted hover:text-primary"><Copy className="h-3 w-3" />Copy</button><button onClick={regenerate} className="inline-flex items-center gap-1 text-xs muted hover:text-primary ml-2"><RefreshCw className="h-3 w-3" />Regenerate</button></div>}
              </div>
            </div>
          ))}
          {busy && <div className="flex gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-white"><Bot className="h-4 w-4" /></span><div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 px-4 py-3 text-sm muted animate-pulse">Thinking…</div></div>}
          {err && <Alert tone="red">{err}</Alert>}
          <div ref={bottom} />
        </div>
        <form className="border-t border-[var(--line)] p-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); send(input); }}>
          <Textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }} placeholder={loggedIn ? "Ask an engineering question… (Shift+Enter for new line)" : "Log in to chat with the AI tutor"} rows={2} className="min-h-0" aria-label="Message" />
          <Button type="submit" loading={busy} disabled={!input.trim()} aria-label="Send"><Send className="h-4 w-4" /></Button>
        </form>
      </section>
    </div>
  );
}
