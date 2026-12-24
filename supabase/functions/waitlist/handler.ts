import { renderCancellationEmail, renderWelcomeEmail } from './welcomeEmail.ts';

export const MAX_BODY_BYTES = 10 * 1024;
export const TOKEN_TTL_MS = 30 * 60 * 1000;
export const UNSUB_TOKEN_TTL_MS = 180 * 24 * 60 * 60 * 1000;
export const RATE_LIMIT_MAX = 10;
export const RATE_LIMIT_WINDOW_SEC = 600;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const WHATSAPP_WITH_CODE_RE = /^\+\d{1,4}[\s-]?\d{6,15}$/;
export const ALLOWED_EXPERIENCES = new Set(['', 'none', 'lt1', '1to3', '3plus']);
export const ALLOWED_GOALS = new Set(['', 'learn', 'software', 'both']);
export const ALLOWED_INVOLVEMENTS = new Set(['', 'learn', 'share', 'shape']);
export const GENERIC_ERROR = 'Something went wrong on our side. Please try again in a moment.';
export const SITE_ORIGIN = 'https://candlesandwicks.si';

export interface QueryResult<T = unknown> {
  data?: T | null;
  error: { code?: string } | null;
}

export interface WaitlistSelectChain {
  eq(column: string, value: string): {
    maybeSingle<T = Record<string, unknown>>(): Promise<QueryResult<T>>;
  };
}

export interface WaitlistTableClient {
  select(columns: string): WaitlistSelectChain;
  insert(values: Record<string, unknown>): {
    select(columns: string): {
      single<T = { id: string }>(): Promise<QueryResult<T>>;
    };
  };
  update(values: Record<string, unknown>): {
    eq(column: string, value: string): Promise<QueryResult>;
  };
}

export interface WaitlistDbClient {
  from(table: 'waitlist_registrations'): WaitlistTableClient;
  rpc(fn: string, params: Record<string, unknown>): Promise<QueryResult<boolean>>;
}

export type WaitlistRealtimeAction =
  | 'register'
  | 'profile'
  | 'unsubscribe'
  | 'cancel-waitlist'
  | 'resubscribe'
  | 'rejoin';

export interface WaitlistHandlerDeps {
  createDbClient: (supabaseUrl: string, serviceKey: string) => WaitlistDbClient;
  getEnv: (name: string) => string | undefined;
  fetchFn?: typeof fetch;
  nowFn?: () => number;
  logError?: (event: string, meta?: Record<string, unknown>) => void;
  broadcastUpdate?: (action: WaitlistRealtimeAction) => Promise<void>;
}

export function buildCorsHeaders(
  req: Request,
  getEnv: (name: string) => string | undefined
): Record<string, string> {
  const origin = req.headers.get('origin')?.trim() ?? '';
  let allowOrigin = SITE_ORIGIN;

  if (origin) {
    try {
      const parsed = new URL(origin);
      const host = parsed.hostname.toLowerCase();
      const extraAllowed = (getEnv('ALLOWED_ORIGINS') ?? '')
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);

      if (
        host === 'candlesandwicks.si' ||
        host === 'www.candlesandwicks.si' ||
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host.endsWith('.vercel.app') ||
        extraAllowed.includes(parsed.origin.toLowerCase())
      ) {
        allowOrigin = parsed.origin;
      }
    } catch {
      // keep default origin
    }
  }

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    Vary: 'Origin',
  };
}

