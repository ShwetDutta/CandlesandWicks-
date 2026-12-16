/**
 * Provider-agnostic analytics wrapper.
 * Loads and dispatches events ONLY when VITE_ANALYTICS_ID is configured.
 * Collects zero personal data.
 */

export type AnalyticsEvent =
  | { name: 'cta_click'; params: { location: string } }
  | { name: 'nav_click'; params: { target: string } }
  | { name: 'faq_open'; params: { question: string } }
  | { name: 'scroll_depth'; params: { depth: 25 | 50 | 75 | 100 } }
  | { name: 'early_access_view'; params: { state: 'preview' | 'live' } }
  | { name: 'early_access_closed_view'; params: { state: 'closed' } }
  | { name: 'step1_submit'; params: { state: 'preview' | 'live' } }
  | { name: 'step1_success'; params: { state: 'preview' | 'live' } }
  | { name: 'step1_error'; params: { reason: 'validation' | 'network' } }
  | { name: 'step2_submit'; params: { state: 'preview' | 'live' } }
  | { name: 'step2_skip'; params: { state: 'preview' | 'live' } }
  | { name: 'thank_you_view'; params: { state: 'preview' | 'live' } };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    plausible?: (event: string, options?: { props?: Record<string, string | number> }) => void;
    __cwAnalyticsInit?: boolean;
  }
}

const ANALYTICS_ID = (import.meta.env.VITE_ANALYTICS_ID as string | undefined)?.trim() ?? '';

export function isAnalyticsEnabled(): boolean {
  return ANALYTICS_ID.length > 0;
}

export function initAnalytics(): void {
  if (typeof window === 'undefined' || !isAnalyticsEnabled() || window.__cwAnalyticsInit) {
    return;
  }
  window.__cwAnalyticsInit = true;

  // Support standard GA4 (G-*) or Plausible domain ID cleanly
  if (ANALYTICS_ID.startsWith('G-')) {
    window.dataLayer = window.dataLayer ?? [];
    window.gtag = (...args: unknown[]) => {
      window.dataLayer?.push(args);
    };
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ANALYTICS_ID)}`;
    document.head.appendChild(script);
    window.gtag('js', new Date());
    window.gtag('config', ANALYTICS_ID, { anonymize_ip: true });
  } else {
    const script = document.createElement('script');
    script.defer = true;
    script.dataset.domain = ANALYTICS_ID;
    script.src = 'https://plausible.io/js/script.js';
    document.head.appendChild(script);
  }
}

export function trackEvent<T extends AnalyticsEvent>(
  name: T['name'],
  params: T['params']
): void {
  if (typeof window === 'undefined' || !isAnalyticsEnabled()) return;

  if (typeof window.gtag === 'function') {
    window.gtag('event', name, params);
  }
  if (typeof window.plausible === 'function') {
    window.plausible(name, { props: params });
  }
}
