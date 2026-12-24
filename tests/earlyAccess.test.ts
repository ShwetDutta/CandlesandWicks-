import { describe, expect, it, vi } from 'vitest';
import {
  submitStep1,
  submitStep2,
  validateStep1,
  validateStep2,
} from '../src/lib/earlyAccess.js';
import { isLocalHostname } from '../src/lib/earlyAccessState.js';
import { buildHrefWithQuery } from '../src/lib/navigation.js';
import { normalizeRoute } from '../src/lib/routerContext.js';
import { renderRoute } from '../src/entry-server.js';
import {
  communityCopy,
  earlyAccessCopy,
  faqCopy,
  footerCopy,
  foundersCopy,
  legalCopy,
} from '../src/content/copy.js';
import {
  handleWaitlistRequest,
  signToken,
  TOKEN_TTL_MS,
  UNSUB_TOKEN_TTL_MS,
  type WaitlistDbClient,
} from '../supabase/functions/waitlist/handler.js';
import {
  ADMISSION_CLARIFICATION,
  CANCELLATION_EMAIL_SUBJECT,
  renderWelcomeEmail,
  WELCOME_EMAIL_PREHEADER,
  WELCOME_EMAIL_SUBJECT,
  WELCOME_SOCIALS,
} from '../supabase/functions/waitlist/welcomeEmail.js';

