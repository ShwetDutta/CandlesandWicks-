const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WHATSAPP_WITH_CODE_RE = /^\+\d{1,4}[\s-]?\d{6,15}$/;

export const ALLOWED_EXPERIENCES = new Set(['', 'none', 'lt1', '1to3', '3plus']);
export const ALLOWED_GOALS = new Set(['', 'learn', 'software', 'both']);
export const ALLOWED_INVOLVEMENTS = new Set(['', 'learn', 'share', 'shape']);

export interface ValidStep1Data {
  name: string;
  email: string;
  consent: true;
  consentTextVersion: string;
  ref: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  landingPath: string;
  company: string;
  elapsedMs: number;
  turnstileToken: string;
}

export interface ValidStep2Data {
  token: string;
  country: string;
  experience: string;
  markets: string;
  goal: string;
  involvement: string;
  whatsapp: string;
  whatsappOk: boolean;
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

export function validateStep1Body(
  body: unknown
): { ok: true; data: ValidStep1Data } | { ok: false; error: string } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Invalid request.' };
  }

  const record = body as Record<string, unknown>;

  const name = cleanString(record.name, 80);
  if (!name || name.length < 1) {
    return { ok: false, error: 'Please check the required fields.' };
  }

  const rawEmail = cleanString(record.email, 254);
  if (!rawEmail) {
    return { ok: false, error: 'Please check the required fields.' };
  }
  const email = rawEmail.toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  if (record.consent !== true) {
    return { ok: false, error: 'Consent is required.' };
  }

  const consentTextVersion =
    cleanString(record.consentTextVersion, 40) || 'v1-2026-12';
  const ref = cleanString(record.ref, 120);
  const utm_source = cleanString(record.utm_source, 120);
  const utm_medium = cleanString(record.utm_medium, 120);
  const utm_campaign = cleanString(record.utm_campaign, 120);
  const landingPath = cleanString(record.landingPath, 200);
  const company = cleanString(record.company, 120);
  const turnstileToken = cleanString(record.turnstileToken, 2048);

  if (
    ref === null ||
    utm_source === null ||
    utm_medium === null ||
    utm_campaign === null ||
    landingPath === null ||
    company === null ||
    turnstileToken === null
  ) {
    return { ok: false, error: 'Invalid field values.' };
  }

  let elapsedMs = 0;
  if (record.elapsedMs !== undefined) {
    if (
      typeof record.elapsedMs !== 'number' ||
      !Number.isFinite(record.elapsedMs) ||
      record.elapsedMs < 0
    ) {
      return { ok: false, error: 'Invalid request.' };
    }
    elapsedMs = record.elapsedMs;
  }

  return {
    ok: true,
    data: {
      name,
      email,
      consent: true,
      consentTextVersion,
      ref,
      utm_source,
      utm_medium,
      utm_campaign,
      landingPath,
      company,
      elapsedMs,
      turnstileToken,
    },
  };
}

export function validateStep2Body(
  body: unknown
): { ok: true; data: ValidStep2Data } | { ok: false; error: string } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Invalid request.' };
  }

  const record = body as Record<string, unknown>;

  const token = cleanString(record.token, 1024);
  if (!token) {
    return { ok: false, error: 'Session expired. Please submit your email again.' };
  }

  const country = cleanString(record.country, 80);
  const experience = cleanString(record.experience, 24);
  const markets = cleanString(record.markets, 120);
  const goal = cleanString(record.goal, 24);
  const involvement = cleanString(record.involvement, 24);
  const whatsappRaw = cleanString(record.whatsapp, 32);

  if (
    country === null ||
    experience === null ||
    markets === null ||
    goal === null ||
    involvement === null ||
    whatsappRaw === null
  ) {
    return { ok: false, error: 'Please check your entries and try again.' };
  }

  if (!ALLOWED_EXPERIENCES.has(experience)) {
    return { ok: false, error: 'Invalid experience selection.' };
  }
  if (!ALLOWED_GOALS.has(goal)) {
    return { ok: false, error: 'Invalid goal selection.' };
  }
  if (!ALLOWED_INVOLVEMENTS.has(involvement)) {
    return { ok: false, error: 'Invalid involvement selection.' };
  }

  let whatsapp = '';
  if (whatsappRaw.length > 0) {
    if (!WHATSAPP_WITH_CODE_RE.test(whatsappRaw)) {
      return {
        ok: false,
        error: 'Enter a valid country code and digits only for WhatsApp.',
      };
    }
    whatsapp = whatsappRaw.replace(/[\s-]+/g, ' ').trim();
  }

  const whatsappOk = record.whatsappOk === true && whatsapp.length > 0;

  return {
    ok: true,
    data: {
      token,
      country,
      experience,
      markets,
      goal,
      involvement,
      whatsapp: whatsappOk ? whatsapp : '',
      whatsappOk,
    },
  };
}
