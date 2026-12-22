import { resolveEarlyAccessState, type EarlyAccessState } from './earlyAccessState';

export const CONSENT_TEXT_VERSION = 'v1-2026-12';
export const GENERIC_SUBMIT_ERROR =
  'Something went wrong on our side. Please try again in a moment.';

const ATTRIBUTION_STORAGE_KEY = 'cw_attribution_params';
const PREVIEW_MOCK_DELAY_MS = 900;

export interface AttributionParams {
  ref: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
}

export interface Step1Payload {
  name: string;
  email: string;
  consent: boolean;
  consentTextVersion: string;
  ref: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  landingPath: string;
  company: string;
  elapsedMs: number;
  turnstileToken?: string;
}

export interface Step1Response {
  ok: true;
  token: string;
}

export interface Step2Payload {
  token: string;
  country: string;
  experience: string;
  markets: string;
  goal: string;
  involvement: string;
  whatsapp: string;
  whatsappOk: boolean;
}

export interface Step2Response {
  ok: true;
}

export interface Step1ValidationInput {
  name: string;
  email: string;
  consent: boolean;
  company: string;
}

export interface Step1ValidationErrors {
  name?: string;
  email?: string;
  consent?: string;
}

export interface Step2ValidationInput {
  country: string;
  markets: string;
  whatsapp: string;
}

export interface Step2ValidationErrors {
  country?: string;
  markets?: string;
  whatsapp?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DIGITS_ONLY_PATTERN = /^\d{6,15}$/;

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function validateStep1(input: Step1ValidationInput): {
  valid: boolean;
  errors: Step1ValidationErrors;
  cleaned: { name: string; email: string; consent: boolean; company: string };
} {
  const errors: Step1ValidationErrors = {};
  const trimmedName = input.name.trim();
  const normalizedEmail = normalizeEmail(input.email);

  if (!trimmedName) {
    errors.name = 'Please enter your name.';
  } else if (trimmedName.length > 80) {
    errors.name = 'Name must be 80 characters or fewer.';
  }

  if (!normalizedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (normalizedEmail.length > 254 || !EMAIL_PATTERN.test(normalizedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    cleaned: {
      name: trimmedName,
      email: normalizedEmail,
      consent: input.consent === true,
      company: input.company,
    },
  };
}

export function validateStep2(input: Step2ValidationInput): {
  valid: boolean;
  errors: Step2ValidationErrors;
  cleaned: { country: string; markets: string; whatsappDigits: string };
} {
  const errors: Step2ValidationErrors = {};
  const trimmedCountry = input.country.trim();
  const trimmedMarkets = input.markets.trim();
  const trimmedWhatsapp = input.whatsapp.trim();

  if (trimmedCountry.length > 80) {
    errors.country = 'Selected country value is too long.';
  }

  if (trimmedMarkets.length > 120) {
    errors.markets = 'Please keep markets under 120 characters.';
  }

  if (trimmedWhatsapp.length > 0 && !DIGITS_ONLY_PATTERN.test(trimmedWhatsapp)) {
    errors.whatsapp = 'Enter digits only (6 to 15 numbers, no spaces or symbols).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    cleaned: {
      country: trimmedCountry,
      markets: trimmedMarkets,
      whatsappDigits: trimmedWhatsapp,
    },
  };
}

/**
 * Reads attribution params from existing sessionStorage key and URL query string.
 * Read-only: never writes form data or attribution values to storage.
 */
export function readAttributionParams(): AttributionParams {
  const result: AttributionParams = {
    ref: '',
    utm_source: '',
    utm_medium: '',
    utm_campaign: '',
  };

  if (typeof window === 'undefined') {
    return result;
  }

  const merged = new URLSearchParams();
  try {
    const stored = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (stored) {
      new URLSearchParams(stored).forEach((value, key) => {
        if (value) merged.set(key, value);
      });
    }
  } catch {
    // Ignore restricted storage access
  }

  new URLSearchParams(window.location.search).forEach((value, key) => {
    if (value) merged.set(key, value);
  });

  result.ref = merged.get('ref') ?? '';
  result.utm_source = merged.get('utm_source') ?? '';
  result.utm_medium = merged.get('utm_medium') ?? '';
  result.utm_campaign = merged.get('utm_campaign') ?? '';

  return result;
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    globalThis.setTimeout(resolve, ms);
  });
}

async function postJson<TResponse>(
  url: string,
  body: unknown,
  extraHeaders: Record<string, string> = {}
): Promise<TResponse> {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...extraHeaders,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(GENERIC_SUBMIT_ERROR);
  }

  const parsed = (await response.json().catch(() => null)) as
    | ({ ok?: boolean } & Partial<TResponse>)
    | null;

  if (!parsed || parsed.ok !== true) {
    throw new Error(GENERIC_SUBMIT_ERROR);
  }

  return parsed as TResponse;
}

