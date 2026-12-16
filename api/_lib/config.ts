export interface ServerEnv {
  EARLY_ACCESS_LIVE: string;
  LEGAL_REVIEWED: string;
  BREVO_API_KEY: string;
  BREVO_LIST_ID: string;
  SENDER_EMAIL: string;
  REPLY_TO_EMAIL: string;
  FORM_TOKEN_SECRET: string;
  TURNSTILE_SECRET_KEY: string;
  ALLOWED_ORIGINS: string;
}

const SIMPLE_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function getServerEnv(
  source: Record<string, string | undefined> = process.env
): ServerEnv {
  return {
    EARLY_ACCESS_LIVE: (source.EARLY_ACCESS_LIVE ?? '').trim(),
    LEGAL_REVIEWED: (source.LEGAL_REVIEWED ?? '').trim(),
    BREVO_API_KEY: (source.BREVO_API_KEY ?? '').trim(),
    BREVO_LIST_ID: (source.BREVO_LIST_ID ?? '').trim(),
    SENDER_EMAIL: (source.SENDER_EMAIL ?? '').trim(),
    REPLY_TO_EMAIL: (source.REPLY_TO_EMAIL ?? '').trim(),
    FORM_TOKEN_SECRET: source.FORM_TOKEN_SECRET ?? '',
    TURNSTILE_SECRET_KEY: (source.TURNSTILE_SECRET_KEY ?? '').trim(),
    ALLOWED_ORIGINS: (source.ALLOWED_ORIGINS ?? '').trim(),
  };
}

/**
 * Server-controlled go-live switch.
 * Returns true ONLY when every launch precondition is satisfied:
 * - EARLY_ACCESS_LIVE === 'true'
 * - LEGAL_REVIEWED === 'true'
 * - BREVO_API_KEY, BREVO_LIST_ID (positive integer), SENDER_EMAIL, REPLY_TO_EMAIL set
 * - FORM_TOKEN_SECRET at least 32 characters
 */
export function isEarlyAccessLive(env: ServerEnv = getServerEnv()): boolean {
  if (env.EARLY_ACCESS_LIVE !== 'true') return false;
  if (env.LEGAL_REVIEWED !== 'true') return false;
  if (!env.BREVO_API_KEY) return false;
  if (!/^\d+$/.test(env.BREVO_LIST_ID) || Number(env.BREVO_LIST_ID) <= 0) {
    return false;
  }
  if (!SIMPLE_EMAIL_RE.test(env.SENDER_EMAIL)) return false;
  if (!SIMPLE_EMAIL_RE.test(env.REPLY_TO_EMAIL)) return false;
  if (env.FORM_TOKEN_SECRET.length < 32) return false;
  return true;
}