interface WaitlistRow {
  id: string;
  name: string;
  email: string;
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

function createInMemoryWaitlistHarness(options?: {
  envOverrides?: Record<string, string>;
  initialNow?: number;
}) {
  let currentNow = options?.initialNow ?? 1_766_000_000_000;
  const rows: WaitlistRow[] = [];
  let idCounter = 1;
  let updateCount = 0;

  const envMap: Record<string, string> = {
    SUPABASE_URL: 'https://cvarxdohbblxsgumzvlt.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'test-service-role-secret',
    WAITLIST_TOKEN_SECRET: 'test-waitlist-hmac-secret-at-least-32-chars',
    RESEND_API_KEY: 're_test_secret_key_never_logged',
    RESEND_FROM_EMAIL: 'Candles & Wicks <hello@send.candlesandwicks.si>',
    RESEND_REPLY_TO: 'contact@candlesandwicks.si',
    EARLY_ACCESS_LIVE: 'true',
    LEGAL_REVIEWED: 'true',
    ...options?.envOverrides,
  };

  const dbClient: WaitlistDbClient = {
    from() {
      return {
        select() {
          return {
            eq(column: string, value: string) {
              return {
                async maybeSingle<T>() {
                  const found =
                    rows.find((r) => (r as unknown as Record<string, unknown>)[column] === value) ??
                    null;
                  return { data: (found ? { ...found } : null) as T | null, error: null };
                },
              };
            },
          };
        },
        insert(values: Record<string, unknown>) {
          return {
            select() {
              return {
                async single<T>() {
                  const email = String(values.email ?? '');
                  if (rows.some((r) => r.email === email)) {
                    return { data: null, error: { code: '23505' } };
                  }
                  const newRow: WaitlistRow = {
                    id: `00000000-0000-4000-8000-00000000000${idCounter++}`,
                    name: String(values.name ?? ''),
                    email,
                    signup_source: String(values.signup_source ?? ''),
                    utm_source: String(values.utm_source ?? ''),
                    utm_medium: String(values.utm_medium ?? ''),
                    utm_campaign: String(values.utm_campaign ?? ''),
                    landing_path: String(values.landing_path ?? ''),
                    marketing_consent: Boolean(values.marketing_consent),
                    consent_text_version: String(values.consent_text_version ?? 'v1-2026-12'),
                    consent_at: (values.consent_at as string | null) ?? null,
                    registration_status: String(values.registration_status ?? 'registered'),
                    welcome_email_sent_at: null,
                    welcome_email_claimed_at: null,
                    country: '',
                    experience: '',
                    markets: '',
                    goal: '',
                    involvement: '',
                    whatsapp: '',
                    whatsapp_ok: false,
                    updated_at: new Date(currentNow).toISOString(),
                  };
                  rows.push(newRow);
                  return { data: { id: newRow.id } as T, error: null };
                },
              };
            },
          };
        },
        update(values: Record<string, unknown>) {
          return {
            async eq(column: string, value: string) {
              updateCount += 1;
              for (const row of rows) {
                if ((row as unknown as Record<string, unknown>)[column] === value) {
                  Object.assign(row, values);
                }
              }
              return { error: null };
            },
          };
        },
      };
    },
    async rpc(fn: string, params: Record<string, unknown>) {
      if (fn === 'check_waitlist_rate_limit') {
        return { data: true, error: null };
      }
      if (fn === 'claim_waitlist_welcome') {
        const email = String(params.p_email ?? '');
        const row = rows.find((r) => r.email === email);
        if (!row || row.welcome_email_sent_at !== null) {
          return { data: false, error: null };
        }
        const claimedAtMs = row.welcome_email_claimed_at
          ? Date.parse(row.welcome_email_claimed_at)
          : null;
        if (claimedAtMs !== null && currentNow - claimedAtMs < 120_000) {
          return { data: false, error: null };
        }
        row.welcome_email_claimed_at = new Date(currentNow).toISOString();
        return { data: true, error: null };
      }
      return { data: null, error: { code: '42883' } };
    },
  };

  const sentEmails: Array<Record<string, unknown>> = [];
  const broadcastActions: string[] = [];
  const loggedErrors: Array<{ event: string; meta?: Record<string, unknown> }> = [];
  let failNextResend = false;

  const fetchFn: typeof fetch = async (_input, init) => {
    if (failNextResend) {
      failNextResend = false;
      return new Response(JSON.stringify({ message: 'upstream error' }), { status: 500 });
    }
    const payload = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
    sentEmails.push(payload);
    return new Response(JSON.stringify({ id: `email_${sentEmails.length}` }), { status: 200 });
  };

  async function invoke(req: Request): Promise<Response> {
    return handleWaitlistRequest(req, {
      createDbClient: () => dbClient,
      getEnv: (name: string) => envMap[name],
      fetchFn,
      nowFn: () => currentNow,
      logError: (event, meta) => {
        loggedErrors.push({ event, meta });
      },
      broadcastUpdate: async (action) => {
        broadcastActions.push(action);
      },
    });
  }

  return {
    rows,
    sentEmails,
    broadcastActions,
    loggedErrors,
    getUpdateCount: () => updateCount,
    advanceTime: (ms: number) => {
      currentNow += ms;
    },
    setFailNextResend: (val: boolean) => {
      failNextResend = val;
    },
    envMap,
    invoke,
  };
}

describe('frontend waitlist validation & optional marketing consent', () => {
  it('allows registration when marketing consent is omitted/false (default)', () => {
    const res = validateStep1({
      name: '  Aarav Sharma ',
      email: '  AARAV@Example.COM ',
      consent: false,
      company: '',
    });

    expect(res.valid).toBe(true);
    expect(res.errors).toEqual({});
    expect(res.cleaned).toEqual({
      name: 'Aarav Sharma',
      email: 'aarav@example.com',
      consent: false,
      company: '',
    });
  });

  it('preserves consent: true when user opts in and rejects invalid name/email', () => {
    const optedIn = validateStep1({
      name: 'Priya',
      email: 'priya@example.com',
      consent: true,
      company: '',
    });
    expect(optedIn.valid).toBe(true);
    expect(optedIn.cleaned.consent).toBe(true);

    expect(
      validateStep1({
        name: '   ',
        email: 'priya@example.com',
        consent: false,
        company: '',
      }).valid
    ).toBe(false);

    expect(
      validateStep1({
        name: 'Aarav',
        email: 'bad-email',
        consent: false,
        company: '',
      }).valid
    ).toBe(false);
  });

  it('validates optional Step 2 fields matching existing UI form', () => {
    const ok = validateStep2({
      country: 'India',
      markets: 'Macro, Equities',
      whatsapp: '9876543210',
    });
    expect(ok.valid).toBe(true);
    expect(ok.cleaned).toEqual({
      country: 'India',
      markets: 'Macro, Equities',
      whatsappDigits: '9876543210',
    });

    expect(
      validateStep2({
        country: 'India',
        markets: 'x'.repeat(121),
        whatsapp: '',
      }).valid
    ).toBe(false);

    expect(
      validateStep2({
        country: 'India',
        markets: '',
        whatsapp: '+91-invalid',
      }).valid
    ).toBe(false);
  });
});

describe('hostname safety & preview mode behavior', () => {
  it('detects only local hostnames as eligible for preview mode', () => {
    expect(isLocalHostname('localhost')).toBe(true);
    expect(isLocalHostname('127.0.0.1')).toBe(true);
    expect(isLocalHostname('candlesandwicks.si')).toBe(false);
    expect(isLocalHostname('preview.vercel.app')).toBe(false);
  });

  it('resolves preview submissions locally without network requests', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    try {
      const s1 = await submitStep1(
        {
          name: 'Local Tester',
          email: 'local@example.com',
          consent: false,
          consentTextVersion: 'v1-2026-12',
          ref: '',
          utm_source: '',
          utm_medium: '',
          utm_campaign: '',
          landingPath: '/waitlist',
          company: '',
          elapsedMs: 2500,
        },
        'preview'
      );
      expect(s1).toEqual({ ok: true, token: 'preview-mock-token' });

      const s2 = await submitStep2(
        {
          token: s1.token,
          country: 'India',
          experience: '1to3',
          markets: 'Indices',
          goal: 'learn',
          involvement: 'learn',
          whatsapp: '',
          whatsappOk: false,
        },
        'preview'
      );
      expect(s2).toEqual({ ok: true });
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('rejects honeypot-filled submissions before network requests', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    try {
      await expect(
        submitStep1(
          {
            name: 'Bot',
            email: 'bot@example.com',
            consent: false,
            consentTextVersion: 'v1-2026-12',
            ref: '',
            utm_source: '',
            utm_medium: '',
            utm_campaign: '',
            landingPath: '/waitlist',
            company: 'Filled Bot Corp',
            elapsedMs: 2500,
          },
          'live'
        )
      ).rejects.toThrow();
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('submits to configured backend endpoint cleanly in live mode and handles failures', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true, token: 'signed-step2-tok' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: false }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        })
      );

    try {
      const s1 = await submitStep1(
        {
          name: 'Aarav',
          email: 'aarav@example.com',
          consent: false,
          consentTextVersion: 'v1-2026-12',
          ref: 'ig',
          utm_source: 'instagram',
          utm_medium: 'bio',
          utm_campaign: 'launch',
          landingPath: '/waitlist',
          company: '',
          elapsedMs: 3100,
        },
        'live'
      );
      expect(s1).toEqual({ ok: true, token: 'signed-step2-tok' });

      const s2 = await submitStep2(
        {
          token: s1.token,
          country: 'India',
          experience: '1to3',
          markets: 'Commodities',
          goal: 'both',
          involvement: 'share',
          whatsapp: '+91 9876543210',
          whatsappOk: true,
        },
        'live'
      );
      expect(s2).toEqual({ ok: true });

      await expect(
        submitStep1(
          {
            name: 'Aarav',
            email: 'aarav@example.com',
            consent: false,
            consentTextVersion: 'v1-2026-12',
            ref: '',
            utm_source: '',
            utm_medium: '',
            utm_campaign: '',
            landingPath: '/waitlist',
            company: '',
            elapsedMs: 3100,
          },
          'live'
        )
      ).rejects.toThrow('Something went wrong on our side. Please try again in a moment.');
    } finally {
      fetchMock.mockRestore();
    }
  });
});

