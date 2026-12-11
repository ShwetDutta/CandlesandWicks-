import { createContext, useContext } from 'react';
import { routeMeta } from '../content/copy';

export type AppRoute =
  | '/'
  | '/waitlist'
  | '/privacy'
  | '/terms'
  | '/risk-disclaimer'
  | '/404';

const VALID_ROUTES = new Set<string>([
  '/',
  '/waitlist',
  '/privacy',
  '/terms',
  '/risk-disclaimer',
]);

export function normalizeRoute(pathname: string): AppRoute {
  const trimmed = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (VALID_ROUTES.has(trimmed)) {
    return trimmed as AppRoute;
  }
  return '/404';
}

export function getRouteSeo(route: AppRoute) {
  switch (route) {
    case '/waitlist':
      return routeMeta.earlyAccess;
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

export interface RouterContextValue {
  route: AppRoute;
  isTransitioning: boolean;
  navigate: (to: string, options?: { anchor?: string }) => void;
}

export const RouterContext = createContext<RouterContextValue>({
  route: '/',
  isTransitioning: false,
  navigate: () => {},
});

export function useRouter(): RouterContextValue {
  return useContext(RouterContext);
}
