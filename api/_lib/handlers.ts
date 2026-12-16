import { BrevoHttpError, createBrevoClient } from './brevo.js';
import { getServerEnv, isEarlyAccessLive, type ServerEnv } from './config.js';
import {
  getHashedIpKey,
  InMemoryRateLimiter,
  isAllowedOrigin,
  jsonResponse,
  readJsonBodyWithLimit,
  resolveRequestOrigin,
  verifyTurnstileToken,
} from './security.js';
import {
  signFormToken,
  signUnsubscribeToken,
  verifyFormToken,
  verifyUnsubscribeToken,
} from './token.js';
import { validateStep1Body, validateStep2Body } from './validation.js';
import { renderWelcomeEmail } from './welcomeEmail.js';

const defaultLimiter = new InMemoryRateLimiter(10, 10 * 60 * 1000);
const GENERIC_SERVER_ERROR =
  'Something went wrong on our side. Please try again in a moment.';

export interface HandlerDeps {
  env?: ServerEnv;
  fetchImpl?: typeof fetch;
  rateLimiter?: InMemoryRateLimiter;
  nowMs?: () => number;
}

export function handleStatusRequest(deps: HandlerDeps = {}): Response {
  const env = deps.env ?? getServerEnv();
  const state = isEarlyAccessLive(env) ? 'live' : 'closed';
  return jsonResponse({ state }, 200);
}

export async function handleStep1Request(
  request: Request,
  deps: HandlerDeps = {}
): Promise<Response> {
  const env = deps.env ?? getServerEnv();
  const fetchImpl = deps.fetchImpl ?? fetch;
  const rateLimiter = deps.rateLimiter ?? defaultLimiter;
  const now = deps.nowMs ?? Date.now;

  if (!isEarlyAccessLive(env)) {
    return jsonResponse({ ok: false, error: 'Not found.' }, 404);
  }

  if (!isAllowedOrigin(request, env)) {
    return jsonResponse({ ok: false, error: 'Request not allowed.' }, 400);
  }

  const rateKey = `step1:${getHashedIpKey(request, env.FORM_TOKEN_SECRET)}`;
  const rateCheck = rateLimiter.check(rateKey, now());
  if (!rateCheck.allowed) {
    return jsonResponse(
      { ok: false, error: 'Too many requests. Please try again later.' },
      429,
      { 'Retry-After': String(rateCheck.retryAfterSec) }
    );
  }

  const bodyResult = await readJsonBodyWithLimit(request);
  if (!bodyResult.ok) {
    return jsonResponse({ ok: false, error: bodyResult.error }, bodyResult.status);
  }

  const validation = validateStep1Body(bodyResult.data);
  if (!validation.ok) {
    return jsonResponse({ ok: false, error: validation.error }, 400);
  }

  const { data } = validation;

  // Anti-bot: silent success when honeypot filled or submission faster than 2 seconds
  if (data.company.length > 0 || data.elapsedMs < 2000) {
    return jsonResponse({ ok: true }, 200);
  }

  if (env.TURNSTILE_SECRET_KEY) {
    const turnstileValid = await verifyTurnstileToken(
      data.turnstileToken,
      env.TURNSTILE_SECRET_KEY,
      fetchImpl
    );
    if (!turnstileValid) {
      return jsonResponse(
        { ok: false, error: 'Verification failed. Please try again.' },
        400
      );
    }
  }

  const brevo = createBrevoClient(env.BREVO_API_KEY, fetchImpl);
  const currentMs = now();
  const isoNow = new Date(currentMs).toISOString();

  let alreadySentWelcome = false;
  try {
    const existing = await brevo.getContact(data.email);
    const sentAt = existing?.attributes?.WELCOME_SENT_AT;
    alreadySentWelcome = typeof sentAt === 'string' && sentAt.trim().length > 0;
  } catch (err) {
    const status = err instanceof BrevoHttpError ? err.status : 500;
    console.error('early_access_step1_lookup_failed', { status });
    return jsonResponse({ ok: false, error: GENERIC_SERVER_ERROR }, 500);
  }

  try {
    await brevo.upsertContact({
      email: data.email,
      listIds: [Number(env.BREVO_LIST_ID)],
      attributes: {
        FIRSTNAME: data.name,
        SOURCE: data.ref,
        UTM_SOURCE: data.utm_source,
        UTM_MEDIUM: data.utm_medium,
        UTM_CAMPAIGN: data.utm_campaign,
        LANDING_PATH: data.landingPath,
        CONSENT_AT: isoNow,
        CONSENT_TEXT_VERSION: data.consentTextVersion,
      },
    });
  } catch (err) {
    const status = err instanceof BrevoHttpError ? err.status : 500;
    console.error('early_access_step1_upsert_failed', { status });
    return jsonResponse({ ok: false, error: GENERIC_SERVER_ERROR }, 500);
  }

  if (!alreadySentWelcome) {
    try {
      const origin = resolveRequestOrigin(request);
      const unsubToken = signUnsubscribeToken(data.email, env.FORM_TOKEN_SECRET);
      const unsubscribeUrl = `${origin}/api/early-access/unsubscribe?token=${encodeURIComponent(unsubToken)}`;
      const rendered = renderWelcomeEmail({
        firstName: data.name,
        baseUrl: origin,
        unsubscribeUrl,
      });

      await brevo.sendTransactionalEmail({
        senderName: 'Candles & Wicks',
        senderEmail: env.SENDER_EMAIL,
        replyToEmail: env.REPLY_TO_EMAIL,
        toEmail: data.email,
        toName: data.name,
        subject: rendered.subject,
        htmlContent: rendered.htmlContent,
        textContent: rendered.textContent,
      });

      try {
        await brevo.updateContact(data.email, {
          attributes: { WELCOME_SENT_AT: new Date(now()).toISOString() },
        });
      } catch (markErr) {
        const markStatus = markErr instanceof BrevoHttpError ? markErr.status : 500;
        console.error('early_access_welcome_mark_failed', { status: markStatus });
      }
    } catch (emailErr) {
      // Contact is saved cleanly; leave WELCOME_SENT_AT empty and still return ok
      const status = emailErr instanceof BrevoHttpError ? emailErr.status : 500;
      console.error('early_access_welcome_email_failed', { status });
    }
  }

  const token = signFormToken(data.email, env.FORM_TOKEN_SECRET, currentMs);
  return jsonResponse({ ok: true, token }, 200);
}