describe('Supabase welcome email renderer', () => {
  it('personalises with first name, escapes HTML, uses exact copy, and matches HTML & plain text', () => {
    const out = renderWelcomeEmail({
      firstName: '<img src=x onerror=alert(1)>',
      siteUrl: 'https://candlesandwicks.si',
      unsubscribeUrl: 'https://candlesandwicks.si/waitlist/unsubscribe?token=abc',
      cancelWaitlistUrl: 'https://candlesandwicks.si/waitlist/cancel?token=def',
    });

    expect(out.subject).toBe(WELCOME_EMAIL_SUBJECT);
    expect(out.html).not.toContain('<img src=x');
    expect(out.html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(out.html).toContain('https://candlesandwicks.si/email-logo.png');

    const decodedHtml = out.html.replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    expect(decodedHtml).toContain(WELCOME_EMAIL_PREHEADER);

    // No unresolved placeholders; HTML and plain text copy match
    for (const version of [decodedHtml, out.text]) {
      expect(version).not.toContain('{{');
      expect(version).not.toContain('}}');
      expect(version).not.toContain('founders');
      expect(version).not.toContain('separate admission');
      expect(version).toContain("You're on the list.");
      expect(version).toContain(
        'Thank you for requesting early access to the Candles & Wicks community. Your request is in.'
      );
      expect(version).toContain(
        'With community discussion and opportunities to learn alongside other members.'
      );
      expect(version).toContain(
        "We'll email you when the community opens. Nothing else is needed from you."
      );
      expect(version).toContain(
        "Any additional marketing updates will only be sent if you've explicitly opted in."
      );
      expect(version).toContain(WELCOME_SOCIALS.xUrl);
      expect(version).toContain(WELCOME_SOCIALS.instagramUrl);
      expect(version).toContain(WELCOME_SOCIALS.linkedinUrl);
      expect(version).toContain(
        "A signals group. We don't give trade calls, entry or exit levels, or promised returns."
      );
      expect(version).toContain(
        'Reply to this email with a question about markets you wish someone explained properly. We read the replies.'
      );
      expect(version).toContain(ADMISSION_CLARIFICATION);
      expect(version).toContain('https://candlesandwicks.si/waitlist/unsubscribe?token=');
      expect(version).toContain('https://candlesandwicks.si/waitlist/cancel?token=');
    }
  });

  it('falls back to "Hi there," when firstName is empty or whitespace', () => {
    const out = renderWelcomeEmail({
      firstName: '   ',
      unsubscribeUrl: 'https://example.com/unsub',
      cancelWaitlistUrl: 'https://example.com/cancel',
    });

    expect(out.text.startsWith('Hi there,')).toBe(true);
    expect(out.html).toContain('Hi there,');
  });
});

describe('Waitlist Edge Function consent, unsubscribe, cancellation, and retry safety', () => {
  it('stays closed when EARLY_ACCESS_LIVE or LEGAL_REVIEWED is false', async () => {
    const harness = createInMemoryWaitlistHarness({
      envOverrides: { EARLY_ACCESS_LIVE: 'false', LEGAL_REVIEWED: 'false' },
    });

    const statusRes = await harness.invoke(
      new Request('https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=status')
    );
    expect(statusRes.status).toBe(200);
    expect(await statusRes.json()).toEqual({ state: 'closed' });

    const postRes = await harness.invoke(
      new Request('https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Aarav', email: 'aarav@example.com', elapsedMs: 3000 }),
      })
    );
    expect(postRes.status).toBe(404);
  });

  it('sends one-time transactional email even when marketing_consent is false, omits email from URLs, and deduplicates retries', async () => {
    const harness = createInMemoryWaitlistHarness();

    const makeRegisterReq = (name: string) =>
      new Request('https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email: 'aarav@example.com',
          consent: false,
          company: '',
          elapsedMs: 3500,
        }),
      });

    const firstRes = await harness.invoke(makeRegisterReq('Aarav'));
    expect(firstRes.status).toBe(200);
    const firstJson = (await firstRes.json()) as { ok: boolean; token: string };
    expect(firstJson.ok).toBe(true);
    expect(typeof firstJson.token).toBe('string');

    expect(harness.rows).toHaveLength(1);
    expect(harness.rows[0].marketing_consent).toBe(false);
    expect(harness.rows[0].registration_status).toBe('registered');
    expect(harness.rows[0].welcome_email_sent_at).not.toBeNull();
    expect(harness.sentEmails).toHaveLength(1);

    const sent = harness.sentEmails[0];
    expect(sent.from).toBe('Candles & Wicks <hello@send.candlesandwicks.si>');
    expect(sent.reply_to).toBe('contact@candlesandwicks.si');
    expect(sent.subject).toBe(WELCOME_EMAIL_SUBJECT);
    expect(sent.text).toContain('Hi Aarav,');

    const headers = sent.headers as Record<string, string>;
    expect(headers['List-Unsubscribe-Post']).toBe('List-Unsubscribe=One-Click');
    const unsubUrl = headers['List-Unsubscribe'].slice(1, -1);
    expect(unsubUrl).not.toContain('aarav@example.com');
    const rawToken = new URL(unsubUrl).searchParams.get('token') ?? '';
    const decodedPayload = Buffer.from(rawToken.split('.')[0], 'base64url').toString('utf8');
    expect(decodedPayload).not.toContain('aarav@example.com');

    // Duplicate submission must NOT send a second welcome email
    const dupRes = await harness.invoke(makeRegisterReq('Aarav Updated'));
    expect(dupRes.status).toBe(200);
    expect(harness.sentEmails).toHaveLength(1);
  });

  it('allows retry when Resend fails transiently without leaving duplicate sends or PII logs', async () => {
    const harness = createInMemoryWaitlistHarness();
    harness.setFailNextResend(true);

    const makeReq = () =>
      new Request('https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Priya',
          email: 'priya@example.com',
          consent: false,
          company: '',
          elapsedMs: 3200,
        }),
      });

    const first = await harness.invoke(makeReq());
    expect(first.status).toBe(200);
    expect(harness.rows[0].welcome_email_sent_at).toBeNull();
    expect(harness.rows[0].welcome_email_claimed_at).toBeNull();
    expect(harness.sentEmails).toHaveLength(0);
    expect(JSON.stringify(harness.loggedErrors)).not.toContain('priya@example.com');
    expect(JSON.stringify(harness.loggedErrors)).not.toContain('re_test_secret');

    const retry = await harness.invoke(makeReq());
    expect(retry.status).toBe(200);
    expect(harness.sentEmails).toHaveLength(1);
    expect(harness.rows[0].welcome_email_sent_at).not.toBeNull();
  });

  it('keeps GET safe, separates marketing unsubscribe from waitlist cancellation, and rejects invalid/expired tokens', async () => {
    const harness = createInMemoryWaitlistHarness();

    await harness.invoke(
      new Request('https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Meera',
          email: 'meera@example.com',
          consent: true,
          company: '',
          elapsedMs: 4000,
        }),
      })
    );

    const sentHeaders = harness.sentEmails[0].headers as Record<string, string>;
    const rfcUnsubUrl = sentHeaders['List-Unsubscribe'].slice(1, -1);
    const unsubToken = new URL(rfcUnsubUrl).searchParams.get('token') ?? '';
    const cancelLinkMatch = String(harness.sentEmails[0].text).match(
      /Cancel your waitlist registration:\s*(\S+)/
    );
    expect(cancelLinkMatch?.[1]).toBeTruthy();
    const cancelToken = new URL(cancelLinkMatch![1]).searchParams.get('token') ?? '';
    expect(unsubToken.length).toBeGreaterThan(10);
    expect(cancelToken.length).toBeGreaterThan(10);

    const supabaseUnsubUrl = `https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=unsubscribe&token=${encodeURIComponent(unsubToken)}`;
    const supabaseCancelUrl = `https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=cancel-waitlist&token=${encodeURIComponent(cancelToken)}`;

    const updatesBeforeGet = harness.getUpdateCount();

    // 1. GET requests must NOT mutate state and must redirect cleanly to Vercel HTML confirmation pages
    const unsubGet = await harness.invoke(new Request(supabaseUnsubUrl, { method: 'GET' }));
    expect(unsubGet.status).toBe(302);
    expect(unsubGet.headers.get('location')).toBe(
      `https://candlesandwicks.si/waitlist/unsubscribe?token=${encodeURIComponent(unsubToken)}`
    );

    const cancelGet = await harness.invoke(new Request(supabaseCancelUrl, { method: 'GET' }));
    expect(cancelGet.status).toBe(302);
    expect(cancelGet.headers.get('location')).toBe(
      `https://candlesandwicks.si/waitlist/cancel?token=${encodeURIComponent(cancelToken)}`
    );

    const invalidGet = await harness.invoke(
      new Request(
        'https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=unsubscribe&token=bad.token',
        { method: 'GET' }
      )
    );
    expect(invalidGet.status).toBe(302);
    expect(invalidGet.headers.get('location')).toBe(
      'https://candlesandwicks.si/waitlist/unsubscribe?status=invalid'
    );

    // Read-only check-token endpoint validates without mutating DB
    const checkValid = await harness.invoke(
      new Request(
        `https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=check-token&purpose=unsubscribe_marketing&token=${encodeURIComponent(unsubToken)}`
      )
    );
    expect(checkValid.status).toBe(200);
    expect(await checkValid.json()).toEqual({ valid: true, state: 'ready' });

    const checkWrongPurpose = await harness.invoke(
      new Request(
        `https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=check-token&purpose=cancel_waitlist&token=${encodeURIComponent(unsubToken)}`
      )
    );
    expect(checkWrongPurpose.status).toBe(400);
    expect(await checkWrongPurpose.json()).toEqual({ valid: false });

    expect(harness.getUpdateCount()).toBe(updatesBeforeGet);
    expect(harness.rows[0].marketing_consent).toBe(true);
    expect(harness.rows[0].registration_status).toBe('registered');

    // 2. Invalid, tampered, cross-purpose, and expired tokens must be rejected cleanly
    const badRes = await harness.invoke(
      new Request(
        'https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=unsubscribe&token=tampered.token',
        { method: 'POST' }
      )
    );
    expect(badRes.status).toBe(400);

    const badHtmlRes = await harness.invoke(
      new Request(
        'https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=unsubscribe&token=tampered.token',
        { method: 'POST', headers: { Accept: 'text/html' } }
      )
    );
    expect(badHtmlRes.status).toBe(400);
    expect(badHtmlRes.headers.get('content-type')).toBe('text/html; charset=utf-8');
    const badHtmlBody = await badHtmlRes.text();
    expect(badHtmlBody).toContain('<!doctype html>');
    expect(badHtmlBody).toContain('#0A0D11');
    expect(badHtmlBody).not.toContain('tampered.token');

    const wrongPurposeUrl = supabaseUnsubUrl.replace('action=unsubscribe', 'action=cancel-waitlist');
    const wrongPurposeRes = await harness.invoke(new Request(wrongPurposeUrl, { method: 'POST' }));
    expect(wrongPurposeRes.status).toBe(400);

    const expiredToken = await signToken(
      {
        purpose: 'unsubscribe_marketing',
        rid: harness.rows[0].id,
        exp: 1_000,
      },
      harness.envMap.WAITLIST_TOKEN_SECRET
    );
    const expiredRes = await harness.invoke(
      new Request(
        `https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=unsubscribe&token=${encodeURIComponent(expiredToken)}`,
        { method: 'POST' }
      )
    );
    expect(expiredRes.status).toBe(400);

    const expiredStep2Token = await signToken(
      {
        purpose: 'profile',
        rid: harness.rows[0].id,
        exp: 1_000,
      },
      harness.envMap.WAITLIST_TOKEN_SECRET
    );
    const expiredStep2Res = await harness.invoke(
      new Request('https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'profile',
          token: expiredStep2Token,
          country: 'India',
        }),
      })
    );
    expect(expiredStep2Res.status).toBe(400);

    // Confirm valid non-expired token lifetime boundary works until expiry
    harness.advanceTime(TOKEN_TTL_MS + 1000);
    expect(UNSUB_TOKEN_TTL_MS).toBeGreaterThan(TOKEN_TTL_MS);

    // 3. POST RFC 8058 unsubscribe turns off marketing_consent ONLY, keeping registration_status intact
    const unsubPost = await harness.invoke(
      new Request(supabaseUnsubUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'List-Unsubscribe=One-Click',
      })
    );
    expect(unsubPost.status).toBe(200);
    expect(await unsubPost.json()).toEqual({ ok: true });
    expect(harness.rows[0].marketing_consent).toBe(false);
    expect(harness.rows[0].registration_status).toBe('registered');

    // POST unsubscribe with Accept: text/html returns proper styled HTML document without leaking token
    const unsubHtmlPost = await harness.invoke(
      new Request(supabaseUnsubUrl, {
        method: 'POST',
        headers: { Accept: 'text/html' },
      })
    );
    expect(unsubHtmlPost.status).toBe(200);
    expect(unsubHtmlPost.headers.get('content-type')).toBe('text/html; charset=utf-8');
    const unsubHtml = await unsubHtmlPost.text();
    expect(unsubHtml).toContain('You will remain on the early-access waitlist. This only turns off optional marketing updates.');
    expect(unsubHtml).toContain('#2CF5A8');
    expect(unsubHtml).not.toContain(unsubToken);

    // 4. POST cancel-waitlist sets registration_status = 'unsubscribed' and marketing_consent = false
    const cancelPost = await harness.invoke(new Request(supabaseCancelUrl, { method: 'POST' }));
    expect(cancelPost.status).toBe(200);
    expect(await cancelPost.json()).toEqual({ ok: true });
    expect(harness.rows[0].marketing_consent).toBe(false);
    expect(harness.rows[0].registration_status).toBe('unsubscribed');

    const cancelHtmlPost = await harness.invoke(
      new Request(supabaseCancelUrl, {
        method: 'POST',
        headers: { Accept: 'text/html' },
      })
    );
    expect(cancelHtmlPost.status).toBe(200);
    expect(cancelHtmlPost.headers.get('content-type')).toBe('text/html; charset=utf-8');
    const cancelHtml = await cancelHtmlPost.text();
    expect(cancelHtml).toContain('Waitlist registration cancelled.');
    expect(cancelHtml).not.toContain(cancelToken);
  });
});

