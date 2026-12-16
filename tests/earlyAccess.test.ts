import { describe, expect, it, vi } from 'vitest';
import type { ServerEnv } from '../api/_lib/config.js';
import { isEarlyAccessLive } from '../api/_lib/config.js';
import {
  handleStatusRequest,
  handleStep1Request,
  handleStep2Request,
  handleUnsubscribeRequest,
} from '../api/_lib/handlers.js';
import { InMemoryRateLimiter } from '../api/_lib/security.js';
import {
  signFormToken,
  signUnsubscribeToken,
  verifyFormToken,
  verifyUnsubscribeToken,
} from '../api/_lib/token.js';
import { validateStep1Body, validateStep2Body } from '../api/_lib/validation.js';
import { renderWelcomeEmail } from '../api/_lib/welcomeEmail.js';

function makeLiveEnv(overrides: Partial<ServerEnv> = {}): ServerEnv {
  return {
    EARLY_ACCESS_LIVE: 'true',
    LEGAL_REVIEWED: 'true',
    BREVO_API_KEY: 'xkeysib-test-key',
    BREVO_LIST_ID: '14',
    SENDER_EMAIL: 'hello@candlesandwicks.si',
    REPLY_TO_EMAIL: 'reply@candlesandwicks.si',
    FORM_TOKEN_SECRET: '0123456789abcdef0123456789abcdef_secret',
    TURNSTILE_SECRET_KEY: '',
    ALLOWED_ORIGINS: '',
    ...overrides,
  };
}

