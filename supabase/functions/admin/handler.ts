export const RATE_LIMIT_ADMIN_MAX = 120;
export const RATE_LIMIT_ANON_MAX = 40;
export const RATE_LIMIT_SIGNUP_MAX = 10;
export const RATE_LIMIT_WINDOW_SEC = 600;
export const SITE_ORIGIN = 'https://candlesandwicks.si';
export const GENERIC_ERROR = 'Unable to complete this request right now. Please try again.';

const WEAK_ADMIN_PASSWORDS = new Set([
  'admin123',
  'admin1234',
  'admin12345',
  'admin123456',
  'administrator',
  'password123',
  'password1234',
  'candles123',
  '1234567890',
  '123456789012',
  'qwerty12345',
  'qwertyuiop',
]);

export const ALLOWED_PAGE_SIZES = new Set([10, 25, 50]);
export const ALLOWED_EXPERIENCES = new Set(['all', 'none', 'lt1', '1to3', '3plus', 'unspecified']);
export const ALLOWED_CONSENTS = new Set(['all', 'yes', 'no']);
export const ALLOWED_STATUSES = new Set([
  'all',
  'registered',
  'profile_completed',
  'invited',
  'active',
  'unsubscribed',
]);
export const ALLOWED_SORTS = new Set(['newest', 'oldest', 'name_asc']);
export const ALLOWED_RANGES = new Set(['7d', '30d', '90d', 'all']);

export interface WaitlistRegistrationRecord {
  id: string;
  name: string;
  email: string;
  signup_timestamp: string;
  signup_source: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  landing_path: string;
  marketing_consent: boolean;
  consent_text_version: string;
  consent_at: string | null;
  registration_status: string;
  welcome_email_sent_at: string | null;
  welcome_email_claimed_at: string | null;
  country: string;
  experience: string;
  markets: string;
  goal: string;
  involvement: string;
  whatsapp: string;
  whatsapp_ok: boolean;
  updated_at: string;
}

export interface AdminUserAuth {
  id: string;
  email?: string;
  email_confirmed_at?: string | null;
  confirmed_at?: string | null;
}

export interface AdminDbQueryBuilder {
  select(
    columns: string,
    options?: { count?: 'exact' | 'planned' | 'estimated'; head?: boolean }
  ): AdminDbQueryBuilder;
  or(filters: string): AdminDbQueryBuilder;
  eq(column: string, value: string | boolean): AdminDbQueryBuilder;
  neq(column: string, value: string | boolean): AdminDbQueryBuilder;
  ilike(column: string, pattern: string): AdminDbQueryBuilder;
  gte(column: string, value: string): AdminDbQueryBuilder;
  lte(column: string, value: string): AdminDbQueryBuilder;
  order(column: string, options: { ascending: boolean }): AdminDbQueryBuilder;
  range(
    from: number,
    to: number
  ): Promise<{
    data: WaitlistRegistrationRecord[] | null;
    count?: number | null;
    error: { code?: string; message?: string } | null;
  }>;
}

export interface AdminDbClient {
  auth: {
    getUser(jwt: string): Promise<{
      data: { user: AdminUserAuth | null };
      error: { message?: string } | null;
    }>;
    admin?: {
      createUser(attrs: {
        email: string;
        password: string;
        email_confirm: boolean;
      }): Promise<{
        data: { user: AdminUserAuth | null };
        error: { message?: string; status?: number; code?: string } | null;
      }>;
    };
  };
  from(table: 'waitlist_registrations'): AdminDbQueryBuilder;
  rpc(
    fn: string,
    params: Record<string, unknown>
  ): Promise<{ data: unknown; error: { code?: string; message?: string } | null }>;
}

