import { describe, expect, it } from 'vitest';
import {
  buildRegistrationsCsv,
  escapeCsvCell,
  handleAdminRequest,
  isAuthorizedAdminEmail,
  parseAdminAllowlist,
  type AdminDbClient,
  type AdminDbQueryBuilder,
  type AdminUserAuth,
  type WaitlistRegistrationRecord,
} from '../supabase/functions/admin/handler.js';
import { getRouteSeo, normalizeRoute } from '../src/lib/routerContext.js';
import { renderRoute } from '../src/entry-server.js';

function makeSampleRow(
  idx: number,
  overrides: Partial<WaitlistRegistrationRecord> = {}
): WaitlistRegistrationRecord {
  const baseTs = Date.UTC(2026, 11, 20, 10, 0, 0) + idx * 3600_000;
  return {
    id: `00000000-0000-4000-8000-${String(idx).padStart(12, '0')}`,
    name: `Trader ${idx}`,
    email: `trader${idx}@example.com`,
    signup_timestamp: new Date(baseTs).toISOString(),
    signup_source: idx % 2 === 0 ? 'ig' : '',
    utm_source: idx % 2 === 0 ? 'instagram' : '',
    utm_medium: 'bio',
    utm_campaign: 'launch',
    landing_path: '/waitlist',
    marketing_consent: idx % 3 === 0,
    consent_text_version: 'v1-2026-12',
    consent_at: idx % 3 === 0 ? new Date(baseTs).toISOString() : null,
    registration_status: idx % 4 === 0 ? 'profile_completed' : 'registered',
    welcome_email_sent_at: new Date(baseTs + 1000).toISOString(),
    welcome_email_claimed_at: new Date(baseTs + 500).toISOString(),
    country: idx % 3 === 0 ? 'India' : idx % 3 === 1 ? 'Singapore' : '',
    experience: idx % 2 === 0 ? '1to3' : '',
    markets: idx % 2 === 0 ? 'Macro, Equities' : '',
    goal: 'learn',
    involvement: 'learn',
    whatsapp: '',
    whatsapp_ok: false,
    updated_at: new Date(baseTs + 2000).toISOString(),
    ...overrides,
  };
}