function getSupabaseEdgeConfig(): { url: string; publishableKey: string } | null {
  const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
  const rawKey =
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ?? '';
  if (!rawUrl || !rawKey) return null;
  return { url: rawUrl.replace(/\/+$/, ''), publishableKey: rawKey };
}

export async function submitStep1(
  payload: Step1Payload,
  stateOverride?: EarlyAccessState
): Promise<Step1Response> {
  const state = stateOverride ?? resolveEarlyAccessState();

  if (state === 'closed') {
    throw new Error(GENERIC_SUBMIT_ERROR);
  }

  if (payload.company.trim().length > 0) {
    throw new Error(GENERIC_SUBMIT_ERROR);
  }

  if (state === 'preview') {
    await waitMs(PREVIEW_MOCK_DELAY_MS);
    return { ok: true, token: 'preview-mock-token' };
  }

  const supa = getSupabaseEdgeConfig();
  const data = supa
    ? await postJson<Step1Response>(
        `${supa.url}/functions/v1/waitlist`,
        { action: 'register', ...payload },
        { apikey: supa.publishableKey }
      )
    : await postJson<Step1Response>('/api/early-access', payload);

  if (typeof data.token !== 'string' || data.token.length === 0) {
    throw new Error(GENERIC_SUBMIT_ERROR);
  }
  return data;
}

export async function submitStep2(
  payload: Step2Payload,
  stateOverride?: EarlyAccessState
): Promise<Step2Response> {
  const state = stateOverride ?? resolveEarlyAccessState();

  if (state === 'closed') {
    throw new Error(GENERIC_SUBMIT_ERROR);
  }

  if (state === 'preview') {
    await waitMs(PREVIEW_MOCK_DELAY_MS);
    return { ok: true };
  }

  const supa = getSupabaseEdgeConfig();
  return supa
    ? postJson<Step2Response>(
        `${supa.url}/functions/v1/waitlist`,
        { action: 'profile', ...payload },
        { apikey: supa.publishableKey }
      )
    : postJson<Step2Response>('/api/early-access/profile', payload);
}

/**
 * India first, then alphabetical list for optional Step 2 Country select.
 */
export const COUNTRY_OPTIONS: readonly string[] = [
  'India',
  'Australia',
  'Austria',
  'Bahrain',
  'Bangladesh',
  'Belgium',
  'Brazil',
  'Canada',
  'China',
  'Cyprus',
  'Czech Republic',
  'Denmark',
  'Egypt',
  'Estonia',
  'Finland',
  'France',
  'Germany',
  'Ghana',
  'Greece',
  'Hong Kong',
  'Indonesia',
  'Ireland',
  'Israel',
  'Italy',
  'Japan',
  'Kenya',
  'Kuwait',
  'Luxembourg',
  'Malaysia',
  'Mauritius',
  'Mexico',
  'Nepal',
  'Netherlands',
  'New Zealand',
  'Nigeria',
  'Norway',
  'Oman',
  'Pakistan',
  'Philippines',
  'Poland',
  'Portugal',
  'Qatar',
  'Romania',
  'Saudi Arabia',
  'Singapore',
  'South Africa',
  'South Korea',
  'Spain',
  'Sri Lanka',
  'Sweden',
  'Switzerland',
  'Taiwan',
  'Thailand',
  'Turkey',
  'United Arab Emirates',
  'United Kingdom',
  'United States',
  'Vietnam',
  'Other',
];

export interface CountryDialOption {
  label: string;
  code: string;
}

export const WHATSAPP_DIAL_CODES: readonly CountryDialOption[] = [
  { label: 'IN (+91)', code: '+91' },
  { label: 'AE (+971)', code: '+971' },
  { label: 'AU (+61)', code: '+61' },
  { label: 'BD (+880)', code: '+880' },
  { label: 'CA (+1)', code: '+1' },
  { label: 'CH (+41)', code: '+41' },
  { label: 'DE (+49)', code: '+49' },
  { label: 'FR (+33)', code: '+33' },
  { label: 'GB (+44)', code: '+44' },
  { label: 'HK (+852)', code: '+852' },
  { label: 'ID (+62)', code: '+62' },
  { label: 'IE (+353)', code: '+353' },
  { label: 'JP (+81)', code: '+81' },
  { label: 'KE (+254)', code: '+254' },
  { label: 'LK (+94)', code: '+94' },
  { label: 'MY (+60)', code: '+60' },
  { label: 'NG (+234)', code: '+234' },
  { label: 'NL (+31)', code: '+31' },
  { label: 'NP (+977)', code: '+977' },
  { label: 'NZ (+64)', code: '+64' },
  { label: 'OM (+968)', code: '+968' },
  { label: 'PH (+63)', code: '+63' },
  { label: 'PK (+92)', code: '+92' },
  { label: 'QA (+974)', code: '+974' },
  { label: 'SA (+966)', code: '+966' },
  { label: 'SG (+65)', code: '+65' },
  { label: 'US (+1)', code: '+1' },
  { label: 'ZA (+27)', code: '+27' },
];
