import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildHrefWithQuery,
  captureAttributionParams,
  scrollToAnchor,
} from './navigation';
import { DURATIONS } from './easings';
import { siteMeta } from '../content/copy';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  type AppRoute,
  getRouteSeo,
  type NavigateOptions,
  normalizeRoute,
  RouterContext,
} from './routerContext';

interface RouterProviderProps {
  initialRoute?: AppRoute;
  children: React.ReactNode;
}

export const RouterProvider: React.FC<RouterProviderProps> = ({
  initialRoute,
  children,
}) => {
  const prefersReduced = useReducedMotion();
  const [route, setRoute] = useState<AppRoute>(() => {
    if (initialRoute) return initialRoute;
    if (typeof window !== 'undefined') {
      return normalizeRoute(window.location.pathname);
    }
    return '/';
  });
  const [routeState, setRouteState] = useState<Record<string, unknown> | null>(() => {
    if (typeof window !== 'undefined' && window.history.state && typeof window.history.state === 'object') {
      return window.history.state as Record<string, unknown>;
    }
    return null;
  });
  const [isTransitioning, setIsTransitioning] = useState(false);
  const timerRef = useRef<number | null>(null);
  const swapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    captureAttributionParams();
    if (window.location.hash) {
      window.setTimeout(() => {
        scrollToAnchor(window.location.hash, true);
      }, 60);
    }
  }, []);

  useEffect(() => {
    const seo = getRouteSeo(route);
    document.title = seo.title;

    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', seo.description);

    const robotsValue =
      'robots' in seo && typeof seo.robots === 'string'
        ? seo.robots
        : route === '/404'
          ? 'noindex, nofollow'
          : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', robotsValue);

    const canonicalUrl =
      seo.path === '/'
        ? siteMeta.canonicalUrl
        : `${siteMeta.canonicalUrl.replace(/\/$/, '')}${seo.path}`;

    const canonicalLink = document.querySelector('link[rel="canonical"]');
    if (canonicalLink) canonicalLink.setAttribute('href', canonicalUrl);

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', seo.title);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', seo.description);

    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', canonicalUrl);
  }, [route]);

  useEffect(() => {
    const handlePopState = () => {
      const next = normalizeRoute(window.location.pathname);
      setRoute(next);
      setRouteState(
        window.history.state && typeof window.history.state === 'object'
          ? (window.history.state as Record<string, unknown>)
          : null
      );
      if (window.location.hash) {
        window.setTimeout(() => {
          scrollToAnchor(window.location.hash, prefersReduced);
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [prefersReduced]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
    };
  }, []);

  const navigate = useCallback(
    (to: string, options?: NavigateOptions) => {
      if (typeof window === 'undefined') return;

      if (to.startsWith('#')) {
        if (route !== '/') {
          const anchor = to;
          const nextUrl = buildHrefWithQuery('/');
          window.history.pushState({}, '', `${nextUrl}${anchor}`);
          setIsTransitioning(true);
          const half = prefersReduced ? 60 : DURATIONS.routeTransitionMs * 0.45;
          const total = prefersReduced ? 120 : DURATIONS.routeTransitionMs;
          swapTimerRef.current = window.setTimeout(() => {
            setRoute('/');
            window.setTimeout(() => scrollToAnchor(anchor, prefersReduced), 60);
          }, half);
          timerRef.current = window.setTimeout(() => {
            setIsTransitioning(false);
          }, total);
          return;
        }
        scrollToAnchor(to, prefersReduced);
        return;
      }

      const [withoutHash, rawHash] = to.split('#');
      const [rawPathOnly] = (withoutHash || '/').split('?');
      const targetRoute = normalizeRoute(rawPathOnly || '/');
      const targetAnchor = options?.anchor ?? (rawHash ? `#${rawHash}` : undefined);

      if (targetRoute === route && !targetAnchor) {
        window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
        return;
      }

      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);

      const nextUrl = buildHrefWithQuery(withoutHash || '/');
      const finalUrl = targetAnchor ? `${nextUrl}${targetAnchor}` : nextUrl;

      setIsTransitioning(true);
      const half = prefersReduced ? 60 : DURATIONS.routeTransitionMs * 0.45;
      const total = prefersReduced ? 140 : DURATIONS.routeTransitionMs;

      const nextHistoryState = options?.state ?? {};
      swapTimerRef.current = window.setTimeout(() => {
        if (options?.replace) {
          window.history.replaceState(nextHistoryState, '', finalUrl);
        } else {
          window.history.pushState(nextHistoryState, '', finalUrl);
        }
        setRouteState(nextHistoryState);
        setRoute(targetRoute);
        if (targetAnchor) {
          window.setTimeout(() => scrollToAnchor(targetAnchor, prefersReduced), 80);
        } else {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      }, half);

      timerRef.current = window.setTimeout(() => {
        setIsTransitioning(false);
      }, total);
    },
    [route, prefersReduced]
  );

  return (
    <RouterContext.Provider value={{ route, routeState, isTransitioning, navigate }}>
      {children}
    </RouterContext.Provider>
  );
};