export interface AdminHandlerDeps {
  createDbClient: (supabaseUrl: string, serviceKey: string) => AdminDbClient;
  getEnv: (name: string) => string | undefined;
  nowFn?: () => number;
  logError?: (event: string, meta?: Record<string, unknown>) => void;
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

export function getServiceSecretKey(getEnv: (name: string) => string | undefined): string {
  const secretKeysJson = getEnv('SUPABASE_SECRET_KEYS');
  if (secretKeysJson) {
    try {
      const parsed = JSON.parse(secretKeysJson) as Record<string, string>;
      if (parsed.default) return parsed.default;
    } catch {
      // ignore malformed JSON
    }
  }
  return getEnv('SUPABASE_SERVICE_ROLE_KEY') ?? '';
}

export function parseAdminAllowlist(raw: string | undefined): Set<string> {
  if (!raw) return new Set();
  return new Set(
    raw
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter((item) => item.includes('@') && item.length <= 254)
  );
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const aBytes = new TextEncoder().encode(a);
  const bBytes = new TextEncoder().encode(b);
  const maxLen = Math.max(aBytes.length, bBytes.length);
  let diff = aBytes.length ^ bBytes.length;
  for (let i = 0; i < maxLen; i += 1) {
    diff |= (aBytes[i] ?? 0) ^ (bBytes[i] ?? 0);
  }
  return diff === 0;
}

export function isAuthorizedAdminEmail(
  email: string | undefined,
  allowlist: Set<string>
): boolean {
  if (!email || allowlist.size === 0) return false;
  const normalized = email.trim().toLowerCase();
  let matched = false;
  for (const allowed of allowlist) {
    if (timingSafeStringEqual(normalized, allowed)) {
      matched = true;
    }
  }
  return matched;
}

async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function clampTzOffset(raw: string | null): number {
  if (!raw) return 0;
  const num = Number(raw);
  if (!Number.isFinite(num)) return 0;
  return Math.max(-840, Math.min(840, Math.trunc(num)));
}

function stripControlChars(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    out += code < 32 || code === 127 ? ' ' : input[i];
  }
  return out;
}

function cleanFilterValue(raw: string | null, maxLen: number): string {
  if (!raw) return '';
  return stripControlChars(raw).trim().slice(0, maxLen);
}

function sanitizePostgrestLike(raw: string): string {
  return raw.replace(/[,()*%\\]/g, ' ').replace(/\s+/g, ' ').trim();
}

function parseIsoDateBoundary(raw: string | null, endOfDay: boolean): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;
  const iso = `${trimmed}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}Z`;
  return Number.isNaN(Date.parse(iso)) ? null : iso;
}

function formatDayInOffset(utcMs: number, tzOffsetMin: number): string {
  // JS getTimezoneOffset() style: positive west of UTC, negative east (IST = -330).
  const localMs = utcMs - tzOffsetMin * 60_000;
  return new Date(localMs).toISOString().slice(0, 10);
}

function startOfLocalDayUtcMs(utcMs: number, tzOffsetMin: number): number {
  const localMs = utcMs - tzOffsetMin * 60_000;
  const d = new Date(localMs);
  const midnightLocalMs = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return midnightLocalMs + tzOffsetMin * 60_000;
}

function startOfLocalWeekUtcMs(utcMs: number, tzOffsetMin: number): number {
  const localMs = utcMs - tzOffsetMin * 60_000;
  const d = new Date(localMs);
  const dayOfWeek = d.getUTCDay(); // 0=Sun..6=Sat
  const daysSinceMonday = (dayOfWeek + 6) % 7;
  const midnightWeekLocalMs = Date.UTC(
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate() - daysSinceMonday
  );
  return midnightWeekLocalMs + tzOffsetMin * 60_000;
}

function startOfLocalMonthUtcMs(utcMs: number, tzOffsetMin: number): number {
  const localMs = utcMs - tzOffsetMin * 60_000;
  const d = new Date(localMs);
  const midnightMonthLocalMs = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);
  return midnightMonthLocalMs + tzOffsetMin * 60_000;
}

export interface SanitizedRegistrationFilters {
  q: string;
  dateFrom: string | null;
  dateTo: string | null;
  country: string;
  experience: string;
  markets: string;
  consent: 'all' | 'yes' | 'no';
  status: string;
  sort: 'newest' | 'oldest' | 'name_asc';
  page: number;
  pageSize: number;
}

export function parseRegistrationFilters(params: URLSearchParams): SanitizedRegistrationFilters {
  const q = cleanFilterValue(params.get('q'), 100);
  const dateFrom = parseIsoDateBoundary(params.get('dateFrom'), false);
  const dateTo = parseIsoDateBoundary(params.get('dateTo'), true);
  const country = cleanFilterValue(params.get('country'), 80);
  const expRaw = cleanFilterValue(params.get('experience'), 24) || 'all';
  const experience = ALLOWED_EXPERIENCES.has(expRaw) ? expRaw : 'all';
  const markets = cleanFilterValue(params.get('markets'), 120);
  const consentRaw = cleanFilterValue(params.get('consent'), 12) || 'all';
  const consent = (ALLOWED_CONSENTS.has(consentRaw) ? consentRaw : 'all') as 'all' | 'yes' | 'no';
  const statusRaw = cleanFilterValue(params.get('status'), 24) || 'all';
  const status = ALLOWED_STATUSES.has(statusRaw) ? statusRaw : 'all';
  const sortRaw = cleanFilterValue(params.get('sort'), 16) || 'newest';
  const sort = (ALLOWED_SORTS.has(sortRaw) ? sortRaw : 'newest') as
    | 'newest'
    | 'oldest'
    | 'name_asc';
  const pageNum = Math.max(1, Math.min(10_000, Math.trunc(Number(params.get('page') ?? '1') || 1)));
  const sizeNum = Math.trunc(Number(params.get('pageSize') ?? '25') || 25);
  const pageSize = ALLOWED_PAGE_SIZES.has(sizeNum) ? sizeNum : 25;

  return {
    q,
    dateFrom,
    dateTo,
    country,
    experience,
    markets,
    consent,
    status,
    sort,
    page: pageNum,
    pageSize,
  };
}