function createAdminHarness(options?: {
  rows?: WaitlistRegistrationRecord[];
  tokenUsers?: Record<string, AdminUserAuth | null>;
  allowlist?: string;
  dbAllowlist?: Record<string, { setupCodeHash: string | null; completed: boolean }>;
  createUserError?: { message?: string; status?: number; code?: string } | null;
  nowMs?: number;
}) {
  const rows = options?.rows ?? [
    makeSampleRow(1, { signup_timestamp: '2026-12-23T08:00:00.000Z', name: 'Zoya Khan' }),
    makeSampleRow(2, { signup_timestamp: '2026-12-22T11:00:00.000Z', name: 'Aarav Patel' }),
    makeSampleRow(3, {
      signup_timestamp: '2026-12-10T09:00:00.000Z',
      name: '=cmd|calc',
      email: 'formula@example.com',
      markets: 'Gold, "SPX"',
      country: 'United Arab Emirates',
      marketing_consent: true,
    }),
  ];

  const envMap: Record<string, string> = {
    SUPABASE_URL: 'https://cvarxdohbblxsgumzvlt.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'test-service-role-secret',
    WAITLIST_TOKEN_SECRET: 'test-token-secret-32-chars-minimum',
    ADMIN_ALLOWED_EMAILS: options?.allowlist ?? 'shwet@candlesandwicks.si,madhav@candlesandwicks.si',
  };

  const tokenUsers: Record<string, AdminUserAuth | null> = options?.tokenUsers ?? {
    'valid-admin-jwt': {
      id: 'user-admin-1',
      email: 'shwet@candlesandwicks.si',
      email_confirmed_at: '2026-12-20T00:00:00Z',
    },
    'valid-madhav-jwt': {
      id: 'user-admin-2',
      email: 'Madhav@CandlesAndWicks.si',
      email_confirmed_at: '2026-12-20T00:00:00Z',
    },
    'non-admin-jwt': {
      id: 'user-random',
      email: 'outsider@gmail.com',
      email_confirmed_at: '2026-12-20T00:00:00Z',
    },
    'unconfirmed-admin-jwt': {
      id: 'user-unconfirmed',
      email: 'shwet@candlesandwicks.si',
      email_confirmed_at: null,
    },
  };

  const dbAllowlist = new Map<string, { setupCodeHash: string | null; completed: boolean }>(
    Object.entries(options?.dbAllowlist ?? {})
  );
  const createdUsers: Array<{ email: string; password: string; email_confirm: boolean }> = [];
  let dbQueryCount = 0;
  const loggedErrors: Array<{ event: string; meta?: Record<string, unknown> }> = [];

  const createQueryBuilder = (): AdminDbQueryBuilder => {
    const predicates: Array<(row: WaitlistRegistrationRecord) => boolean> = [];
    let orderCol: keyof WaitlistRegistrationRecord = 'signup_timestamp';
    let orderAsc = false;

    const builder: AdminDbQueryBuilder = {
      select() {
        return builder;
      },
      or(expr: string) {
        const match = /%([^%]+)%/.exec(expr);
        const needle = (match?.[1] ?? '').toLowerCase();
        predicates.push(
          (r) =>
            r.name.toLowerCase().includes(needle) || r.email.toLowerCase().includes(needle)
        );
        return builder;
      },
      eq(col: string, val: string | boolean) {
        predicates.push((r) => (r as unknown as Record<string, unknown>)[col] === val);
        return builder;
      },
      neq(col: string, val: string | boolean) {
        predicates.push((r) => (r as unknown as Record<string, unknown>)[col] !== val);
        return builder;
      },
      ilike(col: string, pattern: string) {
        const needle = pattern.replace(/%/g, '').toLowerCase();
        predicates.push((r) =>
          String((r as unknown as Record<string, unknown>)[col] ?? '')
            .toLowerCase()
            .includes(needle)
        );
        return builder;
      },
      gte(col: string, val: string) {
        predicates.push((r) => String((r as unknown as Record<string, unknown>)[col] ?? '') >= val);
        return builder;
      },
      lte(col: string, val: string) {
        predicates.push((r) => String((r as unknown as Record<string, unknown>)[col] ?? '') <= val);
        return builder;
      },
      order(col: string, opts: { ascending: boolean }) {
        orderCol = col as keyof WaitlistRegistrationRecord;
        orderAsc = opts.ascending;
        return builder;
      },
      async range(from: number, to: number) {
        dbQueryCount += 1;
        const filtered = rows.filter((r) => predicates.every((fn) => fn(r)));
        filtered.sort((a, b) => {
          const av = String(a[orderCol] ?? '');
          const bv = String(b[orderCol] ?? '');
          return orderAsc ? av.localeCompare(bv) : bv.localeCompare(av);
        });
        return {
          data: filtered.slice(from, to + 1),
          count: filtered.length,
          error: null,
        };
      },
    };
    return builder;
  };

  const dbClient: AdminDbClient = {
    auth: {
      async getUser(jwt: string) {
        const u = tokenUsers[jwt] ?? null;
        return {
          data: { user: u },
          error: u ? null : { message: 'invalid jwt' },
        };
      },
      admin: {
        async createUser(attrs) {
          if (options?.createUserError) {
            return { data: { user: null }, error: options.createUserError };
          }
          createdUsers.push(attrs);
          return {
            data: {
              user: {
                id: `created-${createdUsers.length}`,
                email: attrs.email,
                email_confirmed_at: '2026-12-24T00:00:00Z',
              },
            },
            error: null,
          };
        },
      },
    },
    from() {
      return createQueryBuilder();
    },
    async rpc(fn, params) {
      if (fn === 'check_waitlist_rate_limit') {
        return { data: true, error: null };
      }
      if (fn === 'is_allowed_admin_email') {
        const email = String(params.p_email ?? '').trim().toLowerCase();
        return { data: dbAllowlist.has(email), error: null };
      }
      if (fn === 'claim_admin_signup') {
        const email = String(params.p_email ?? '').trim().toLowerCase();
        const codeHash = String(params.p_setup_code_hash ?? '');
        const entry = dbAllowlist.get(email);
        if (!entry) return { data: 'not_allowed', error: null };
        if (entry.completed) return { data: 'already_registered', error: null };
        if (!entry.setupCodeHash || entry.setupCodeHash !== codeHash) {
          return { data: 'invalid_code', error: null };
        }
        entry.completed = true;
        entry.setupCodeHash = null;
        return { data: 'claimed', error: null };
      }
      if (fn === 'release_admin_signup') {
        const email = String(params.p_email ?? '').trim().toLowerCase();
        const entry = dbAllowlist.get(email);
        if (entry) {
          entry.completed = false;
          entry.setupCodeHash = String(params.p_setup_code_hash ?? '');
        }
        return { data: null, error: null };
      }
      return { data: null, error: null };
    },
  };

  async function invoke(pathAndQuery: string, jwt?: string, method = 'GET', body?: unknown) {
    const headers: Record<string, string> = {};
    if (jwt) headers.Authorization = `Bearer ${jwt}`;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    return handleAdminRequest(
      new Request(`https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/admin${pathAndQuery}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      }),
      {
        createDbClient: () => dbClient,
        getEnv: (name: string) => envMap[name],
        nowFn: () => options?.nowMs ?? Date.parse('2026-12-23T12:00:00.000Z'),
        logError: (event, meta) => {
          loggedErrors.push({ event, meta });
        },
      }
    );
  }

  return {
    invoke,
    getDbQueryCount: () => dbQueryCount,
    loggedErrors,
    createdUsers,
    dbAllowlist,
  };
}

describe('Admin authentication, authorization, and read-only enforcement', () => {
  it('rejects unauthenticated, invalid JWT, unconfirmed, and non-admin requests before touching database', async () => {
    const harness = createAdminHarness();

    const noAuth = await harness.invoke('?action=overview');
    expect(noAuth.status).toBe(401);

    const expiredAuth = await harness.invoke('?action=registrations', 'expired-or-bogus-jwt');
    expect(expiredAuth.status).toBe(401);

    const nonAdmin = await harness.invoke('?action=registrations', 'non-admin-jwt');
    expect(nonAdmin.status).toBe(403);

    const unconfirmedAdmin = await harness.invoke('?action=me', 'unconfirmed-admin-jwt');
    expect(unconfirmedAdmin.status).toBe(403);

    const nonGet = await harness.invoke('?action=registrations', 'valid-admin-jwt', 'POST');
    expect(nonGet.status).toBe(405);

    expect(harness.getDbQueryCount()).toBe(0);
    expect(JSON.stringify(harness.loggedErrors)).not.toContain('shwet@');
    expect(JSON.stringify(harness.loggedErrors)).not.toContain('outsider@gmail.com');
  });

  it('fails closed when ADMIN_ALLOWED_EMAILS is unset and authorizes case-insensitive allowlist emails', async () => {
    const emptyAllowlist = createAdminHarness({ allowlist: '' });
    const denied = await emptyAllowlist.invoke('?action=me', 'valid-admin-jwt');
    expect(denied.status).toBe(403);

    const allowSet = parseAdminAllowlist('Shwet@candlesandwicks.si, madhav@candlesandwicks.si');
    expect(isAuthorizedAdminEmail('madhav@candlesandwicks.si', allowSet)).toBe(true);
    expect(isAuthorizedAdminEmail('other@candlesandwicks.si', allowSet)).toBe(false);

    const harness = createAdminHarness();
    const madhavOk = await harness.invoke('?action=me', 'valid-madhav-jwt');
    expect(madhavOk.status).toBe(200);
    expect(await madhavOk.json()).toEqual({
      ok: true,
      admin: { email: 'Madhav@CandlesAndWicks.si' },
    });
  });

  it('authorizes admins stored in private.admin_allowlist when ADMIN_ALLOWED_EMAILS env is unset', async () => {
    const dbBacked = createAdminHarness({
      allowlist: '',
      dbAllowlist: {
        'shwet@candlesandwicks.si': { setupCodeHash: null, completed: true },
      },
    });
    const ok = await dbBacked.invoke('?action=me', 'valid-admin-jwt');
    expect(ok.status).toBe(200);

    const denied = await dbBacked.invoke('?action=me', 'valid-madhav-jwt');
    expect(denied.status).toBe(403);
  });

  it('supports one-time allowlisted admin signup once, rejects weak passwords and wrong setup codes', async () => {
    const code = 'CW-ABCD-EFGH-JKLM';
    const digest = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(`admin-setup:shwet@candlesandwicks.si:${code}`)
    );
    const codeHash = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    const harness = createAdminHarness({
      allowlist: '',
      dbAllowlist: {
        'shwet@candlesandwicks.si': { setupCodeHash: codeHash, completed: false },
      },
    });

    const weakPw = await harness.invoke('?action=signup', undefined, 'POST', {
      email: 'shwet@candlesandwicks.si',
      setupCode: code,
      password: 'admin123',
    });
    expect(weakPw.status).toBe(400);

    const badCode = await harness.invoke('?action=signup', undefined, 'POST', {
      email: 'shwet@candlesandwicks.si',
      setupCode: 'CW-WRONG-CODE-HERE',
      password: 'StrongPassword!2026',
    });
    expect(badCode.status).toBe(403);

    const outsider = await harness.invoke('?action=signup', undefined, 'POST', {
      email: 'stranger@example.com',
      setupCode: code,
      password: 'StrongPassword!2026',
    });
    expect(outsider.status).toBe(403);

    const ok = await harness.invoke('?action=signup', undefined, 'POST', {
      email: 'Shwet@CandlesAndWicks.si',
      setupCode: 'cw-abcd-efgh-jklm',
      password: 'StrongPassword!2026',
    });
    expect(ok.status).toBe(201);
    expect(harness.createdUsers).toHaveLength(1);
    expect(harness.createdUsers[0].email_confirm).toBe(true);

    const replay = await harness.invoke('?action=signup', undefined, 'POST', {
      email: 'shwet@candlesandwicks.si',
      setupCode: code,
      password: 'DifferentPassword!2026',
    });
    expect(replay.status).toBe(409);
  });
});

describe('Admin overview KPIs, filtering, pagination, analytics, and CSV export', () => {
  it('computes overview KPIs from actual records without exposing internal row UUIDs', async () => {
    const harness = createAdminHarness();
    const res = await harness.invoke('?action=overview&range=7d&tzOffset=0', 'valid-admin-jwt');
    expect(res.status).toBe(200);

    const body = (await res.json()) as {
      ok: boolean;
      kpis: Record<string, number>;
      trend: Array<{ date: string; count: number }>;
      recent: Array<Record<string, unknown>>;
    };

    expect(body.kpis.totalRegistrations).toBe(3);
    expect(body.kpis.activeRegistrations).toBe(3);
    expect(body.kpis.cancelledRegistrations).toBe(0);
    expect(body.kpis.today).toBe(1);
    expect(body.kpis.thisWeek).toBe(2);
    expect(body.kpis.thisMonth).toBe(3);
    expect(body.kpis.marketingOptIns).toBe(1);
    expect(body.kpis.marketingOptInPercentage).toBe(33.3);
    expect(body.trend).toHaveLength(7);
    expect(body.recent).toHaveLength(3);
    expect(body.cancellations).toEqual([]);
    expect(body.recent[0].id).toBeUndefined();
  });

  it('decreases active registration counts and separates cancelled registrants into cancelledItems and overview cancellations', async () => {
    const cancelledRow = makeSampleRow(9, {
      name: 'Cancelled User',
      email: 'cancelled@example.com',
      registration_status: 'unsubscribed',
      marketing_consent: false,
    });
    const harness = createAdminHarness({ rows: [cancelledRow] });
    const res = await harness.invoke('?action=overview&range=7d&tzOffset=0', 'valid-admin-jwt');
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      kpis: {
        totalRegistrations: number;
        cancelledRegistrations: number;
        activeRegistrations: number;
      };
      recent: unknown[];
      cancellations: Array<{ name: string; email: string }>;
    };
    expect(body.kpis.totalRegistrations).toBe(0);
    expect(body.kpis.cancelledRegistrations).toBe(1);
    expect(body.kpis.activeRegistrations).toBe(0);
    expect(body.recent).toHaveLength(0);
    expect(body.cancellations).toHaveLength(1);
    expect(body.cancellations[0].name).toBe('Cancelled User');

    const regRes = await harness.invoke('?action=registrations&page=1&pageSize=25', 'valid-admin-jwt');
    expect(regRes.status).toBe(200);
    const regBody = (await regRes.json()) as {
      items: unknown[];
      cancelledItems: Array<{ name: string }>;
      totalCount: number;
    };
    expect(regBody.items).toHaveLength(0);
    expect(regBody.totalCount).toBe(0);
    expect(regBody.cancelledItems).toHaveLength(1);
    expect(regBody.cancelledItems[0].name).toBe('Cancelled User');
  });

  it('supports combined search, filters, sorting, and multi-page server-side pagination', async () => {
    const manyRows = Array.from({ length: 15 }, (_, i) =>
      makeSampleRow(i + 1, {
        name: i === 0 ? 'Unique Target User' : `Member ${String(i + 1).padStart(2, '0')}`,
        email: i === 0 ? 'target@candlesandwicks.si' : `m${i + 1}@example.com`,
      })
    );
    const harness = createAdminHarness({ rows: manyRows });

    const page1 = await harness.invoke('?action=registrations&page=1&pageSize=10&sort=newest', 'valid-admin-jwt');
    expect(page1.status).toBe(200);
    const p1Body = (await page1.json()) as {
      items: unknown[];
      totalCount: number;
      totalPages: number;
      page: number;
    };
    expect(p1Body.items).toHaveLength(10);
    expect(p1Body.totalCount).toBe(15);
    expect(p1Body.totalPages).toBe(2);

    const searchRes = await harness.invoke(
      '?action=registrations&q=target@candlesandwicks.si&page=1&pageSize=10',
      'valid-admin-jwt'
    );
    const searchBody = (await searchRes.json()) as {
      items: Array<{ email: string }>;
      totalCount: number;
    };
    expect(searchBody.totalCount).toBe(1);
    expect(searchBody.items[0].email).toBe('target@candlesandwicks.si');

    const consentRes = await harness.invoke(
      '?action=registrations&consent=yes&sort=name_asc&page=1&pageSize=25',
      'valid-admin-jwt'
    );
    const consentBody = (await consentRes.json()) as {
      items: Array<{ marketing_consent: boolean }>;
    };
    expect(consentBody.items.length).toBeGreaterThan(0);
    expect(consentBody.items.every((item) => item.marketing_consent === true)).toBe(true);
  });

  it('escapes commas/quotes and prevents CSV formula injection while exporting all matching records across pages', async () => {
    expect(escapeCsvCell('=1+1')).toBe('"\'=1+1"');
    expect(escapeCsvCell('+SUM(A1:A2)')).toBe('"\'+SUM(A1:A2)"');
    expect(escapeCsvCell('-cmd')).toBe('"\'-cmd"');
    expect(escapeCsvCell('@evil')).toBe('"\'@evil"');
    expect(escapeCsvCell('Gold, "SPX"')).toBe('"Gold, ""SPX"""');

    const batchRows = Array.from({ length: 14 }, (_, i) =>
      makeSampleRow(i + 1, {
        name: i === 0 ? '=HYPERLINK("http://evil")' : `Csv User ${i + 1}`,
      })
    );
    const harness = createAdminHarness({ rows: batchRows });

    const exportRes = await harness.invoke('?action=export&sort=newest', 'valid-admin-jwt');
    expect(exportRes.status).toBe(200);
    expect(exportRes.headers.get('content-type')).toBe('text/csv; charset=utf-8');
    expect(exportRes.headers.get('content-disposition')).toContain('attachment; filename="candles-wicks-waitlist-');

    const csvText = await exportRes.text();
    const lines = csvText.split('\r\n');
    // 1 header + all 14 rows (not limited to pageSize=10)
    expect(lines).toHaveLength(15);
    expect(csvText).toContain('"\'=HYPERLINK(""http://evil"")"');

    const directCsv = buildRegistrationsCsv([batchRows[0]]);
    expect(directCsv).toContain('"\'=HYPERLINK(""http://evil"")"');
  });

  it('computes analytics distributions separating unavailable values from counts', async () => {
    const harness = createAdminHarness();
    const res = await harness.invoke('?action=analytics', 'valid-admin-jwt');
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      ok: boolean;
      distributions: {
        countries: { specifiedCount: number; unspecifiedCount: number };
      };
    };
    expect(body.ok).toBe(true);
    expect(body.distributions.countries.specifiedCount + body.distributions.countries.unspecifiedCount).toBe(3);
  });
});

describe('Admin frontend routing & public website isolation', () => {
  it('routes /admin as noindex while keeping public routes untouched', () => {
    expect(normalizeRoute('/admin')).toBe('/admin');
    expect(normalizeRoute('/admin/')).toBe('/admin');
    expect(getRouteSeo('/admin').robots).toBe('noindex, nofollow');

    const adminSsr = renderRoute('/admin');
    expect(adminSsr).not.toContain('Page not found');
    expect(adminSsr).not.toContain('SERVICE_ROLE');

    const homeSsr = renderRoute('/');
    expect(homeSsr).toContain('Understand the');
  });
});
