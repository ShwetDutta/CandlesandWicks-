import { createHmac, timingSafeEqual } from 'node:crypto';

const DEFAULT_TOKEN_TTL_MS = 30 * 60 * 1000;

interface FormTokenClaims {
  purpose: 'profile';
  email: string;
  exp: number;
}

interface UnsubscribeTokenClaims {
  purpose: 'unsubscribe';
  email: string;
}

function signClaims(claims: object, secret: string): string {
  const payload = Buffer.from(JSON.stringify(claims), 'utf8').toString('base64url');
  const sig = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySignedPayload(token: string, secret: string): unknown | null {
  if (!token || !secret || secret.length < 32) return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0 || dotIdx === token.length - 1) return null;
  if (token.indexOf('.', dotIdx + 1) !== -1) return null;

  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expectedSig = createHmac('sha256', secret).update(payload).digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const raw = Buffer.from(payload, 'base64url').toString('utf8');
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

export function signFormToken(
  email: string,
  secret: string,
  nowMs = Date.now(),
  ttlMs = DEFAULT_TOKEN_TTL_MS
): string {
  const claims: FormTokenClaims = {
    purpose: 'profile',
    email,
    exp: nowMs + ttlMs,
  };
  return signClaims(claims, secret);
}

export function verifyFormToken(
  token: string,
  secret: string,
  nowMs = Date.now()
): { valid: true; email: string } | { valid: false } {
  const decoded = verifySignedPayload(token, secret);
  if (!decoded || typeof decoded !== 'object') return { valid: false };

  const claims = decoded as Partial<FormTokenClaims>;
  if (
    claims.purpose !== 'profile' ||
    typeof claims.email !== 'string' ||
    claims.email.length === 0 ||
    typeof claims.exp !== 'number' ||
    !Number.isFinite(claims.exp) ||
    claims.exp <= nowMs
  ) {
    return { valid: false };
  }

  return { valid: true, email: claims.email };
}

export function signUnsubscribeToken(email: string, secret: string): string {
  const claims: UnsubscribeTokenClaims = {
    purpose: 'unsubscribe',
    email,
  };
  return signClaims(claims, secret);
}

export function verifyUnsubscribeToken(
  token: string,
  secret: string
): { valid: true; email: string } | { valid: false } {
  const decoded = verifySignedPayload(token, secret);
  if (!decoded || typeof decoded !== 'object') return { valid: false };

  const claims = decoded as Partial<UnsubscribeTokenClaims>;
  if (
    claims.purpose !== 'unsubscribe' ||
    typeof claims.email !== 'string' ||
    claims.email.length === 0
  ) {
    return { valid: false };
  }

  return { valid: true, email: claims.email };
}