function applyRegistrationFilters(
  query: AdminDbQueryBuilder,
  filters: SanitizedRegistrationFilters
): AdminDbQueryBuilder {
  let qBuilder = query;

  const safeSearch = sanitizePostgrestLike(filters.q);
  if (safeSearch) {
    qBuilder = qBuilder.or(`name.ilike.%${safeSearch}%,email.ilike.%${safeSearch}%`);
  }

  if (filters.dateFrom) {
    qBuilder = qBuilder.gte('signup_timestamp', filters.dateFrom);
  }
  if (filters.dateTo) {
    qBuilder = qBuilder.lte('signup_timestamp', filters.dateTo);
  }

  if (filters.country && filters.country !== 'all') {
    if (filters.country === 'unspecified') {
      qBuilder = qBuilder.eq('country', '');
    } else {
      qBuilder = qBuilder.eq('country', filters.country);
    }
  }

  if (filters.experience !== 'all') {
    if (filters.experience === 'unspecified') {
      qBuilder = qBuilder.eq('experience', '');
    } else {
      qBuilder = qBuilder.eq('experience', filters.experience);
    }
  }

  if (filters.markets && filters.markets !== 'all') {
    if (filters.markets === 'unspecified') {
      qBuilder = qBuilder.eq('markets', '');
    } else {
      const safeMarkets = sanitizePostgrestLike(filters.markets);
      if (safeMarkets) {
        qBuilder = qBuilder.ilike('markets', `%${safeMarkets}%`);
      }
    }
  }

  if (filters.consent === 'yes') {
    qBuilder = qBuilder.eq('marketing_consent', true);
  } else if (filters.consent === 'no') {
    qBuilder = qBuilder.eq('marketing_consent', false);
  }

  if (filters.status === 'all') {
    qBuilder = qBuilder.neq('registration_status', 'unsubscribed');
  } else {
    qBuilder = qBuilder.eq('registration_status', filters.status);
  }

  if (filters.sort === 'oldest') {
    qBuilder = qBuilder.order('signup_timestamp', { ascending: true });
  } else if (filters.sort === 'name_asc') {
    qBuilder = qBuilder.order('name', { ascending: true });
  } else if (filters.status === 'unsubscribed') {
    qBuilder = qBuilder.order('updated_at', { ascending: false });
  } else {
    qBuilder = qBuilder.order('signup_timestamp', { ascending: false });
  }

  return qBuilder;
}

export function sanitizeRegistrationView(row: WaitlistRegistrationRecord) {
  let welcomeStatus: 'sent' | 'pending' | 'not_sent' = 'not_sent';
  if (row.welcome_email_sent_at) {
    welcomeStatus = 'sent';
  } else if (row.welcome_email_claimed_at) {
    welcomeStatus = 'pending';
  }

  return {
    name: row.name,
    email: row.email,
    signup_timestamp: row.signup_timestamp,
    signup_source: row.signup_source || null,
    utm_source: row.utm_source || null,
    utm_medium: row.utm_medium || null,
    utm_campaign: row.utm_campaign || null,
    landing_path: row.landing_path || null,
    country: row.country || null,
    experience: row.experience || null,
    markets: row.markets || null,
    goal: row.goal || null,
    involvement: row.involvement || null,
    whatsapp: row.whatsapp || null,
    whatsapp_ok: Boolean(row.whatsapp_ok),
    marketing_consent: Boolean(row.marketing_consent),
    consent_text_version: row.consent_text_version || null,
    consent_at: row.consent_at,
    registration_status: row.registration_status,
    welcome_email_status: welcomeStatus,
    welcome_email_sent_at: row.welcome_email_sent_at,
    updated_at: row.updated_at,
  };
}

/**
 * Escapes CSV cell values per RFC 4180 and neutralizes CSV formula injection (=, +, -, @, tab, CR).
 */