function json(
  req: Request,
  getEnv: (name: string) => string | undefined,
  data: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...buildCorsHeaders(req, getEnv),
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function renderBrandedHtmlDocument(options: {
  title: string;
  eyebrow: string;
  heading: string;
  bodyHtml: string;
}): string {
  const { title, eyebrow, heading, bodyHtml } = options;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#0A0D11" />
  <meta name="robots" content="noindex, nofollow" />
  <title>${title} | Candles &amp; Wicks</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100dvh;
      background-color: #0A0D11;
      color: #E6EAEE;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px 16px;
      -webkit-font-smoothing: antialiased;
    }
    .frame {
      width: 100%;
      max-width: 560px;
      background: #12161A;
      border: 1px solid rgba(201, 209, 217, 0.16);
      border-radius: 6px;
      padding: 36px 28px;
    }
    .eyebrow {
      margin: 0 0 10px 0;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 11px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #2CF5A8;
    }
    h1 {
      margin: 0 0 16px 0;
      font-family: Georgia, "Times New Roman", serif;
      font-weight: 400;
      font-size: 32px;
      line-height: 1.15;
      color: #E6EAEE;
    }
    p {
      margin: 0 0 14px 0;
      font-size: 16px;
      line-height: 1.65;
      color: #C9CED6;
    }
    .muted {
      font-size: 14px;
      color: #98A2AD;
    }
    .btn {
      display: inline-block;
      margin-top: 12px;
      background: #2CF5A8;
      color: #04130D;
      border: none;
      border-radius: 999px;
      padding: 14px 26px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
    }
    .link {
      color: #2CF5A8;
      text-decoration: underline;
    }
  </style>
</head>
<body>
  <main class="frame">
    <p class="eyebrow">${eyebrow}</p>
    <h1>${heading}</h1>
    ${bodyHtml}
  </main>
</body>
</html>`;
}

function htmlPage(body: string, status = 200): Response {
  return new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function redirectToSitePage(locationUrl: string): Response {
  return new Response(null, {
    status: 302,
    headers: {
      Location: locationUrl,
      'Cache-Control': 'no-store',
    },
  });
}

function stripControlChars(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    out += code < 32 || code === 127 ? ' ' : input[i];
  }
  return out;
}

function cleanString(value: unknown, maxLen: number): string | null {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') return null;
  const cleaned = stripControlChars(value).trim();
  if (cleaned.length > maxLen) return null;
  return cleaned;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64url: string): Uint8Array {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64url.length + 3) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
  return out;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function signToken(claims: object, secret: string): Promise<string> {
  const payload = toBase64Url(new TextEncoder().encode(JSON.stringify(claims)));
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return `${payload}.${toBase64Url(new Uint8Array(sig))}`;
}

export async function verifyToken(
  token: string,
  secret: string
): Promise<Record<string, unknown> | null> {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0 || dotIdx === token.length - 1 || token.indexOf('.', dotIdx + 1) !== -1) {
    return null;
  }
  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  try {
    const key = await importHmacKey(secret);
    const sigBytes = fromBase64Url(sig);
    const ok = await crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes.buffer as ArrayBuffer,
      new TextEncoder().encode(payload)
    );
    if (!ok) return null;
    const raw = new TextDecoder().decode(fromBase64Url(payload));
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function getServiceSecretKey(getEnv: (name: string) => string | undefined): string {
  const secretKeysJson = getEnv('SUPABASE_SECRET_KEYS');
  if (secretKeysJson) {
    try {
      const parsed = JSON.parse(secretKeysJson) as Record<string, string>;
      if (parsed.default) return parsed.default;
    } catch {
      // ignore parse failure
    }
  }
  return getEnv('SUPABASE_SERVICE_ROLE_KEY') ?? '';
}

export function isWaitlistLive(getEnv: (name: string) => string | undefined): boolean {
  return (
    getEnv('EARLY_ACCESS_LIVE') === 'true' &&
    getEnv('LEGAL_REVIEWED') === 'true'
  );
}

function prefersHtml(req: Request): boolean {
  const accept = req.headers.get('accept')?.toLowerCase() ?? '';
  return accept.includes('text/html');
}

function isTokenValidForPurpose(
  claims: Record<string, unknown> | null,
  purpose: string,
  nowMs: number
): claims is Record<string, unknown> & { rid: string; exp: number } {
  return Boolean(
    claims &&
      claims.purpose === purpose &&
      typeof claims.rid === 'string' &&
      claims.rid.length > 0 &&
      typeof claims.exp === 'number' &&
      claims.exp > nowMs
  );
}

export async function handleWaitlistRequest(
  req: Request,
  deps: WaitlistHandlerDeps
): Promise<Response> {
  const {
    createDbClient,
    getEnv,
    fetchFn = fetch,
    nowFn = Date.now,
    logError = console.error,
    broadcastUpdate,
  } = deps;

  const notifyRealtime = async (action: WaitlistRealtimeAction) => {
    if (!broadcastUpdate) return;
    try {
      await broadcastUpdate(action);
    } catch {
      // Non-fatal: never fail user request if Realtime broadcast fails
    }
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: buildCorsHeaders(req, getEnv) });
  }

  const url = new URL(req.url);
  const actionParam = url.searchParams.get('action') ?? '';
  const pathEnd = url.pathname.split('/').filter(Boolean).pop() ?? '';

  if (req.method === 'GET' && (actionParam === 'status' || pathEnd === 'status')) {
    return json(req, getEnv, { state: isWaitlistLive(getEnv) ? 'live' : 'closed' }, 200);
  }

  const supabaseUrl = getEnv('SUPABASE_URL') ?? '';
  const serviceKey = getServiceSecretKey(getEnv);
  const tokenSecret = getEnv('WAITLIST_TOKEN_SECRET') || serviceKey;

  if (!supabaseUrl || !serviceKey || !tokenSecret) {
    return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
  }

  const supabaseAdmin = createDbClient(supabaseUrl, serviceKey);
  const nowMs = nowFn();

  // Read-only token verification endpoint for /waitlist/unsubscribe and /waitlist/cancel UI pages
  // Read-only token verification + live registration preference state for /waitlist/unsubscribe and /waitlist/cancel
  if (req.method === 'GET' && actionParam === 'check-token') {
    const token = url.searchParams.get('token') ?? '';
    const purpose = url.searchParams.get('purpose') ?? '';
    if (purpose !== 'unsubscribe_marketing' && purpose !== 'cancel_waitlist') {
      return json(req, getEnv, { valid: false }, 400);
    }
    const claims = await verifyToken(token, tokenSecret);
    const valid = isTokenValidForPurpose(claims, purpose, nowMs);
    if (!valid) {
      return json(req, getEnv, { valid: false }, 400);
    }

    const { data: row, error: rowErr } = await supabaseAdmin
      .from('waitlist_registrations')
      .select('registration_status, marketing_consent')
      .eq('id', claims.rid)
      .maybeSingle<{ registration_status?: string; marketing_consent?: boolean }>();

    if (rowErr) {
      logError('waitlist_check_token_lookup_failed', { code: rowErr.code });
      return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
    }
    if (!row) {
      return json(req, getEnv, { valid: false }, 400);
    }

    const isCancelled = row.registration_status === 'unsubscribed';
    if (purpose === 'cancel_waitlist') {
      return json(
        req,
        getEnv,
        {
          valid: true,
          state: isCancelled ? 'already_cancelled' : 'ready',
        },
        200
      );
    }

    if (isCancelled) {
      return json(
        req,
        getEnv,
        {
          valid: true,
          state: 'already_cancelled_waitlist',
        },
        200
      );
    }

    return json(
      req,
      getEnv,
      {
        valid: true,
        state: row.marketing_consent === false ? 'already_unsubscribed' : 'ready',
      },
      200
    );
  }

  // Signed marketing unsubscribe handler (sets marketing_consent=false ONLY; preserves waitlist spot)
  // NOTE: Supabase's *.supabase.co gateway rewrites GET text/html to text/plain + CSP sandbox, so GET
  // redirects (302) to the Vercel-hosted confirmation page at candlesandwicks.si (which serves text/html
  // cleanly) without modifying any database records. POST executes the opt-out (RFC 8058 or UI submit).
  if (actionParam === 'unsubscribe' || pathEnd === 'unsubscribe') {
    if (req.method !== 'GET' && req.method !== 'POST') {
      return json(req, getEnv, { ok: false, error: 'Method not allowed.' }, 405);
    }

    const token = url.searchParams.get('token') ?? '';
    const claims = await verifyToken(token, tokenSecret);
    const isValid = isTokenValidForPurpose(claims, 'unsubscribe_marketing', nowMs);

    if (req.method === 'GET') {
      const targetUrl = isValid
        ? `${SITE_ORIGIN}/waitlist/unsubscribe?token=${encodeURIComponent(token)}`
        : `${SITE_ORIGIN}/waitlist/unsubscribe?status=invalid`;
      return redirectToSitePage(targetUrl);
    }

    if (!isValid) {
      if (!prefersHtml(req)) {
        return json(req, getEnv, { ok: false, error: 'Invalid or expired unsubscribe token.' }, 400);
      }
      return htmlPage(
        renderBrandedHtmlDocument({
          title: 'Invalid unsubscribe link',
          eyebrow: 'MARKETING PREFERENCES',
          heading: 'Invalid or expired unsubscribe link.',
          bodyHtml:
            '<p>This marketing unsubscribe link is invalid or has expired. If you still want to stop marketing emails, reply to <a class="link" href="mailto:contact@candlesandwicks.si">contact@candlesandwicks.si</a>.</p>',
        }),
        400
      );
    }

    const postBody = await req.text().catch(() => '');
    const { error } = await supabaseAdmin
      .from('waitlist_registrations')
      .update({
        marketing_consent: false,
        updated_at: new Date(nowMs).toISOString(),
      })
      .eq('id', claims.rid);

    if (error) {
      logError('waitlist_marketing_unsubscribe_failed', { code: error.code });
      return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
    }

    await notifyRealtime('unsubscribe');

    const isRfcOneClick = postBody.includes('List-Unsubscribe=One-Click');
    if (isRfcOneClick || !prefersHtml(req)) {
      return json(req, getEnv, { ok: true }, 200);
    }

    return htmlPage(
      renderBrandedHtmlDocument({
        title: 'Marketing updates turned off',
        eyebrow: 'MARKETING PREFERENCES',
        heading: 'Marketing updates turned off.',
        bodyHtml:
          '<p>You will remain on the early-access waitlist. This only turns off optional marketing updates.</p><p class="muted">If you want to leave the waitlist completely instead, use the separate cancellation link in your welcome email or write to <a class="link" href="mailto:contact@candlesandwicks.si">contact@candlesandwicks.si</a>.</p>',
      }),
      200
    );
  }

  // Separate explicit waitlist cancellation handler
  // GET redirects (302) to the Vercel-hosted confirmation page (never cancels on GET prefetch);
  // POST performs the actual cancellation (marketing_consent=false and registration_status='unsubscribed').
  if (actionParam === 'cancel-waitlist' || pathEnd === 'cancel-waitlist') {
    if (req.method !== 'GET' && req.method !== 'POST') {
      return json(req, getEnv, { ok: false, error: 'Method not allowed.' }, 405);
    }

    const token = url.searchParams.get('token') ?? '';
    const claims = await verifyToken(token, tokenSecret);
    const isValid = isTokenValidForPurpose(claims, 'cancel_waitlist', nowMs);

    if (req.method === 'GET') {
      const targetUrl = isValid
        ? `${SITE_ORIGIN}/waitlist/cancel?token=${encodeURIComponent(token)}`
        : `${SITE_ORIGIN}/waitlist/cancel?status=invalid`;
      return redirectToSitePage(targetUrl);
    }

    if (!isValid) {
      if (!prefersHtml(req)) {
        return json(req, getEnv, { ok: false, error: 'Invalid or expired cancellation token.' }, 400);
      }
      return htmlPage(
        renderBrandedHtmlDocument({
          title: 'Invalid cancellation link',
          eyebrow: 'WAITLIST REGISTRATION',
          heading: 'Invalid or expired cancellation link.',
          bodyHtml:
            '<p>This waitlist cancellation link is invalid or has expired. Write to <a class="link" href="mailto:contact@candlesandwicks.si">contact@candlesandwicks.si</a> if you need help updating your registration.</p>',
        }),
        400
      );
    }

    const { data: existingRow, error: lookupErr } = await supabaseAdmin
      .from('waitlist_registrations')
      .select('id, name, email, registration_status')
      .eq('id', claims.rid)
      .maybeSingle<{ id: string; name?: string; email?: string; registration_status?: string }>();

    if (lookupErr) {
      logError('waitlist_cancel_lookup_failed', { code: lookupErr.code });
      return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
    }
    if (!existingRow) {
      if (!prefersHtml(req)) {
        return json(req, getEnv, { ok: false, error: 'Invalid or expired cancellation token.' }, 400);
      }
      return htmlPage(
        renderBrandedHtmlDocument({
          title: 'Invalid cancellation link',
          eyebrow: 'WAITLIST REGISTRATION',
          heading: 'Invalid or expired cancellation link.',
          bodyHtml:
            '<p>This waitlist cancellation link is invalid or has expired. Write to <a class="link" href="mailto:contact@candlesandwicks.si">contact@candlesandwicks.si</a> if you need help updating your registration.</p>',
        }),
        400
      );
    }

    const wasAlreadyCancelled = existingRow.registration_status === 'unsubscribed';
    const nowIsoCancel = new Date(nowMs).toISOString();

    const { error } = await supabaseAdmin
      .from('waitlist_registrations')
      .update({
        marketing_consent: false,
        registration_status: 'unsubscribed',
        updated_at: nowIsoCancel,
      })
      .eq('id', claims.rid);

    if (error) {
      logError('waitlist_cancel_failed', { code: error.code });
      return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
    }

    if (!wasAlreadyCancelled && existingRow.email) {
      const resendApiKey = getEnv('RESEND_API_KEY')?.trim() ?? '';
      const resendFrom = getEnv('RESEND_FROM_EMAIL')?.trim() ?? '';
      const resendReplyTo = getEnv('RESEND_REPLY_TO')?.trim() || resendFrom;

      if (resendApiKey && resendFrom) {
        try {
          const rejoinToken = await signToken(
            {
              purpose: 'cancel_waitlist',
              rid: existingRow.id,
              exp: nowMs + UNSUB_TOKEN_TTL_MS,
            },
            tokenSecret
          );
          const rejoinUrl = `${SITE_ORIGIN}/waitlist/cancel?token=${encodeURIComponent(rejoinToken)}`;
          const renderedCancel = renderCancellationEmail({
            firstName: existingRow.name ?? '',
            siteUrl: SITE_ORIGIN,
            rejoinUrl,
          });
          const resendRes = await fetchFn('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${resendApiKey}`,
            },
            body: JSON.stringify({
              from: resendFrom,
              to: [existingRow.email],
              reply_to: resendReplyTo,
              subject: renderedCancel.subject,
              html: renderedCancel.html,
              text: renderedCancel.text,
            }),
          });
          if (!resendRes.ok) {
            logError('resend_cancellation_failed', { status: resendRes.status });
          }
        } catch {
          logError('resend_cancellation_exception');
        }
      }
    }

    await notifyRealtime('cancel-waitlist');

    if (!prefersHtml(req)) {
      return json(req, getEnv, { ok: true }, 200);
    }

    return htmlPage(
      renderBrandedHtmlDocument({
        title: 'Waitlist registration cancelled',
        eyebrow: 'WAITLIST REGISTRATION',
        heading: 'Waitlist registration cancelled.',
        bodyHtml:
          '<p>You have been removed from the Candles &amp; Wicks early-access waitlist and will not receive further marketing or community-opening emails.</p>',
      }),
      200
    );
  }

  // Re-opt-in to marketing updates from /waitlist/unsubscribe
  if (actionParam === 'resubscribe-marketing') {
    if (req.method !== 'POST') {
      return json(req, getEnv, { ok: false, error: 'Method not allowed.' }, 405);
    }
    const token = url.searchParams.get('token') ?? '';
    const claims = await verifyToken(token, tokenSecret);
    if (!isTokenValidForPurpose(claims, 'unsubscribe_marketing', nowMs)) {
      return json(req, getEnv, { ok: false, error: 'Invalid or expired preference token.' }, 400);
    }

    const { data: existingRow, error: lookupErr } = await supabaseAdmin
      .from('waitlist_registrations')
      .select('id, registration_status, country, experience, markets, goal, involvement')
      .eq('id', claims.rid)
      .maybeSingle<{
        id: string;
        registration_status?: string;
        country?: string;
        experience?: string;
        markets?: string;
        goal?: string;
        involvement?: string;
      }>();

    if (lookupErr) {
      logError('waitlist_resubscribe_lookup_failed', { code: lookupErr.code });
      return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
    }
    if (!existingRow) {
      return json(req, getEnv, { ok: false, error: 'Invalid or expired preference token.' }, 400);
    }

    const nowIsoResub = new Date(nowMs).toISOString();
    const hasProfile = Boolean(
      existingRow.country ||
        existingRow.experience ||
        existingRow.markets ||
        existingRow.goal ||
        existingRow.involvement
    );
    const nextStatus =
      existingRow.registration_status === 'unsubscribed'
        ? hasProfile
          ? 'profile_completed'
          : 'registered'
        : existingRow.registration_status || 'registered';

    const { error: updErr } = await supabaseAdmin
      .from('waitlist_registrations')
      .update({
        marketing_consent: true,
        consent_at: nowIsoResub,
        registration_status: nextStatus,
        updated_at: nowIsoResub,
      })
      .eq('id', claims.rid);

    if (updErr) {
      logError('waitlist_resubscribe_failed', { code: updErr.code });
      return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
    }

    await notifyRealtime('resubscribe');
    return json(req, getEnv, { ok: true }, 200);
  }

  // Rejoin waitlist (from /waitlist/cancel, /waitlist/unsubscribe if cancelled, or sorry-to-see-you-go email)
  if (actionParam === 'rejoin-waitlist') {
    if (req.method !== 'POST') {
      return json(req, getEnv, { ok: false, error: 'Method not allowed.' }, 405);
    }
    const token = url.searchParams.get('token') ?? '';
    const claims = await verifyToken(token, tokenSecret);
    const isCancelTok = isTokenValidForPurpose(claims, 'cancel_waitlist', nowMs);
    const isUnsubTok = isTokenValidForPurpose(claims, 'unsubscribe_marketing', nowMs);
    if (!isCancelTok && !isUnsubTok) {
      return json(req, getEnv, { ok: false, error: 'Invalid or expired link.' }, 400);
    }

    let optInMarketing = false;
    const rawRejoinBody = await req.text().catch(() => '');
    if (rawRejoinBody.trim().length > 0 && rawRejoinBody.length <= MAX_BODY_BYTES) {
      try {
        const parsed = JSON.parse(rawRejoinBody) as { marketingConsent?: unknown };
        optInMarketing = parsed?.marketingConsent === true;
      } catch {
        // default false
      }
    }

    const { data: existingRow, error: lookupErr } = await supabaseAdmin
      .from('waitlist_registrations')
      .select('id, country, experience, markets, goal, involvement, consent_at')
      .eq('id', claims!.rid)
      .maybeSingle<{
        id: string;
        country?: string;
        experience?: string;
        markets?: string;
        goal?: string;
        involvement?: string;
        consent_at?: string | null;
      }>();

    if (lookupErr) {
      logError('waitlist_rejoin_lookup_failed', { code: lookupErr.code });
      return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
    }
    if (!existingRow) {
      return json(req, getEnv, { ok: false, error: 'Invalid or expired link.' }, 400);
    }

    const hasProfile = Boolean(
      existingRow.country ||
        existingRow.experience ||
        existingRow.markets ||
        existingRow.goal ||
        existingRow.involvement
    );
    const nowIsoRejoin = new Date(nowMs).toISOString();

    const { error: updErr } = await supabaseAdmin
      .from('waitlist_registrations')
      .update({
        registration_status: hasProfile ? 'profile_completed' : 'registered',
        marketing_consent: optInMarketing,
        consent_at: optInMarketing ? nowIsoRejoin : existingRow.consent_at ?? null,
        updated_at: nowIsoRejoin,
      })
      .eq('id', claims!.rid);

    if (updErr) {
      logError('waitlist_rejoin_failed', { code: updErr.code });
      return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
    }

    await notifyRealtime('rejoin');
    return json(req, getEnv, { ok: true }, 200);
  }

  if (req.method !== 'POST') {
    return json(req, getEnv, { ok: false, error: 'Method not allowed.' }, 405);
  }

  if (!isWaitlistLive(getEnv)) {
    return json(req, getEnv, { ok: false, error: 'Not found.' }, 404);
  }

  const lenHeader = req.headers.get('content-length');
  if (lenHeader && Number(lenHeader) > MAX_BODY_BYTES) {
    return json(req, getEnv, { ok: false, error: 'Request payload is too large.' }, 413);
  }

  const rawBody = await req.text();
  if (new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
    return json(req, getEnv, { ok: false, error: 'Request payload is too large.' }, 413);
  }

  let body: Record<string, unknown>;
  try {
    const parsed = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return json(req, getEnv, { ok: false, error: 'Invalid request.' }, 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return json(req, getEnv, { ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  // Distributed rate limit using salted SHA-256 IP hash (never stores raw IP)
  const rawIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip')?.trim() ||
    'unknown';
  const ipHash = await sha256Hex(`${tokenSecret}:${rawIp}`);
  const { data: allowed, error: rateErr } = await supabaseAdmin.rpc(
    'check_waitlist_rate_limit',
    {
      p_key_hash: ipHash,
      p_limit: RATE_LIMIT_MAX,
      p_window_seconds: RATE_LIMIT_WINDOW_SEC,
    }
  );
  if (rateErr) {
    logError('waitlist_rate_limit_error', { code: rateErr.code });
  } else if (allowed === false) {
    return json(
      req,
      getEnv,
      { ok: false, error: 'Too many requests. Please try again later.' },
      429,
      { 'Retry-After': String(RATE_LIMIT_WINDOW_SEC) }
    );
  }

  const stepAction =
    typeof body.action === 'string'
      ? body.action
      : pathEnd === 'profile'
        ? 'profile'
        : 'register';

  // Step 2: Optional profile update
  if (stepAction === 'profile') {
    const token = cleanString(body.token, 1024);
    if (!token) {
      return json(
        req,
        getEnv,
        { ok: false, error: 'Session expired. Please submit your email again.' },
        400
      );
    }

    const claims = await verifyToken(token, tokenSecret);
    if (!isTokenValidForPurpose(claims, 'profile', nowMs)) {
      return json(
        req,
        getEnv,
        { ok: false, error: 'Session expired. Please submit your email again.' },
        400
      );
    }

    const country = cleanString(body.country, 80);
    const experience = cleanString(body.experience, 24);
    const markets = cleanString(body.markets, 120);
    const goal = cleanString(body.goal, 24);
    const involvement = cleanString(body.involvement, 24);
    const whatsappRaw = cleanString(body.whatsapp, 32);

    if (
      country === null ||
      experience === null ||
      markets === null ||
      goal === null ||
      involvement === null ||
      whatsappRaw === null ||
      !ALLOWED_EXPERIENCES.has(experience) ||
      !ALLOWED_GOALS.has(goal) ||
      !ALLOWED_INVOLVEMENTS.has(involvement)
    ) {
      return json(
        req,
        getEnv,
        { ok: false, error: 'Please check your entries and try again.' },
        400
      );
    }

    let whatsapp = '';
    if (whatsappRaw.length > 0) {
      if (!WHATSAPP_WITH_CODE_RE.test(whatsappRaw)) {
        return json(
          req,
          getEnv,
          { ok: false, error: 'Enter a valid country code and digits only for WhatsApp.' },
          400
        );
      }
      whatsapp = whatsappRaw.replace(/[\s-]+/g, ' ').trim();
    }

    const whatsappOk = body.whatsappOk === true && whatsapp.length > 0;

    const { error: updateErr } = await supabaseAdmin
      .from('waitlist_registrations')
      .update({
        country,
        experience,
        markets,
        goal,
        involvement,
        whatsapp: whatsappOk ? whatsapp : '',
        whatsapp_ok: whatsappOk,
        registration_status: 'profile_completed',
        updated_at: new Date(nowMs).toISOString(),
      })
      .eq('id', claims.rid);

    if (updateErr) {
      logError('waitlist_profile_update_failed', { code: updateErr.code });
      return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
    }

    await notifyRealtime('profile');

    return json(req, getEnv, { ok: true }, 200);
  }

  // Step 1: Waitlist registration
  const name = cleanString(body.name, 80);
  const rawEmail = cleanString(body.email, 254);
  if (!name || !rawEmail) {
    return json(req, getEnv, { ok: false, error: 'Please check the required fields.' }, 400);
  }

  const email = rawEmail.toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return json(req, getEnv, { ok: false, error: 'Please enter a valid email address.' }, 400);
  }

  // Marketing consent is OPTIONAL and defaults to false
  const marketingConsent = body.consent === true;
  const consentTextVersion = cleanString(body.consentTextVersion, 40) || 'v1-2026-12';
  const ref = cleanString(body.ref, 120);
  const utmSource = cleanString(body.utm_source, 120);
  const utmMedium = cleanString(body.utm_medium, 120);
  const utmCampaign = cleanString(body.utm_campaign, 120);
  const landingPath = cleanString(body.landingPath, 200);
  const company = cleanString(body.company, 120);

  if (
    ref === null ||
    utmSource === null ||
    utmMedium === null ||
    utmCampaign === null ||
    landingPath === null ||
    company === null
  ) {
    return json(req, getEnv, { ok: false, error: 'Invalid field values.' }, 400);
  }

  let elapsedMs = 0;
  if (body.elapsedMs !== undefined) {
    if (typeof body.elapsedMs !== 'number' || !Number.isFinite(body.elapsedMs) || body.elapsedMs < 0) {
      return json(req, getEnv, { ok: false, error: 'Invalid request.' }, 400);
    }
    elapsedMs = body.elapsedMs;
  }

  // Silent anti-bot drop
  if (company.length > 0 || elapsedMs < 2000) {
    return json(req, getEnv, { ok: true }, 200);
  }

  const turnstileSecret = getEnv('TURNSTILE_SECRET_KEY')?.trim() ?? '';
  if (turnstileSecret) {
    const tsToken = cleanString(body.turnstileToken, 2048);
    if (!tsToken) {
      return json(req, getEnv, { ok: false, error: 'Verification failed. Please try again.' }, 400);
    }
    const form = new URLSearchParams();
    form.set('secret', turnstileSecret);
    form.set('response', tsToken);
    const tsRes = await fetchFn('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    });
    const tsJson = (await tsRes.json().catch(() => null)) as { success?: boolean } | null;
    if (!tsRes.ok || tsJson?.success !== true) {
      return json(req, getEnv, { ok: false, error: 'Verification failed. Please try again.' }, 400);
    }
  }

  const nowIso = new Date(nowMs).toISOString();

  // Upsert cleanly without exposing whether the email already existed
  const { data: existing, error: lookupErr } = await supabaseAdmin
    .from('waitlist_registrations')
    .select('id, marketing_consent, consent_at')
    .eq('email', email)
    .maybeSingle<{ id: string; marketing_consent?: boolean; consent_at?: string | null }>();

  if (lookupErr) {
    logError('waitlist_lookup_failed', { code: lookupErr.code });
    return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
  }

  let registrationId = '';

  if (!existing) {
    const { data: inserted, error: insertErr } = await supabaseAdmin
      .from('waitlist_registrations')
      .insert({
        name,
        email,
        signup_source: ref,
        utm_source: utmSource,
        utm_medium: utmMedium,
        utm_campaign: utmCampaign,
        landing_path: landingPath,
        marketing_consent: marketingConsent,
        consent_text_version: consentTextVersion,
        consent_at: marketingConsent ? nowIso : null,
        registration_status: 'registered',
      })
      .select('id')
      .single<{ id: string }>();

    if (insertErr) {
      if (insertErr.code !== '23505') {
        logError('waitlist_insert_failed', { code: insertErr.code });
        return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
      }
      const { data: racedRow, error: raceLookupErr } = await supabaseAdmin
        .from('waitlist_registrations')
        .select('id')
        .eq('email', email)
        .maybeSingle<{ id: string }>();
      if (raceLookupErr || !racedRow?.id) {
        logError('waitlist_race_lookup_failed', { code: raceLookupErr?.code });
        return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
      }
      registrationId = racedRow.id;
    } else if (inserted?.id) {
      registrationId = inserted.id;
    }
  } else {
    registrationId = existing.id;
    const nextConsent = Boolean(existing.marketing_consent) || marketingConsent;
    const { error: updateErr } = await supabaseAdmin
      .from('waitlist_registrations')
      .update({
        name,
        marketing_consent: nextConsent,
        consent_at: existing.consent_at ?? (marketingConsent ? nowIso : null),
        updated_at: nowIso,
      })
      .eq('email', email);

    if (updateErr) {
      logError('waitlist_duplicate_update_failed', { code: updateErr.code });
      return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
    }
  }

  // Atomic claim prevents duplicate welcome emails on retries or concurrent signups
  const { data: claimed, error: claimErr } = await supabaseAdmin.rpc(
    'claim_waitlist_welcome',
    { p_email: email }
  );

  if (claimErr) {
    logError('waitlist_claim_failed', { code: claimErr.code });
  } else if (claimed === true) {
    const resendApiKey = getEnv('RESEND_API_KEY')?.trim() ?? '';
    const resendFrom = getEnv('RESEND_FROM_EMAIL')?.trim() ?? '';
    const resendReplyTo = getEnv('RESEND_REPLY_TO')?.trim() || resendFrom;

    if (!resendApiKey || !resendFrom) {
      logError('resend_not_configured');
      await supabaseAdmin
        .from('waitlist_registrations')
        .update({ welcome_email_claimed_at: null })
        .eq('email', email);
    } else {
      try {
        const marketingUnsubToken = await signToken(
          {
            purpose: 'unsubscribe_marketing',
            rid: registrationId,
            exp: nowMs + UNSUB_TOKEN_TTL_MS,
          },
          tokenSecret
        );
        const cancelWaitlistToken = await signToken(
          {
            purpose: 'cancel_waitlist',
            rid: registrationId,
            exp: nowMs + UNSUB_TOKEN_TTL_MS,
          },
          tokenSecret
        );
        const publicSupabaseOrigin = supabaseUrl.replace(/\/+$/, '');
        // Browser links go directly to candlesandwicks.si (serves Content-Type: text/html cleanly);
        // RFC 8058 List-Unsubscribe points to Supabase POST endpoint for mail client one-click opt-out.
        const rfcOneClickUnsubUrl = `${publicSupabaseOrigin}/functions/v1/waitlist?action=unsubscribe&token=${encodeURIComponent(marketingUnsubToken)}`;
        const unsubscribeUrl = `${SITE_ORIGIN}/waitlist/unsubscribe?token=${encodeURIComponent(marketingUnsubToken)}`;
        const cancelWaitlistUrl = `${SITE_ORIGIN}/waitlist/cancel?token=${encodeURIComponent(cancelWaitlistToken)}`;
        const rendered = renderWelcomeEmail({
          firstName: name,
          siteUrl: SITE_ORIGIN,
          unsubscribeUrl,
          cancelWaitlistUrl,
        });

        const resendRes = await fetchFn('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${resendApiKey}`,
          },
          body: JSON.stringify({
            from: resendFrom,
            to: [email],
            reply_to: resendReplyTo,
            subject: rendered.subject,
            html: rendered.html,
            text: rendered.text,
            headers: {
              'List-Unsubscribe': `<${rfcOneClickUnsubUrl}>`,
              'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
            },
          }),
        });

        if (!resendRes.ok) {
          logError('resend_welcome_failed', { status: resendRes.status });
          await supabaseAdmin
            .from('waitlist_registrations')
            .update({ welcome_email_claimed_at: null })
            .eq('email', email);
        } else {
          await supabaseAdmin
            .from('waitlist_registrations')
            .update({ welcome_email_sent_at: new Date(nowMs).toISOString() })
            .eq('email', email);
        }
      } catch {
        logError('resend_welcome_exception');
        await supabaseAdmin
          .from('waitlist_registrations')
          .update({ welcome_email_claimed_at: null })
          .eq('email', email);
      }
    }
  }

  await notifyRealtime('register');

  const profileToken = await signToken(
    { purpose: 'profile', rid: registrationId, exp: nowMs + TOKEN_TTL_MS },
    tokenSecret
  );
  return json(req, getEnv, { ok: true, token: profileToken }, 200);
}
