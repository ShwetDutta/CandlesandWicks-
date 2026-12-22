const STORAGE_KEY = 'cw_attribution_params';
const TRACKED_PREFIXES = ['ref', 'utm_'];

function isTrackedParam(key: string): boolean {
  return TRACKED_PREFIXES.some((prefix) =>
    prefix === 'ref' ? key === 'ref' : key.startsWith(prefix)
  );
}

/**
 * Captures ?ref= and utm_* parameters on initial load into sessionStorage
 * so every internal link (especially /waitlist) preserves attribution.
 */
export function captureAttributionParams(): void {
  if (typeof window === 'undefined') return;
  try {
    const incoming = new URLSearchParams(window.location.search);
    const storedRaw = window.sessionStorage.getItem(STORAGE_KEY);
    const merged = new URLSearchParams(storedRaw ?? '');

    incoming.forEach((value, key) => {
      if (isTrackedParam(key) && value.trim().length > 0) {
        merged.set(key, value);
      }
    });

    const serialized = merged.toString();
    if (serialized) {
      window.sessionStorage.setItem(STORAGE_KEY, serialized);
    }
  } catch {
    // Ignore storage restriction errors in private contexts
  }
}

export function getPreservedQueryString(): string {
  if (typeof window === 'undefined') return '';
  const merged = new URLSearchParams();

  try {
    const stored = window.sessionStorage.getItem(STORAGE_KEY);
    if (stored) {
      new URLSearchParams(stored).forEach((value, key) => {
        if (isTrackedParam(key)) merged.set(key, value);
      });
    }
  } catch {
    // Ignore storage error
  }

  new URLSearchParams(window.location.search).forEach((value, key) => {
    if (isTrackedParam(key) && value.trim().length > 0) {
      merged.set(key, value);
    }
  });

  const qs = merged.toString();
  return qs ? `?${qs}` : '';
}

export function buildHrefWithQuery(pathname: string): string {
  const [withoutHash, hash] = pathname.split('#');
  const [rawPath, existingQuery = ''] = (withoutHash || '/').split('?');
  const basePath = rawPath || '/';
  const merged = new URLSearchParams(existingQuery);
  const preservedQs = getPreservedQueryString().replace(/^\?/, '');

  if (preservedQs) {
    new URLSearchParams(preservedQs).forEach((value, key) => {
      if (!merged.has(key)) {
        merged.set(key, value);
      }
    });
  }

  const finalQuery = merged.toString();
  return `${basePath}${finalQuery ? `?${finalQuery}` : ''}${hash ? `#${hash}` : ''}`;
}

export function buildEarlyAccessHref(): string {
  return buildHrefWithQuery('/waitlist');
}

export function scrollToAnchor(anchorId: string, reducedMotion: boolean): void {
  if (typeof window === 'undefined') return;
  const id = anchorId.replace(/^#/, '');
  const target = document.getElementById(id);
  if (!target) return;

  const navOffset = 88;
  const top = target.getBoundingClientRect().top + window.scrollY - navOffset;

  window.scrollTo({
    top: Math.max(0, top),
    behavior: reducedMotion ? 'auto' : 'smooth',
  });
}