export function escapeCsvCell(raw: string | boolean | null | undefined): string {
  if (raw === null || raw === undefined) return '';
  let str = typeof raw === 'boolean' ? (raw ? 'Yes' : 'No') : String(raw);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n']/.test(str) || str.startsWith("'")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildRegistrationsCsv(rows: WaitlistRegistrationRecord[]): string {
  const headers = [
    'Name',
    'Email',
    'Registration Date',
    'Signup Source',
    'UTM Source',
    'UTM Medium',
    'UTM Campaign',
    'Landing Path',
    'Country',
    'Trading Experience',
    'Markets of Interest',
    'Goal',
    'Involvement',
    'WhatsApp Number',
    'WhatsApp Consent',
    'Marketing Consent',
    'Registration Status',
    'Welcome Email Status',
    'Welcome Email Timestamp',
    'Last Updated',
  ];

  const lines: string[] = [headers.join(',')];

  for (const row of rows) {
    const view = sanitizeRegistrationView(row);
    const cells = [
      view.name,
      view.email,
      view.signup_timestamp,
      view.signup_source ?? '',
      view.utm_source ?? '',
      view.utm_medium ?? '',
      view.utm_campaign ?? '',
      view.landing_path ?? '',
      view.country ?? '',
      view.experience ?? '',
      view.markets ?? '',
      view.goal ?? '',
      view.involvement ?? '',
      view.whatsapp ?? '',
      view.whatsapp_ok,
      view.marketing_consent,
      view.registration_status,
      view.welcome_email_status,
      view.welcome_email_sent_at ?? '',
      view.updated_at,
    ];
    lines.push(cells.map(escapeCsvCell).join(','));
  }

  return lines.join('\r\n');
}

async function fetchAllBatched(
  buildQuery: () => AdminDbQueryBuilder
): Promise<{ rows: WaitlistRegistrationRecord[]; error: { code?: string } | null }> {
  const allRows: WaitlistRegistrationRecord[] = [];
  const batchSize = 1000;
  let offset = 0;

  while (true) {
    const { data, error } = await buildQuery().range(offset, offset + batchSize - 1);
    if (error) {
      return { rows: [], error };
    }
    const batch = data ?? [];
    allRows.push(...batch);
    if (batch.length < batchSize) {
      break;
    }
    offset += batchSize;
  }

  return { rows: allRows, error: null };
}

function buildDistribution(
  values: string[],
  labelTransform?: (raw: string) => string
) {
  let specifiedCount = 0;
  let unspecifiedCount = 0;
  const counts = new Map<string, number>();

  for (const rawVal of values) {
    const trimmed = rawVal.trim();
    if (!trimmed) {
      unspecifiedCount += 1;
      continue;
    }
    specifiedCount += 1;
    const label = labelTransform ? labelTransform(trimmed) : trimmed;
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }

  const total = specifiedCount + unspecifiedCount;
  const buckets = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([label, count]) => ({
      label,
      count,
      percentageOfSpecified:
        specifiedCount > 0 ? Math.round((count / specifiedCount) * 1000) / 10 : 0,
      percentageOfTotal: total > 0 ? Math.round((count / total) * 1000) / 10 : 0,
    }));

  return {
    total,
    specifiedCount,
    unspecifiedCount,
    buckets,
  };
}

const EXPERIENCE_LABELS: Record<string, string> = {
  none: 'None',
  lt1: 'Under 1 year',
  '1to3': '1-3 years',
  '3plus': '3+ years',
};

function computeSummaryStats(
  rows: WaitlistRegistrationRecord[],
  nowMs: number,
  tzOffsetMin: number
) {
  const dayStart = startOfLocalDayUtcMs(nowMs, tzOffsetMin);
  const weekStart = startOfLocalWeekUtcMs(nowMs, tzOffsetMin);
  const monthStart = startOfLocalMonthUtcMs(nowMs, tzOffsetMin);

  let today = 0;
  let thisWeek = 0;
  let thisMonth = 0;
  let marketingOptIns = 0;
  let activeRegistrations = 0;
  let cancelledRegistrations = 0;
  const dayCounts = new Map<string, number>();

  for (const r of rows) {
    if (r.registration_status === 'unsubscribed') {
      cancelledRegistrations += 1;
      continue;
    }
    activeRegistrations += 1;
    const ts = Date.parse(r.signup_timestamp);
    if (!Number.isNaN(ts)) {
      if (ts >= dayStart) today += 1;
      if (ts >= weekStart) thisWeek += 1;
      if (ts >= monthStart) thisMonth += 1;
      const dayKey = formatDayInOffset(ts, tzOffsetMin);
      dayCounts.set(dayKey, (dayCounts.get(dayKey) ?? 0) + 1);
    }
    if (r.marketing_consent) marketingOptIns += 1;
  }

  const totalRegistrations = activeRegistrations;
  const marketingOptInPercentage =
    activeRegistrations > 0
      ? Math.round((marketingOptIns / activeRegistrations) * 1000) / 10
      : 0;

  return {
    totalRegistrations,
    activeRegistrations,
    cancelledRegistrations,
    today,
    thisWeek,
    thisMonth,
    marketingOptIns,
    marketingOptInPercentage,
    dayCounts,
  };
}