describe('Waitlist & SPA routing normalization and SSR prerendering', () => {
  it('resolves clean, trailing-slash, and query-parameter URLs without falling back to /404', () => {
    expect(normalizeRoute('/')).toBe('/');
    expect(normalizeRoute('/?ref=instagram')).toBe('/');
    expect(normalizeRoute('/waitlist')).toBe('/waitlist');
    expect(normalizeRoute('/waitlist/')).toBe('/waitlist');
    expect(normalizeRoute('/waitlist?ref=ig&utm_source=instagram')).toBe('/waitlist');
    expect(normalizeRoute('/waitlist/?utm_medium=bio#top')).toBe('/waitlist');
    expect(normalizeRoute('/Waitlist')).toBe('/waitlist');
    expect(normalizeRoute('/waitlist/thank-you')).toBe('/waitlist/thank-you');
    expect(normalizeRoute('/waitlist/thank-you?ref=x')).toBe('/waitlist/thank-you');
    expect(normalizeRoute('/waitlist/unsubscribe?token=abc')).toBe('/waitlist/unsubscribe');
    expect(normalizeRoute('/waitlist/cancel?token=def')).toBe('/waitlist/cancel');
    expect(normalizeRoute('/privacy')).toBe('/privacy');
    expect(normalizeRoute('/terms')).toBe('/terms');
    expect(normalizeRoute('/risk-disclaimer')).toBe('/risk-disclaimer');
    expect(normalizeRoute('/does-not-exist')).toBe('/404');
  });

  it('merges query strings cleanly in buildHrefWithQuery without duplicate question marks', () => {
    expect(buildHrefWithQuery('/waitlist?ref=ig')).toBe('/waitlist?ref=ig');
    expect(buildHrefWithQuery('/waitlist?ref=ig#frame')).toBe('/waitlist?ref=ig#frame');
  });

  it('prerenders /waitlist, /waitlist/unsubscribe, and /waitlist/cancel cleanly without custom 404 markup', () => {
    const html = renderRoute('/waitlist');
    expect(html).not.toContain('Switched to client rendering');
    expect(html).not.toContain('Page not found');
    expect(html).toContain('Early access opens shortly.');
    expect(html).not.toContain('<input');

    const unsubHtml = renderRoute('/waitlist/unsubscribe');
    expect(unsubHtml).not.toContain('Switched to client rendering');
    expect(unsubHtml).toContain(
      'You will remain on the early-access waitlist. This only turns off optional marketing updates.'
    );

    const cancelHtml = renderRoute('/waitlist/cancel');
    expect(cancelHtml).not.toContain('Switched to client rendering');
    expect(cancelHtml).toContain(
      'Confirming below removes you from the early-access waitlist and turns off marketing updates.'
    );
  });

  it('uses unpromised community-discussion wording and consistent community admission copy', () => {
    expect(communityCopy.subhead).toContain(
      'with community discussion and opportunities to learn alongside other members'
    );
    expect(communityCopy.subhead).not.toMatch(/direct discussion with the founder/i);
    expect(earlyAccessCopy.desktopSubhead).toContain(
      "Joining the waitlist means you're registering to become part of the Candles & Wicks community"
    );
    expect(earlyAccessCopy.desktopSubhead).toContain('does not grant immediate access while the community is closed');
    expect(earlyAccessCopy.mobileSubhead).toContain('No immediate access while closed');
    expect(earlyAccessCopy.whatYouGet.join(' ')).not.toMatch(/founder/i);

    const earlyAccessFaq = faqCopy.items.find((item) => item.id === 'early-access');
    expect(earlyAccessFaq?.answer).toContain(
      "Joining the waitlist means you're registering to become part of the Candles & Wicks community."
    );
    expect(earlyAccessFaq?.answer).toContain('does not provide immediate access while the community is closed');

    expect(JSON.stringify(legalCopy.privacy)).toContain('Supabase');
    expect(JSON.stringify(legalCopy.privacy)).toContain('Resend');
    expect(JSON.stringify(legalCopy.privacy)).toContain('cancelling your waitlist registration');

    const termsText = JSON.stringify(legalCopy.terms);
    expect(termsText).toContain(
      "Joining the waitlist means you're registering to become part of the Candles & Wicks community."
    );
    expect(termsText).toContain('does not provide immediate access while the community is closed');
    expect(termsText).not.toContain('does not guarantee admission');
    expect(termsText).not.toContain('separate admission process');
    expect(termsText).not.toContain('eligibility requirements');

    const linkedin = footerCopy.socials.find((s) => s.label === 'LinkedIn');
    expect(linkedin?.url).toBe('https://www.linkedin.com/company/candles-and-wicks/');
    expect('isPlaceholder' in (linkedin ?? {})).toBe(false);
    expect(foundersCopy.sharedExperienceLine).toBe(
      '7+ years in forex. 5 years studying fundamentals and macro.'
    );
  });

  it('emits realtime broadcast actions on register, profile, unsubscribe, and cancel-waitlist', async () => {
    const h = createInMemoryWaitlistHarness();
    const res1 = await h.invoke(
      new Request('https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Realtime Tester',
          email: 'rt@example.com',
          consent: true,
          elapsedMs: 3000,
        }),
      })
    );
    expect(res1.status).toBe(200);
    const { token } = (await res1.json()) as { ok: boolean; token: string };

    await h.invoke(
      new Request('https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'profile',
          token,
          country: 'India',
          experience: '1to3',
          markets: 'Macro',
          goal: 'learn',
          involvement: 'learn',
        }),
      })
    );

    const rid = h.rows[0].id;
    const secret = h.envMap.WAITLIST_TOKEN_SECRET;
    const unsubToken = await signToken(
      { purpose: 'unsubscribe_marketing', rid, exp: Date.now() + UNSUB_TOKEN_TTL_MS },
      secret
    );
    const cancelToken = await signToken(
      { purpose: 'cancel_waitlist', rid, exp: Date.now() + UNSUB_TOKEN_TTL_MS },
      secret
    );

    await h.invoke(
      new Request(
        `https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=unsubscribe&token=${encodeURIComponent(unsubToken)}`,
        { method: 'POST' }
      )
    );
    await h.invoke(
      new Request(
        `https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=cancel-waitlist&token=${encodeURIComponent(cancelToken)}`,
        { method: 'POST' }
      )
    );

    expect(h.broadcastActions).toEqual(['register', 'profile', 'unsubscribe', 'cancel-waitlist']);
  });

  it('tracks unsubscribe/cancel status cleanly, sends sorry-to-see-you-go email once, and allows re-opting in', async () => {
    const h = createInMemoryWaitlistHarness();
    const res1 = await h.invoke(
      new Request('https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Shwet',
          email: 'shwet@example.com',
          consent: true,
          elapsedMs: 3000,
        }),
      })
    );
    const { token } = (await res1.json()) as { token: string };
    await h.invoke(
      new Request('https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'profile',
          token,
          country: 'India',
          experience: 'lt1',
          markets: 'Forex',
          goal: 'learn',
          involvement: 'learn',
        }),
      })
    );

    const rid = h.rows[0].id;
    const secret = h.envMap.WAITLIST_TOKEN_SECRET;
    const unsubToken = await signToken(
      { purpose: 'unsubscribe_marketing', rid, exp: Date.now() + UNSUB_TOKEN_TTL_MS },
      secret
    );
    const cancelToken = await signToken(
      { purpose: 'cancel_waitlist', rid, exp: Date.now() + UNSUB_TOKEN_TTL_MS },
      secret
    );

    const checkUnsubBefore = await h.invoke(
      new Request(
        `https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=check-token&purpose=unsubscribe_marketing&token=${encodeURIComponent(unsubToken)}`
      )
    );
    expect(await checkUnsubBefore.json()).toEqual({ valid: true, state: 'ready' });

    await h.invoke(
      new Request(
        `https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=unsubscribe&token=${encodeURIComponent(unsubToken)}`,
        { method: 'POST' }
      )
    );
    const checkUnsubAfter = await h.invoke(
      new Request(
        `https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=check-token&purpose=unsubscribe_marketing&token=${encodeURIComponent(unsubToken)}`
      )
    );
    expect(await checkUnsubAfter.json()).toEqual({ valid: true, state: 'already_unsubscribed' });

    await h.invoke(
      new Request(
        `https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=resubscribe-marketing&token=${encodeURIComponent(unsubToken)}`,
        { method: 'POST' }
      )
    );
    expect(h.rows[0].marketing_consent).toBe(true);

    // Cancel waitlist -> sends 1 cancellation email with rejoin link
    await h.invoke(
      new Request(
        `https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=cancel-waitlist&token=${encodeURIComponent(cancelToken)}`,
        { method: 'POST' }
      )
    );
    // Repeat cancel -> must not duplicate cancellation email
    await h.invoke(
      new Request(
        `https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=cancel-waitlist&token=${encodeURIComponent(cancelToken)}`,
        { method: 'POST' }
      )
    );

    expect(h.sentEmails).toHaveLength(2); // 1 welcome + 1 sorry-to-see-you-go
    expect(h.sentEmails[1].subject).toBe(CANCELLATION_EMAIL_SUBJECT);
    expect(String(h.sentEmails[1].html)).toContain('/waitlist/cancel?token=');

    const checkCancelAfter = await h.invoke(
      new Request(
        `https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=check-token&purpose=cancel_waitlist&token=${encodeURIComponent(cancelToken)}`
      )
    );
    expect(await checkCancelAfter.json()).toEqual({ valid: true, state: 'already_cancelled' });

    // Rejoin waitlist with marketingConsent=true restores profile_completed
    await h.invoke(
      new Request(
        `https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=rejoin-waitlist&token=${encodeURIComponent(cancelToken)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ marketingConsent: true }),
        }
      )
    );
    expect(h.rows[0].registration_status).toBe('profile_completed');
    expect(h.rows[0].marketing_consent).toBe(true);
  });
});
