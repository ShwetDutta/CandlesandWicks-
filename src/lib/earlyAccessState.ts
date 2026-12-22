import { useEffect, useState, useSyncExternalStore } from 'react';

export type EarlyAccessState = 'closed' | 'preview' | 'live';
export type EarlyAccessResolvedStatus = EarlyAccessState | 'checking';

const STATUS_TIMEOUT_MS = 3000;

/**
 * Checks whether a hostname corresponds to local development or a private LAN address.
 */
export function isLocalHostname(hostname: string): boolean {
  const host = hostname.trim().toLowerCase();
  if (!host) return false;
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '[::1]'
  ) {
    return true;
  }
  if (host.endsWith('.local')) {
    return true;
  }
  if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) {
    return true;
  }
  if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(host)) {
    return true;
  }
  const match172 = /^172\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/.exec(host);
  if (match172) {
    const secondOctet = Number(match172[1]);
    if (secondOctet >= 16 && secondOctet <= 31) {
      return true;
    }
  }
  return false;
}

function parseConfiguredState(raw: string | undefined): EarlyAccessState | null {
  const normalized = raw?.trim().toLowerCase();
  if (normalized === 'closed' || normalized === 'preview' || normalized === 'live') {
    return normalized;
  }
  return null;
}

/**
 * Synchronous base resolver for initial/local determination:
 * - If VITE_EARLY_ACCESS_STATE is explicitly set: honor it, except "preview"
 *   is forced to "closed" on non-local hostnames.
 * - Otherwise: "preview" in DEV or local hostnames, "closed" in production SSR/default.
 */
export function resolveEarlyAccessState(hostnameOverride?: string): EarlyAccessState {
  const configured = parseConfiguredState(
    import.meta.env.VITE_EARLY_ACCESS_STATE as string | undefined
  );
  const runtimeHost =
    hostnameOverride ??
    (typeof window !== 'undefined' ? window.location.hostname : '');
  const isLocal = isLocalHostname(runtimeHost);

  if (configured === 'closed') {
    return 'closed';
  }
  if (configured === 'live') {
    return 'live';
  }
  if (configured === 'preview') {
    return isLocal ? 'preview' : 'closed';
  }

  return import.meta.env.DEV || isLocal ? 'preview' : 'closed';
}

const subscribeNoop = () => () => {};
const getClientBaseState = () =>
  resolveEarlyAccessState(
    typeof window !== 'undefined' ? window.location.hostname : ''
  );
const getServerBaseState = (): EarlyAccessState => 'closed';

/**
 * Determines whether the client needs to query GET /api/early-access/status.
 * On localhost/dev preview or explicit VITE_EARLY_ACCESS_STATE=closed, skips network.
 * On production hosts (unless explicitly closed), defers to /api/early-access/status.
 */
function shouldFetchServerStatus(hostname: string): boolean {
  const configured = parseConfiguredState(
    import.meta.env.VITE_EARLY_ACCESS_STATE as string | undefined
  );
  if (configured === 'closed') return false;
  if (configured === 'live') return true;
  if (configured === 'preview' && isLocalHostname(hostname)) return false;
  return !import.meta.env.DEV && !isLocalHostname(hostname);
}

/**
 * Hydration-safe status hook for /waitlist and /waitlist/thank-you:
 * - SSR returns "closed" (zero form inputs ever prerendered)
 * - Local dev / localhost defaults to "preview"
 * - Production hosts start in "checking" (neutral skeleton) and confirm via
 *   GET /api/early-access/status with a 3-second timeout, defaulting to "closed" on error.
 */
export function useEarlyAccessStatus(): EarlyAccessResolvedStatus {
  const baseState = useSyncExternalStore(
    subscribeNoop,
    getClientBaseState,
    getServerBaseState
  );

  const needsServerCheck =
    typeof window !== 'undefined' &&
    shouldFetchServerStatus(window.location.hostname);

  const [serverState, setServerState] = useState<'checking' | 'closed' | 'live'>(
    () => (needsServerCheck ? 'checking' : baseState === 'live' ? 'live' : 'closed')
  );

  useEffect(() => {
    if (!needsServerCheck) {
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => {
      controller.abort();
    }, STATUS_TIMEOUT_MS);

    const supabaseUrl =
      (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim().replace(/\/+$/, '') ?? '';
    const supabaseKey =
      (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ?? '';

    const statusUrl =
      supabaseUrl && supabaseKey
        ? `${supabaseUrl}/functions/v1/waitlist?action=status`
        : '/api/early-access/status';

    fetch(statusUrl, {
      method: 'GET',
      cache: 'no-store',
      headers: supabaseUrl && supabaseKey ? { apikey: supabaseKey } : undefined,
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) return 'closed' as const;
        const data = (await res.json().catch(() => null)) as { state?: string } | null;
        return data?.state === 'live' ? ('live' as const) : ('closed' as const);
      })
      .catch(() => 'closed' as const)
      .then((resolved) => {
        if (!cancelled) {
          setServerState(resolved);
        }
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [needsServerCheck]);

  if (!needsServerCheck) {
    return baseState;
  }

  return serverState;
}