function buildDailySeries(
  dayCounts: Map<string, number>,
  range: string,
  nowMs: number,
  tzOffsetMin: number
): Array<{ date: string; count: number }> {
  const todayKey = formatDayInOffset(nowMs, tzOffsetMin);
  let startDayMs: number;
  const todayMidnightLocal = Date.parse(`${todayKey}T00:00:00Z`);

  if (range === '7d') {
    startDayMs = todayMidnightLocal - 6 * 86_400_000;
  } else if (range === '30d') {
    startDayMs = todayMidnightLocal - 29 * 86_400_000;
  } else if (range === '90d') {
    startDayMs = todayMidnightLocal - 89 * 86_400_000;
  } else {
    const keys = Array.from(dayCounts.keys()).sort();
    if (keys.length === 0) {
      startDayMs = todayMidnightLocal - 29 * 86_400_000;
    } else {
      startDayMs = Date.parse(`${keys[0]}T00:00:00Z`);
    }
  }

  const out: Array<{ date: string; count: number }> = [];
  for (let ms = startDayMs; ms <= todayMidnightLocal; ms += 86_400_000) {
    const key = new Date(ms).toISOString().slice(0, 10);
    out.push({ date: key, count: dayCounts.get(key) ?? 0 });
  }
  return out;
}

async function isAllowedAdminInDbOrEnv(
  email: string | undefined,
  envAllowlist: Set<string>,
  supabaseAdmin: AdminDbClient
): Promise<boolean> {
  if (!email) return false;
  if (isAuthorizedAdminEmail(email, envAllowlist)) return true;

  const { data, error } = await supabaseAdmin.rpc('is_allowed_admin_email', {
    p_email: email.trim().toLowerCase(),
  });
  return !error && data === true;
}

export function validateAdminSignupPassword(password: string, email: string): string | null {
  if (typeof password !== 'string' || password.length < 10 || password.length > 128) {
    return 'Password must be between 10 and 128 characters.';
  }
  const lower = password.trim().toLowerCase();
  if (WEAK_ADMIN_PASSWORDS.has(lower) || lower === email.trim().toLowerCase()) {
    return 'Choose a stronger password (avoid common or easily guessed phrases).';
  }
  if (new Set(password).size < 4) {
    return 'Choose a stronger password with more character variety.';
  }
  return null;
}

async function handleAdminSignupPost(
  req: Request,
  supabaseAdmin: AdminDbClient,
  tokenSecret: string,
  getEnv: (name: string) => string | undefined,
  logError: (event: string, meta?: Record<string, unknown>) => void
): Promise<Response> {
  const rawIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip')?.trim() ||
    'unknown';
  const ipHash = await sha256Hex(`admin-signup-ip:${tokenSecret}:${rawIp}`);
  const { data: ipAllowed, error: ipRateErr } = await supabaseAdmin.rpc(
    'check_waitlist_rate_limit',
    {
      p_key_hash: ipHash,
      p_limit: RATE_LIMIT_SIGNUP_MAX,
      p_window_seconds: RATE_LIMIT_WINDOW_SEC,
    }
  );
  if (!ipRateErr && ipAllowed === false) {
    return json(
      req,
      getEnv,
      { ok: false, error: 'Too many setup attempts. Please wait a few minutes and try again.' },
      429,
      { 'Retry-After': String(RATE_LIMIT_WINDOW_SEC) }
    );
  }

  const contentLength = Number(req.headers.get('content-length') ?? '0');
  if (Number.isFinite(contentLength) && contentLength > 4096) {
    return json(req, getEnv, { ok: false, error: 'Request payload is too large.' }, 413);
  }

  let body: { email?: unknown; setupCode?: unknown; password?: unknown };
  try {
    const rawText = await req.text();
    if (rawText.length > 4096) {
      return json(req, getEnv, { ok: false, error: 'Request payload is too large.' }, 413);
    }
    body = JSON.parse(rawText) as { email?: unknown; setupCode?: unknown; password?: unknown };
  } catch {
    return json(req, getEnv, { ok: false, error: 'Invalid request body.' }, 400);
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const setupCode = typeof body.setupCode === 'string' ? body.setupCode.trim().toUpperCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json(req, getEnv, { ok: false, error: 'Enter a valid email address.' }, 400);
  }
  if (!setupCode || setupCode.length < 8 || setupCode.length > 64) {
    return json(req, getEnv, { ok: false, error: 'Enter your one-time setup code.' }, 400);
  }

  const passwordError = validateAdminSignupPassword(password, email);
  if (passwordError) {
    return json(req, getEnv, { ok: false, error: passwordError }, 400);
  }

  if (!supabaseAdmin.auth.admin?.createUser) {
    logError('admin_signup_missing_auth_admin', {});
    return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
  }

  const setupCodeHash = await sha256Hex(`admin-setup:${email}:${setupCode}`);
  const { data: claimResult, error: claimErr } = await supabaseAdmin.rpc('claim_admin_signup', {
    p_email: email,
    p_setup_code_hash: setupCodeHash,
  });

  if (claimErr) {
    logError('admin_signup_claim_failed', { code: claimErr.code });
    return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
  }

  if (claimResult === 'already_registered') {
    return json(
      req,
      getEnv,
      { ok: false, error: 'This administrator account is already set up. Use Sign in instead.' },
      409
    );
  }

  if (claimResult !== 'claimed') {
    logError('admin_signup_rejected', { reason: String(claimResult) });
    return json(
      req,
      getEnv,
      {
        ok: false,
        error: 'Unable to complete first-time setup. Check your authorized email and setup code.',
      },
      403
    );
  }

  const { error: createErr } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (createErr) {
    const msg = (createErr.message ?? '').toLowerCase();
    const isDuplicate =
      msg.includes('already') || createErr.code === 'email_exists' || createErr.status === 422;

    if (isDuplicate) {
      return json(
        req,
        getEnv,
        { ok: false, error: 'This administrator account already exists. Use Sign in instead.' },
        409
      );
    }

    await supabaseAdmin.rpc('release_admin_signup', {
      p_email: email,
      p_setup_code_hash: setupCodeHash,
    });
    logError('admin_signup_create_user_failed', { code: createErr.code ?? 'unknown' });
    return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
  }

  return json(req, getEnv, { ok: true, email }, 201);
}

