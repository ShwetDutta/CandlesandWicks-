import { createContext, useContext } from 'react';
import { routeMeta } from '../content/copy';

export type AppRoute =
  | '/'
  | '/waitlist'
  | '/waitlist/thank-you'
  | '/waitlist/unsubscribe'
  | '/waitlist/cancel'
  | '/admin'
  | '/privacy'
  | '/terms'
  | '/risk-disclaimer'
  | '/404';

const VALID_ROUTES = new Set<string>([
  '/',
  '/waitlist',
  '/waitlist/thank-you',
  '/waitlist/unsubscribe',
  '/waitlist/cancel',
  '/admin',
  '/privacy',
  '/terms',
  '/risk-disclaimer',
]);

export function normalizeRoute(pathname: string): AppRoute {
  const withoutOrigin = pathname.replace(/^https?:\/\/[^/?#]+/i, '');
  const pathOnly = (withoutOrigin.split(/[?#]/)[0] || '/').trim() || '/';
  const lower = pathOnly.toLowerCase();
  const trimmed = lower.length > 1 ? lower.replace(/\/+$/, '') : lower;
  if (VALID_ROUTES.has(trimmed)) {
    return trimmed as AppRoute;
  }
  return '/404';
}

export function getRouteSeo(route: AppRoute) {
  switch (route) {
    case '/waitlist':
      return routeMeta.earlyAccess;
    case '/waitlist/thank-you':
      return routeMeta.earlyAccessThankYou;
    case '/waitlist/unsubscribe':
      return routeMeta.unsubscribe;
    case '/waitlist/cancel':
      return routeMeta.cancelWaitlist;
    case '/admin':
      return routeMeta.admin;
    case '/privacy':
      return routeMeta.privacy;
    case '/terms':
      return routeMeta.terms;
    case '/risk-disclaimer':
      return routeMeta.riskDisclaimer;
    case '/404':
      return routeMeta.notFound;
    default:
      return routeMeta.home;
  }
}

export interface NavigateOptions {
  anchor?: string;
  replace?: boolean;
  state?: Record<string, unknown>;
}

export interface RouterContextValue {
  route: AppRoute;
  routeState: Record<string, unknown> | null;
  isTransitioning: boolean;
  navigate: (to: string, options?: NavigateOptions) => void;
}

export const RouterContext = createContext<RouterContextValue>({
  route: '/',
  routeState: null,
  isTransitioning: false,
  navigate: () => {},
});

export function useRouter(): RouterContextValue {
  return useContext(RouterContext);
}