function makeJsonRequest(
  url: string,
  body: unknown,
  headers: Record<string, string> = {}
): Request {
  return new Request(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://candlesandwicks.si',
      ...headers,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

describe('go-live gate (config & status)', () => {
  it('returns closed when EARLY_ACCESS_LIVE, LEGAL_REVIEWED, or secrets are missing', () => {
    const base = makeLiveEnv();
    expect(isEarlyAccessLive(base)).toBe(true);

    expect(isEarlyAccessLive({ ...base, EARLY_ACCESS_LIVE: 'false' })).toBe(false);
    expect(isEarlyAccessLive({ ...base, LEGAL_REVIEWED: 'false' })).toBe(false);
    expect(isEarlyAccessLive({ ...base, BREVO_API_KEY: '' })).toBe(false);
    expect(isEarlyAccessLive({ ...base, BREVO_LIST_ID: 'abc' })).toBe(false);
    expect(isEarlyAccessLive({ ...base, SENDER_EMAIL: 'bad' })).toBe(false);
    expect(isEarlyAccessLive({ ...base, REPLY_TO_EMAIL: '' })).toBe(false);
    expect(isEarlyAccessLive({ ...base, FORM_TOKEN_SECRET: 'too-short' })).toBe(false);
  });

  it('GET /api/early-access/status returns no-store live/closed without leaking condition details', async () => {
    const closedRes = handleStatusRequest({
      env: makeLiveEnv({ EARLY_ACCESS_LIVE: 'false' }),
    });
    expect(closedRes.status).toBe(200);
    expect(closedRes.headers.get('cache-control')).toBe('no-store');
    expect(await closedRes.json()).toEqual({ state: 'closed' });

    const liveRes = handleStatusRequest({ env: makeLiveEnv() });
    expect(liveRes.status).toBe(200);
    expect(liveRes.headers.get('cache-control')).toBe('no-store');
    expect(await liveRes.json()).toEqual({ state: 'live' });
  });

  it('closed state returns 404 for both Step 1 and Step 2 POST endpoints', async () => {
    const env = makeLiveEnv({ EARLY_ACCESS_LIVE: 'false' });
    const fetchMock = vi.fn<typeof fetch>();

    const r1 = await handleStep1Request(
      makeJsonRequest('https://candlesandwicks.si/api/early-access', {
        name: 'Aarav',
        email: 'aarav@example.com',
        consent: true,
        elapsedMs: 4000,
      }),
      { env, fetchImpl: fetchMock }
    );
    expect(r1.status).toBe(404);

    const r2 = await handleStep2Request(
      makeJsonRequest('https://candlesandwicks.si/api/early-access/profile', {
        token: 'abc',
      }),
      { env, fetchImpl: fetchMock }
    );
    expect(r2.status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('validation rules', () => {
  it('validates and normalizes Step 1 payload', () => {
    const okRes = validateStep1Body({
      name: '  Priya Sharma  ',
      email: '  PRIYA@Example.COM ',
      consent: true,
      consentTextVersion: 'v1-2026-12',
      ref: 'ig_bio',
      utm_source: 'instagram',
      utm_medium: 'social',
      utm_campaign: 'launch',
      landingPath: '/waitlist',
      company: '',
      elapsedMs: 3200,
    });
    expect(okRes.ok).toBe(true);
    if (okRes.ok) {
      expect(okRes.data.name).toBe('Priya Sharma');
      expect(okRes.data.email).toBe('priya@example.com');
    }

    expect(
      validateStep1Body({ name: 'a'.repeat(81), email: 'a@b.com', consent: true }).ok
    ).toBe(false);
    expect(
      validateStep1Body({ name: 'A', email: 'not-an-email', consent: true }).ok
    ).toBe(false);
    expect(
      validateStep1Body({ name: 'A', email: 'a@b.com', consent: 'true' }).ok
    ).toBe(false);
    expect(
      validateStep1Body({
        name: 'A',
        email: 'a@b.com',
        consent: true,
        ref: 'r'.repeat(121),
      }).ok
    ).toBe(false);
  });

  it('validates Step 2 enums, markets max 120 chars, whatsapp format, and consent requirement', () => {
    expect(
      validateStep2Body({
        token: 'tok',
        country: 'India',
        experience: '1to3',
        markets: 'Indices, Macro',
        goal: 'both',
        involvement: 'shape',
        whatsapp: '+91 9876543210',
        whatsappOk: true,
      })
    ).toMatchObject({
      ok: true,
      data: {
        whatsapp: '+91 9876543210',
        whatsappOk: true,
      },
    });

    // When whatsappOk is false, number must NOT be stored
    const noConsent = validateStep2Body({
      token: 'tok',
      whatsapp: '+91 9876543210',
      whatsappOk: false,
    });
    expect(noConsent.ok).toBe(true);
    if (noConsent.ok) {
      expect(noConsent.data.whatsapp).toBe('');
      expect(noConsent.data.whatsappOk).toBe(false);
    }

    expect(validateStep2Body({ token: 'tok', experience: 'invalid' }).ok).toBe(false);
    expect(validateStep2Body({ token: 'tok', goal: 'signals' }).ok).toBe(false);
    expect(validateStep2Body({ token: 'tok', involvement: 'other' }).ok).toBe(false);
    expect(
      validateStep2Body({ token: 'tok', markets: 'm'.repeat(121) }).ok
    ).toBe(false);
    expect(
      validateStep2Body({ token: 'tok', whatsapp: '9876543210', whatsappOk: true }).ok
    ).toBe(false);
    expect(
      validateStep2Body({ token: 'tok', whatsapp: '+91 abcdef', whatsappOk: true }).ok
    ).toBe(false);
  });
});

describe('token sign, verify, expiry, and tamper resistance', () => {
  const secret = '0123456789abcdef0123456789abcdef_secret';

  it('verifies valid token and rejects expired or tampered tokens', () => {
    const start = 1_700_000_000_000;
    const token = signFormToken('trader@example.com', secret, start);

    expect(verifyFormToken(token, secret, start + 10_000)).toEqual({
      valid: true,
      email: 'trader@example.com',
    });

    // 30m + 1ms -> expired
    expect(verifyFormToken(token, secret, start + 30 * 60 * 1000 + 1)).toEqual({
      valid: false,
    });

    // Tampered signature
    const [payload, sig] = token.split('.');
    const badSig = `${sig.slice(0, -1)}${sig.endsWith('a') ? 'b' : 'a'}`;
    expect(verifyFormToken(`${payload}.${badSig}`, secret, start + 1000)).toEqual({
      valid: false,
    });

    // Wrong secret
    expect(verifyFormToken(token, 'other_secret_that_is_over_32_characters', start + 1000)).toEqual({
      valid: false,
    });
  });

  it('rejects profile tokens when passed to unsubscribe verifier and vice versa', () => {
    const formTok = signFormToken('trader@example.com', secret);
    const unsubTok = signUnsubscribeToken('trader@example.com', secret);

    expect(verifyUnsubscribeToken(formTok, secret)).toEqual({ valid: false });
    expect(verifyFormToken(unsubTok, secret)).toEqual({ valid: false });
    expect(verifyUnsubscribeToken(unsubTok, secret)).toEqual({
      valid: true,
      email: 'trader@example.com',
    });
  });
});

describe('anti-bot, payload limit, origin, rate limit, and Brevo flows', () => {
  it('silently ignores honeypot and fast (<2000ms) submissions with ok: true', async () => {
    const env = makeLiveEnv();
    const fetchMock = vi.fn<typeof fetch>();

    const honeypotRes = await handleStep1Request(
      makeJsonRequest('https://candlesandwicks.si/api/early-access', {
        name: 'Bot',
        email: 'bot@example.com',
        consent: true,
        company: 'Acme Corp',
        elapsedMs: 5000,
      }),
      { env, fetchImpl: fetchMock, rateLimiter: new InMemoryRateLimiter(10, 60_000) }
    );
    expect(honeypotRes.status).toBe(200);
    expect(await honeypotRes.json()).toEqual({ ok: true });

    const fastRes = await handleStep1Request(
      makeJsonRequest('https://candlesandwicks.si/api/early-access', {
        name: 'Fast Bot',
        email: 'fast@example.com',
        consent: true,
        company: '',
        elapsedMs: 900,
      }),
      { env, fetchImpl: fetchMock, rateLimiter: new InMemoryRateLimiter(10, 60_000) }
    );
    expect(fastRes.status).toBe(200);
    expect(await fastRes.json()).toEqual({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects bodies larger than 10 KB, disallowed Origin headers, and excessive rate limits', async () => {
    const env = makeLiveEnv();
    const fetchMock = vi.fn<typeof fetch>();

    const oversizedRes = await handleStep1Request(
      makeJsonRequest('https://candlesandwicks.si/api/early-access', {
        name: 'Test',
        email: 'test@example.com',
        consent: true,
        padding: 'x'.repeat(11_000),
      }),
      { env, fetchImpl: fetchMock, rateLimiter: new InMemoryRateLimiter(10, 60_000) }
    );
    expect(oversizedRes.status).toBe(413);

    const badOriginRes = await handleStep1Request(
      makeJsonRequest(
        'https://candlesandwicks.si/api/early-access',
        { name: 'Test', email: 'test@example.com', consent: true, elapsedMs: 3000 },
        { Origin: 'https://evil.example' }
      ),
      { env, fetchImpl: fetchMock, rateLimiter: new InMemoryRateLimiter(10, 60_000) }
    );
    expect(badOriginRes.status).toBe(400);

    const tightLimiter = new InMemoryRateLimiter(2, 600_000);
    const reqFactory = () =>
      makeJsonRequest(
        'https://candlesandwicks.si/api/early-access',
        { name: 'Test', email: 'test@example.com', consent: true, company: 'honeypot', elapsedMs: 3000 },
        { 'x-forwarded-for': '203.0.113.5' }
      );
    expect((await handleStep1Request(reqFactory(), { env, fetchImpl: fetchMock, rateLimiter: tightLimiter })).status).toBe(200);
    expect((await handleStep1Request(reqFactory(), { env, fetchImpl: fetchMock, rateLimiter: tightLimiter })).status).toBe(200);
    const limited = await handleStep1Request(reqFactory(), {
      env,
      fetchImpl: fetchMock,
      rateLimiter: tightLimiter,
    });
    expect(limited.status).toBe(429);
  });

  it('upserts contact, sends welcome email once, and does not resend on duplicate signup', async () => {
    const env = makeLiveEnv();
    const calls: Array<{ url: string; method: string; body?: unknown }> = [];
    let welcomeSentAtOnBrevo: string | null = null;

    const fetchMock = vi.fn<typeof fetch>(async (url, init) => {
      const urlStr = String(url);
      const method = init?.method ?? 'GET';
      const parsedBody =
        typeof init?.body === 'string' ? JSON.parse(init.body) : undefined;
      calls.push({ url: urlStr, method, body: parsedBody });

      if (method === 'GET' && urlStr.includes('/v3/contacts/')) {
        if (!welcomeSentAtOnBrevo) {
          return new Response('', { status: 404 });
        }
        return new Response(
          JSON.stringify({
            email: 'dup@example.com',
            attributes: { WELCOME_SENT_AT: welcomeSentAtOnBrevo },
          }),
          { status: 200 }
        );
      }
      if (method === 'POST' && urlStr.endsWith('/v3/contacts')) {
        return new Response(JSON.stringify({ id: 99 }), { status: 201 });
      }
      if (method === 'POST' && urlStr.endsWith('/v3/smtp/email')) {
        return new Response(JSON.stringify({ messageId: '<msg-1>' }), { status: 201 });
      }
      if (method === 'PUT' && urlStr.includes('/v3/contacts/')) {
        if (parsedBody?.attributes?.WELCOME_SENT_AT) {
          welcomeSentAtOnBrevo = String(parsedBody.attributes.WELCOME_SENT_AT);
        }
        return new Response(null, { status: 204 });
      }
      return new Response('', { status: 500 });
    });

    const limiter = new InMemoryRateLimiter(10, 600_000);

    // First signup
    const first = await handleStep1Request(
      makeJsonRequest('https://candlesandwicks.si/api/early-access', {
        name: 'Dup User',
        email: '  Dup@Example.com ',
        consent: true,
        consentTextVersion: 'v1-2026-12',
        ref: 'x_bio',
        utm_source: 'x',
        utm_medium: 'social',
        utm_campaign: 'beta',
        landingPath: '/waitlist',
        company: '',
        elapsedMs: 4200,
      }),
      { env, fetchImpl: fetchMock, rateLimiter: limiter }
    );
    expect(first.status).toBe(200);
    const firstJson = (await first.json()) as { ok: boolean; token: string };
    expect(firstJson.ok).toBe(true);
    expect(firstJson.token).toBeTruthy();

    const emailCallsAfterFirst = calls.filter((c) => c.url.endsWith('/v3/smtp/email'));
    expect(emailCallsAfterFirst).toHaveLength(1);
    expect(welcomeSentAtOnBrevo).toBeTruthy();

    // Duplicate signup -> no second welcome email!
    const second = await handleStep1Request(
      makeJsonRequest('https://candlesandwicks.si/api/early-access', {
        name: 'Dup User',
        email: 'dup@example.com',
        consent: true,
        consentTextVersion: 'v1-2026-12',
        company: '',
        elapsedMs: 4200,
      }),
      { env, fetchImpl: fetchMock, rateLimiter: limiter }
    );
    expect(second.status).toBe(200);
    const secondJson = (await second.json()) as { ok: boolean; token: string };
    expect(secondJson.ok).toBe(true);
    expect(secondJson.token).toBeTruthy();

    const emailCallsAfterSecond = calls.filter((c) => c.url.endsWith('/v3/smtp/email'));
    expect(emailCallsAfterSecond).toHaveLength(1);

    // Step 2 update uses uppercase attributes & stores WHATSAPP only with whatsappOk=true
    const step2Res = await handleStep2Request(
      makeJsonRequest('https://candlesandwicks.si/api/early-access/profile', {
        token: secondJson.token,
        country: 'India',
        experience: '1to3',
        markets: 'Commodities, Rates',
        goal: 'both',
        involvement: 'share',
        whatsapp: '+91 9876543210',
        whatsappOk: true,
      }),
      { env, fetchImpl: fetchMock, rateLimiter: limiter }
    );
    expect(step2Res.status).toBe(200);
    expect(await step2Res.json()).toEqual({ ok: true });

    const lastPut = calls.filter((c) => c.method === 'PUT').at(-1);
    expect(lastPut?.body).toEqual({
      attributes: {
        COUNTRY: 'India',
        EXPERIENCE: '1to3',
        MARKETS: 'Commodities, Rates',
        GOAL: 'both',
        INVOLVEMENT: 'share',
        WHATSAPP: '+91 9876543210',
        WHATSAPP_OK: true,
      },
    });
  });

  it('still returns ok and leaves WELCOME_SENT_AT empty if welcome email fails, and logs zero PII', async () => {
    const env = makeLiveEnv();
    const putCalls: unknown[] = [];

    const secretName = 'SensitivePersonName';
    const secretEmail = 'sensitive.person@example.com';
    const secretPhone = '+91 9988776655';

    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      const fetchMock = vi.fn<typeof fetch>(async (url, init) => {
        const urlStr = String(url);
        const method = init?.method ?? 'GET';
        if (method === 'GET') return new Response('', { status: 404 });
        if (method === 'POST' && urlStr.endsWith('/v3/contacts')) {
          return new Response(JSON.stringify({ id: 55 }), { status: 201 });
        }
        if (method === 'POST' && urlStr.endsWith('/v3/smtp/email')) {
          return new Response(JSON.stringify({ message: 'smtp down' }), { status: 500 });
        }
        if (method === 'PUT') {
          putCalls.push(init?.body);
          return new Response(null, { status: 204 });
        }
        return new Response('', { status: 500 });
      });

      const limiter = new InMemoryRateLimiter(10, 600_000);
      const res = await handleStep1Request(
        makeJsonRequest('https://candlesandwicks.si/api/early-access', {
          name: secretName,
          email: secretEmail,
          consent: true,
          company: '',
          elapsedMs: 3500,
        }),
        { env, fetchImpl: fetchMock, rateLimiter: limiter }
      );

      expect(res.status).toBe(200);
      const json = (await res.json()) as { ok: boolean; token: string };
      expect(json.ok).toBe(true);
      expect(json.token).toBeTruthy();
      expect(putCalls).toHaveLength(0);

      // Step 2 + Unsubscribe PII check as well
      await handleStep2Request(
        makeJsonRequest('https://candlesandwicks.si/api/early-access/profile', {
          token: json.token,
          whatsapp: secretPhone,
          whatsappOk: true,
        }),
        { env, fetchImpl: fetchMock, rateLimiter: limiter }
      );

      const unsubTok = signUnsubscribeToken(secretEmail, env.FORM_TOKEN_SECRET);
      const unsubRes = await handleUnsubscribeRequest(
        new Request(
          `https://candlesandwicks.si/api/early-access/unsubscribe?token=${encodeURIComponent(unsubTok)}`
        ),
        { env, fetchImpl: fetchMock }
      );
      expect(unsubRes.status).toBe(200);

      const allLogged = [
        ...logSpy.mock.calls,
        ...warnSpy.mock.calls,
        ...errSpy.mock.calls,
      ]
        .flat()
        .map((item) => JSON.stringify(item))
        .join('\n');

      expect(allLogged).not.toContain(secretName);
      expect(allLogged).not.toContain(secretEmail);
      expect(allLogged).not.toContain('9988776655');
    } finally {
      logSpy.mockRestore();
      warnSpy.mockRestore();
      errSpy.mockRestore();
    }
  });
});

describe('welcome email renderer', () => {
  it('escapes FIRSTNAME HTML injection and renders required copy and plain text', () => {
    const rendered = renderWelcomeEmail({
      firstName: '<script>alert("xss")</script>',
      baseUrl: 'https://candlesandwicks.si',
      unsubscribeUrl: 'https://candlesandwicks.si/api/early-access/unsubscribe?token=abc',
    });

    expect(rendered.subject).toBe("You're on the early-access list");
    expect(rendered.htmlContent).not.toContain('<script>');
    expect(rendered.htmlContent).toContain('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
    expect(rendered.htmlContent).toContain('https://candlesandwicks.si/email-logo.png');
    expect(rendered.htmlContent).toContain('Unsubscribe here');
    expect(rendered.textContent).toContain("You're on the early-access list for the Candles & Wicks community.");
    expect(rendered.textContent).toContain('https://x.com/_candlesandwick');
    expect(rendered.textContent).toContain('@_candlesandwicks_');
  });
});