export async function handleAdminRequest(
  req: Request,
  deps: AdminHandlerDeps
): Promise<Response> {
  const { createDbClient, getEnv, nowFn = Date.now, logError = console.error } = deps;

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: buildCorsHeaders(req, getEnv) });
  }

  const supabaseUrl = getEnv('SUPABASE_URL') ?? '';
  const serviceKey = getServiceSecretKey(getEnv);
  const tokenSecret = getEnv('WAITLIST_TOKEN_SECRET') || serviceKey;
  const allowlist = parseAdminAllowlist(getEnv('ADMIN_ALLOWED_EMAILS'));

  if (!supabaseUrl || !serviceKey) {
    return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
  }

  const supabaseAdmin = createDbClient(supabaseUrl, serviceKey);
  const url = new URL(req.url);
  const action = url.searchParams.get('action') ?? 'overview';

  if (req.method === 'POST' && action === 'signup') {
    return handleAdminSignupPost(req, supabaseAdmin, tokenSecret, getEnv, logError);
  }

  if (req.method !== 'GET') {
    return json(req, getEnv, { ok: false, error: 'Method not allowed.' }, 405);
  }

  const nowMs = nowFn();

  // IP-level burst protection prior to JWT validation
  const rawIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip')?.trim() ||
    'unknown';
  const ipHash = await sha256Hex(`admin-ip:${tokenSecret}:${rawIp}`);
  const { data: ipAllowed, error: ipRateErr } = await supabaseAdmin.rpc(
    'check_waitlist_rate_limit',
    {
      p_key_hash: ipHash,
      p_limit: RATE_LIMIT_ANON_MAX,
      p_window_seconds: RATE_LIMIT_WINDOW_SEC,
    }
  );
  if (!ipRateErr && ipAllowed === false) {
    return json(
      req,
      getEnv,
      { ok: false, error: 'Too many requests. Please try again later.' },
      429,
      { 'Retry-After': String(RATE_LIMIT_WINDOW_SEC) }
    );
  }

  // Mandatory Supabase Auth JWT verification
  const authHeader = req.headers.get('authorization')?.trim() ?? '';
  const bearerMatch = /^Bearer\s+([^\s]+)$/i.exec(authHeader);
  if (!bearerMatch) {
    return json(req, getEnv, { ok: false, error: 'Authentication required.' }, 401);
  }

  const jwt = bearerMatch[1];
  const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(jwt);
  const user = userData?.user ?? null;

  if (userErr || !user || !user.email) {
    return json(
      req,
      getEnv,
      { ok: false, error: 'Session invalid or expired. Please sign in again.' },
      401
    );
  }

  const isConfirmed = Boolean(user.email_confirmed_at || user.confirmed_at);
  const isAllowlisted = isConfirmed
    ? await isAllowedAdminInDbOrEnv(user.email, allowlist, supabaseAdmin)
    : false;
  if (!isConfirmed || !isAllowlisted) {
    logError('admin_access_denied', { reason: isConfirmed ? 'not_allowlisted' : 'unconfirmed' });
    return json(
      req,
      getEnv,
      { ok: false, error: 'You are not authorized to access this dashboard.' },
      403
    );
  }

  // Per-admin distributed rate limit
  const adminHash = await sha256Hex(`admin-user:${tokenSecret}:${user.id}`);
  const { data: adminAllowed, error: adminRateErr } = await supabaseAdmin.rpc(
    'check_waitlist_rate_limit',
    {
      p_key_hash: adminHash,
      p_limit: RATE_LIMIT_ADMIN_MAX,
      p_window_seconds: RATE_LIMIT_WINDOW_SEC,
    }
  );
  if (!adminRateErr && adminAllowed === false) {
    return json(
      req,
      getEnv,
      { ok: false, error: 'Rate limit reached. Please wait a moment.' },
      429,
      { 'Retry-After': String(RATE_LIMIT_WINDOW_SEC) }
    );
  }

  const tzOffsetMin = clampTzOffset(url.searchParams.get('tzOffset'));

  // 1. Admin session check
  if (action === 'me') {
    return json(req, getEnv, {
      ok: true,
      admin: {
        email: user.email,
      },
    });
  }

  // 2. Dashboard overview KPIs, trend chart, and latest 8 registrations
  if (action === 'overview') {
    const rawRange = url.searchParams.get('range') ?? '30d';
    const range = ALLOWED_RANGES.has(rawRange) ? rawRange : '30d';

    const { rows: summaryRows, error: statsErr } = await fetchAllBatched(() =>
      supabaseAdmin
        .from('waitlist_registrations')
        .select('signup_timestamp, marketing_consent, registration_status')
        .order('signup_timestamp', { ascending: false })
    );

    if (statsErr) {
      logError('admin_overview_stats_failed', { code: statsErr.code });
      return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
    }

    const { data: recentData, error: recentErr } = await supabaseAdmin
      .from('waitlist_registrations')
      .select('*')
      .neq('registration_status', 'unsubscribed')
      .order('signup_timestamp', { ascending: false })
      .range(0, 7);

    if (recentErr) {
      logError('admin_overview_recent_failed', { code: recentErr.code });
      return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
    }

    const { data: cancelledData, error: cancelledErr } = await supabaseAdmin
      .from('waitlist_registrations')
      .select('*')
      .eq('registration_status', 'unsubscribed')
      .order('updated_at', { ascending: false })
      .range(0, 7);

    if (cancelledErr) {
      logError('admin_overview_cancellations_failed', { code: cancelledErr.code });
      return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
    }

    const stats = computeSummaryStats(summaryRows, nowMs, tzOffsetMin);
    const trend = buildDailySeries(stats.dayCounts, range, nowMs, tzOffsetMin);

    return json(req, getEnv, {
      ok: true,
      kpis: {
        totalRegistrations: stats.totalRegistrations,
        activeRegistrations: stats.activeRegistrations,
        cancelledRegistrations: stats.cancelledRegistrations,
        today: stats.today,
        thisWeek: stats.thisWeek,
        thisMonth: stats.thisMonth,
        marketingOptIns: stats.marketingOptIns,
        marketingOptInPercentage: stats.marketingOptInPercentage,
      },
      range,
      trend,
      recent: (recentData ?? []).map(sanitizeRegistrationView),
      cancellations: (cancelledData ?? []).map(sanitizeRegistrationView),
    });
  }

  // 3. Server-side filtered, sorted, paginated registrations table + distinct filter options
  if (action === 'registrations') {
    const filters = parseRegistrationFilters(url.searchParams);
    const from = (filters.page - 1) * filters.pageSize;
    const to = from + filters.pageSize - 1;

    const query = applyRegistrationFilters(
      supabaseAdmin.from('waitlist_registrations').select('*', { count: 'exact' }),
      filters
    );

    const { data, count, error } = await query.range(from, to);

    if (error) {
      logError('admin_registrations_query_failed', { code: error.code });
      return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
    }

    const { rows: facetRows, error: facetErr } = await fetchAllBatched(() =>
      supabaseAdmin
        .from('waitlist_registrations')
        .select('country, markets')
        .order('signup_timestamp', { ascending: false })
    );

    const countriesSet = new Set<string>();
    const marketsSet = new Set<string>();
    if (!facetErr) {
      for (const r of facetRows) {
        if (r.country?.trim()) countriesSet.add(r.country.trim());
        if (r.markets?.trim()) marketsSet.add(r.markets.trim());
      }
    }

    let cancelledItems: ReturnType<typeof sanitizeRegistrationView>[] = [];
    if (filters.status === 'all') {
      const cancelledFilters: SanitizedRegistrationFilters = {
        ...filters,
        status: 'unsubscribed',
        page: 1,
        pageSize: 50,
      };
      const { rows: cancelledRows, error: cancelledListErr } = await fetchAllBatched(() =>
        applyRegistrationFilters(
          supabaseAdmin.from('waitlist_registrations').select('*'),
          cancelledFilters
        )
      );
      if (!cancelledListErr) {
        cancelledItems = cancelledRows
          .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
          .map(sanitizeRegistrationView);
      }
    }

    const totalCount = typeof count === 'number' ? count : (data ?? []).length;
    const totalPages = Math.max(1, Math.ceil(totalCount / filters.pageSize));

    return json(req, getEnv, {
      ok: true,
      items: (data ?? []).map(sanitizeRegistrationView),
      cancelledItems,
      totalCount,
      page: filters.page,
      pageSize: filters.pageSize,
      totalPages,
      filterOptions: {
        countries: Array.from(countriesSet).sort((a, b) => a.localeCompare(b)),
        markets: Array.from(marketsSet).sort((a, b) => a.localeCompare(b)),
      },
    });
  }

  // 4. Analytics & insights distributions (active registrations only)
  if (action === 'analytics') {
    const { rows, error } = await fetchAllBatched(() =>
      supabaseAdmin
        .from('waitlist_registrations')
        .select('signup_timestamp, marketing_consent, registration_status, country, experience, markets, signup_source, utm_source')
        .neq('registration_status', 'unsubscribed')
        .order('signup_timestamp', { ascending: false })
    );

    if (error) {
      logError('admin_analytics_query_failed', { code: error.code });
      return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
    }

    const stats = computeSummaryStats(rows, nowMs, tzOffsetMin);
    const dailySeries = buildDailySeries(stats.dayCounts, '30d', nowMs, tzOffsetMin);

    const weeklyMap = new Map<string, number>();
    const monthlyMap = new Map<string, number>();
    for (const r of rows) {
      const ts = Date.parse(r.signup_timestamp);
      if (Number.isNaN(ts)) continue;
      const weekKey = formatDayInOffset(startOfLocalWeekUtcMs(ts, tzOffsetMin), tzOffsetMin);
      const monthKey = formatDayInOffset(ts, tzOffsetMin).slice(0, 7);
      weeklyMap.set(weekKey, (weeklyMap.get(weekKey) ?? 0) + 1);
      monthlyMap.set(monthKey, (monthlyMap.get(monthKey) ?? 0) + 1);
    }

    const weeklyTotals = Array.from(weeklyMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-12)
      .map(([weekStart, count]) => ({ weekStart, count }));

    const monthlyTotals = Array.from(monthlyMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([month, count]) => ({ month, count }));

    const sourceValues = rows.map((r) => {
      const src = r.signup_source?.trim() || r.utm_source?.trim() || '';
      return src;
    });

    return json(req, getEnv, {
      ok: true,
      totals: {
        totalRegistrations: stats.totalRegistrations,
        today: stats.today,
        thisWeek: stats.thisWeek,
        thisMonth: stats.thisMonth,
        marketingOptIns: stats.marketingOptIns,
        marketingOptInPercentage: stats.marketingOptInPercentage,
      },
      dailySeries,
      weeklyTotals,
      monthlyTotals,
      distributions: {
        countries: buildDistribution(rows.map((r) => r.country ?? '')),
        experiences: buildDistribution(
          rows.map((r) => r.experience ?? ''),
          (code) => EXPERIENCE_LABELS[code] ?? code
        ),
        markets: buildDistribution(rows.map((r) => r.markets ?? '')),
        sources: buildDistribution(sourceValues),
      },
    });
  }

  // 5. Filtered CSV export (all matching rows, formula-injection safe)
  if (action === 'export') {
    const filters = parseRegistrationFilters(url.searchParams);
    const { rows, error } = await fetchAllBatched(() =>
      applyRegistrationFilters(
        supabaseAdmin.from('waitlist_registrations').select('*'),
        filters
      )
    );

    if (error) {
      logError('admin_export_query_failed', { code: error.code });
      return json(req, getEnv, { ok: false, error: GENERIC_ERROR }, 500);
    }

    const csv = buildRegistrationsCsv(rows);
    const dateStamp = new Date(nowMs).toISOString().slice(0, 10);

    return new Response(csv, {
      status: 200,
      headers: {
        ...buildCorsHeaders(req, getEnv),
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="candles-wicks-waitlist-${dateStamp}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  }

  return json(req, getEnv, { ok: false, error: 'Unsupported admin action.' }, 400);
}