export async function handleStep2Request(
  request: Request,
  deps: HandlerDeps = {}
): Promise<Response> {
  const env = deps.env ?? getServerEnv();
  const fetchImpl = deps.fetchImpl ?? fetch;
  const rateLimiter = deps.rateLimiter ?? defaultLimiter;
  const now = deps.nowMs ?? Date.now;

  if (!isEarlyAccessLive(env)) {
    return jsonResponse({ ok: false, error: 'Not found.' }, 404);
  }

  if (!isAllowedOrigin(request, env)) {
    return jsonResponse({ ok: false, error: 'Request not allowed.' }, 400);
  }

  const rateKey = `step2:${getHashedIpKey(request, env.FORM_TOKEN_SECRET)}`;
  const rateCheck = rateLimiter.check(rateKey, now());
  if (!rateCheck.allowed) {
    return jsonResponse(
      { ok: false, error: 'Too many requests. Please try again later.' },
      429,
      { 'Retry-After': String(rateCheck.retryAfterSec) }
    );
  }

  const bodyResult = await readJsonBodyWithLimit(request);
  if (!bodyResult.ok) {
    return jsonResponse({ ok: false, error: bodyResult.error }, bodyResult.status);
  }

  const validation = validateStep2Body(bodyResult.data);
  if (!validation.ok) {
    return jsonResponse({ ok: false, error: validation.error }, 400);
  }

  const { data } = validation;
  const verified = verifyFormToken(data.token, env.FORM_TOKEN_SECRET, now());
  if (!verified.valid) {
    return jsonResponse(
      { ok: false, error: 'Session expired. Please submit your email again.' },
      400
    );
  }

  const brevo = createBrevoClient(env.BREVO_API_KEY, fetchImpl);
  try {
    await brevo.updateContact(verified.email, {
      attributes: {
        COUNTRY: data.country,
        EXPERIENCE: data.experience,
        MARKETS: data.markets,
        GOAL: data.goal,
        INVOLVEMENT: data.involvement,
        WHATSAPP: data.whatsappOk ? data.whatsapp : '',
        WHATSAPP_OK: data.whatsappOk,
      },
    });
  } catch (err) {
    const status = err instanceof BrevoHttpError ? err.status : 500;
    console.error('early_access_step2_update_failed', { status });
    return jsonResponse({ ok: false, error: GENERIC_SERVER_ERROR }, 500);
  }

  return jsonResponse({ ok: true }, 200);
}

export async function handleUnsubscribeRequest(
  request: Request,
  deps: HandlerDeps = {}
): Promise<Response> {
  const env = deps.env ?? getServerEnv();
  const fetchImpl = deps.fetchImpl ?? fetch;

  if (!env.BREVO_API_KEY || env.FORM_TOKEN_SECRET.length < 32) {
    return jsonResponse({ ok: false, error: 'Unavailable.' }, 404);
  }

  let token = '';
  try {
    const url = new URL(request.url);
    token = url.searchParams.get('token') ?? '';
  } catch {
    token = '';
  }

  const verified = verifyUnsubscribeToken(token, env.FORM_TOKEN_SECRET);
  if (!verified.valid) {
    return new Response(
      '<!doctype html><html><body style="background:#0A0D11;color:#E6EAEE;font-family:system-ui,sans-serif;padding:40px;"><p>Invalid or expired unsubscribe link.</p></body></html>',
      {
        status: 400,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      }
    );
  }

  const brevo = createBrevoClient(env.BREVO_API_KEY, fetchImpl);
  try {
    await brevo.updateContact(verified.email, { emailBlacklisted: true });
  } catch (err) {
    const status = err instanceof BrevoHttpError ? err.status : 500;
    console.error('early_access_unsubscribe_failed', { status });
    return jsonResponse({ ok: false, error: GENERIC_SERVER_ERROR }, 500);
  }

  if (request.method === 'POST') {
    return jsonResponse({ ok: true }, 200);
  }

  return new Response(
    '<!doctype html><html lang="en"><body style="background:#0A0D11;color:#E6EAEE;font-family:system-ui,sans-serif;padding:48px 24px;max-width:540px;margin:0 auto;"><h1 style="font-family:Georgia,serif;font-weight:400;">Unsubscribed</h1><p style="color:#98A2AD;line-height:1.6;">You have been unsubscribed from Candles &amp; Wicks early-access emails.</p></body></html>',
    {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    }
  );
}
