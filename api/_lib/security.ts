import { createHash } from 'node:crypto';
import type { ServerEnv } from './config.js';

export const MAX_REQUEST_BYTES = 10 * 1024; // 10 KB

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export async function readJsonBodyWithLimit(
  request: Request,
  maxBytes = MAX_REQUEST_BYTES
): Promise<{ ok: true; data: unknown } | { ok: false; status: number; error: string }> {
  const lenHeader = request.headers.get('content-length');
  if (lenHeader) {
    const parsedLen = Number(lenHeader);
    if (Number.isFinite(parsedLen) && parsedLen > maxBytes) {
      return { ok: false, status: 413, error: 'Request payload is too large.' };
    }
  }

  let text = '';
  try {
    text = await request.text();
  } catch {
    return { ok: false, status: 400, error: 'Invalid request body.' };
  }

  if (Buffer.byteLength(text, 'utf8') > maxBytes) {
    return { ok: false, status: 413, error: 'Request payload is too large.' };
  }

  if (!text.trim()) {
    return { ok: false, status: 400, error: 'Empty request body.' };
  }

  try {
    return { ok: true, data: JSON.parse(text) as unknown };
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON payload.' };
  }
}

export function resolveRequestOrigin(request: Request): string {
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  if (forwardedProto && forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  const host = request.headers.get('host')?.trim();
  if (host) {
    const proto = forwardedProto || (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');
    return `${proto}://${host}`;
  }
  try {
    return new URL(request.url).origin;
  } catch {
    return 'https://candlesandwicks.si';
  }
}

export function isAllowedOrigin(request: Request, env: ServerEnv): boolean {
  const secFetchSite = request.headers.get('sec-fetch-site')?.trim().toLowerCase();
  if (secFetchSite === 'cross-site') {
    return false;
  }

  const rawOrigin = request.headers.get('origin')?.trim();
  if (!rawOrigin) {
    return true;
  }

  let parsedOrigin: string;
  try {
    parsedOrigin = new URL(rawOrigin).origin.toLowerCase();
  } catch {
    return false;
  }

  const allowed = new Set<string>([
    'https://candlesandwicks.si',
    'https://www.candlesandwicks.si',
  ]);

  try {
    allowed.add(new URL(resolveRequestOrigin(request)).origin.toLowerCase());
  } catch {
    // ignore
  }

  if (env.ALLOWED_ORIGINS) {
    for (const item of env.ALLOWED_ORIGINS.split(',')) {
      const trimmed = item.trim();
      if (!trimmed) continue;
      try {
        allowed.add(new URL(trimmed).origin.toLowerCase());
      } catch {
        // ignore invalid configured origin
      }
    }
  }

  return allowed.has(parsedOrigin);
}

interface RateBucket {
  count: number;
  resetAt: number;
}

export class InMemoryRateLimiter {
  private readonly buckets = new Map<string, RateBucket>();
  private readonly limit: number;
  private readonly windowMs: number;

  constructor(limit = 10, windowMs = 10 * 60 * 1000) {
    this.limit = limit;
    this.windowMs = windowMs;
  }

  check(key: string, nowMs = Date.now()): { allowed: boolean; retryAfterSec: number } {
    if (this.buckets.size > 5000) {
      for (const [k, v] of this.buckets.entries()) {
        if (v.resetAt <= nowMs) this.buckets.delete(k);
      }
    }

    const current = this.buckets.get(key);
    if (!current || current.resetAt <= nowMs) {
      this.buckets.set(key, { count: 1, resetAt: nowMs + this.windowMs });
      return { allowed: true, retryAfterSec: 0 };
    }

    if (current.count >= this.limit) {
      const retryAfterSec = Math.max(1, Math.ceil((current.resetAt - nowMs) / 1000));
      return { allowed: false, retryAfterSec };
    }

    current.count += 1;
    return { allowed: true, retryAfterSec: 0 };
  }
}

export function getHashedIpKey(request: Request, salt: string): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const realIp = request.headers.get('x-real-ip')?.trim();
  const rawIp = forwarded || realIp || 'unknown';
  return createHash('sha256').update(`${salt}:${rawIp}`).digest('hex');
}

export async function verifyTurnstileToken(
  token: string,
  secretKey: string,
  fetchImpl: typeof fetch = fetch
): Promise<boolean> {
  if (!secretKey) return true;
  if (!token) return false;

  try {
    const form = new URLSearchParams();
    form.set('secret', secretKey);
    form.set('response', token);

    const res = await fetchImpl(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form.toString(),
      }
    );
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}
