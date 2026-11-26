"use client";
import { useState } from "react";

export async function apiFetch<T = unknown>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, ...rest } = init ?? {};
  const res = await fetch(url, {
    ...rest,
    headers: { ...(json !== undefined ? { "Content-Type": "application/json" } : {}), ...(rest.headers ?? {}) },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok || data?.error) throw new Error(data?.error ?? `Request failed (${res.status})`);
  return data;
}

export function useMutation<TArgs, TRes = unknown>(fn: (args: TArgs) => Promise<TRes>) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async (args: TArgs): Promise<TRes | undefined> => {
    setLoading(true);
    setError(null);
    try {
      return await fn(args);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      return undefined;
    } finally {
      setLoading(false);
    }
  };
  return { run, loading, error, setError };
}
