// Simple in-memory sliding window limiter. For multi-instance deployments swap for Redis/Upstash.
const buckets = new Map<string, number[]>();

export class RateLimitError extends Error {
  name = "RateLimitError";
}

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const arr = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= limit) {
    throw new RateLimitError("Too many requests. Please slow down and try again shortly.");
  }
  arr.push(now);
  buckets.set(key, arr);
}
